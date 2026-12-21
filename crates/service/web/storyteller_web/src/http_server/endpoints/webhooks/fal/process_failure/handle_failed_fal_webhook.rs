use std::time::Duration;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::shared_utils::sora_latency_metrics::maybe_record_sora_fal_job_completion;
use crate::state::server_state::ServerState;
use actix_web::web::Json;
use enums::by_table::debug_logs::debug_log_level::DebugLogLevel;
use enums::by_table::debug_logs::debug_log_type::DebugLogType;
use enums::by_table::generic_inference_jobs::frontend_failure_category::FrontendFailureCategory;
use enums::by_table::generic_inference_jobs::inference_model_type::InferenceModelType;
use enums::common::job_status_plus::JobStatusPlus;
use fal_client::error::fal_error_plus::FalErrorPlus;
use fal_client::polling::poll_job_status::poll_job_status::{
  poll_job_status, FalJobStatus, PollJobStatusArgs, PollJobStatusResponse,
};
use fal_client::webhook_payload::raw::webhook_error_type::WebhookErrorType;
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::ErrorData;
use http_server_common::response::response_success_helpers::SimpleGenericJsonSuccess;
use log::{error, info, warn};
use mysql_queries::queries::debug_logs::insert_debug_log::{insert_debug_log, InsertDebugLogArgs};
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::{
  get_inference_job_by_fal_id, FalJobDetails,
};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use mysql_queries::queries::generic_inference::job::mark_job_failed_by_token::mark_job_failed_by_token_with_executor;
use mysql_queries::queries::generic_inference::job::select_inference_job_status_for_update::select_inference_job_status_for_update;
use mysql_queries::queries::wallets::refund::try_to_refund_ledger_entry::try_to_refund_ledger_entry;
use mysql_queries::queries::wallet_ledger_entries::find_job_debits::{find_job_debits, FindJobDebitsArgs};
use pager::notification::notification_details_builder::NotificationDetailsBuilder;
use pager::notification::notification_urgency::NotificationUrgency;
use sqlx::Acquire;
use tokio::time::timeout;
use url::Url;

const FAL_STATUS_TIMEOUT: Duration = Duration::from_secs(5);

/// Handle a FAL webhook with status ERROR.
///
/// Looks up the job by request_id and marks it as failed using the parsed error data.
pub async fn handle_failed_fal_webhook(
  server_state: &ServerState,
  request_id: &str,
  error_data: &ErrorData,
  maybe_top_level_error: Option<&str>,
  raw_body: &str,
) -> Result<Json<SimpleGenericJsonSuccess>, CommonWebError> {
  handle_failed_fal_webhook_with_status(
    server_state, request_id, error_data, maybe_top_level_error, raw_body,
    async |status_url| poll_job_status(PollJobStatusArgs {
      status_url,
      api_key: &server_state.inference_providers.fal.api_key,
    }).await,
  ).await
}

pub(crate) async fn handle_failed_fal_webhook_with_status(
  server_state: &ServerState,
  request_id: &str,
  error_data: &ErrorData,
  maybe_top_level_error: Option<&str>,
  raw_body: &str,
  get_status: impl AsyncFnOnce(&str) -> Result<PollJobStatusResponse, FalErrorPlus>,
) -> Result<Json<SimpleGenericJsonSuccess>, CommonWebError> {
  info!(
    "FAL webhook ERROR for request_id {}: top_level_error={:?}, error_type={:?}, message={:?}",
    request_id,
    maybe_top_level_error,
    error_data.error_type,
    error_data.message,
  );

  // Look up the job record.
  let job = match get_inference_job_by_fal_id(request_id, &server_state.mysql_pool).await {
    Ok(Some(record)) => record,
    Ok(None) => {
      warn!("Could not find job record by fal request_id: {}", request_id);
      return Err(CommonWebError::NotFound);
    }
    Err(err) => {
      error!("Error querying job record for request_id {}: {:?}", request_id, err);
      return Err(CommonWebError::from_anyhow_error(err));
    }
  };

  if !is_in_flight(job.status) {
    return Ok(SimpleGenericJsonSuccess::wrapped(true));
  }

  let maybe_refund = match (job.maybe_model_type, job.maybe_wallet_ledger_entry_token.as_ref()) {
    (Some(InferenceModelType::NanoBanana2p1), Some(ledger_token)) => Some(("google/nano-banana-2.1", ledger_token)),
    (Some(InferenceModelType::NanoBanana3), Some(ledger_token)) => Some(("google/nano-banana-3", ledger_token)),
    (Some(InferenceModelType::MuseVideo2), Some(ledger_token)) => Some(("meta/muse-video-2", ledger_token)),
    _ => None,
  };

  if let Some((app, _)) = maybe_refund {
    // Only a failure confirmed against the provider can move credits.
    let url = fal_status_url(app, &job.external_third_party_id)?;
    let status = timeout(FAL_STATUS_TIMEOUT, get_status(url.as_str()))
      .await.map_err(CommonWebError::from_error)?
      .map_err(CommonWebError::from_error)?;
    if status.request_id.as_deref() != Some(job.external_third_party_id.as_str())
      || status.status != FalJobStatus::Completed
    {
      return Err(CommonWebError::server_error_with_message("Fal job outcome could not be confirmed"));
    }
    if !status.reported_failure {
      return Ok(SimpleGenericJsonSuccess::wrapped(true));
    }
  }

  settle_fal_failure(
    server_state, &job, error_data, maybe_top_level_error, raw_body,
  ).await
}

/// Called after the authenticated fal queue API confirms a matching completed Muse
/// request and rejects its result. Webhook payloads do not use this entry point.
pub(crate) async fn settle_muse_queue_rejection(
  server_state: &ServerState,
  job_token: &InferenceJobToken,
  request_id: &str,
  error_data: &ErrorData,
) -> Result<(), CommonWebError> {
  let job = get_inference_job_by_fal_id(request_id, &server_state.mysql_pool).await
    .map_err(CommonWebError::from_anyhow_error)?
    .ok_or(CommonWebError::NotFound)?;
  if &job.job_token != job_token || job.maybe_model_type != Some(InferenceModelType::MuseVideo2) {
    return Err(CommonWebError::server_error_with_message("Muse Video 2 recovery job changed"));
  }
  if is_in_flight(job.status) {
    settle_fal_failure(
      server_state, &job,
      error_data, Some("Muse Video 2 inputs were rejected by fal"), "Verified fal queue result HTTP 422",
    ).await?;
  }
  Ok(())
}

async fn settle_fal_failure(
  server_state: &ServerState,
  job: &FalJobDetails,
  error_data: &ErrorData,
  maybe_top_level_error: Option<&str>,
  raw_body: &str,
) -> Result<Json<SimpleGenericJsonSuccess>, CommonWebError> {
  let request_id = &job.external_third_party_id;
  let mut mysql_connection = server_state.mysql_pool.acquire().await?;

  // Insert debug log for the webhook payload.
  if let Some(debug_log_event_token) = &job.maybe_debug_log_event_token {
    if let Err(err) = insert_debug_log(InsertDebugLogArgs {
      apriori_debug_log_event_token: Some(debug_log_event_token),
      maybe_creator_user_token: job.maybe_creator_user_token.as_ref(),
      debug_log_type: DebugLogType::FalWebhook,
      maybe_log_level: Some(DebugLogLevel::Error),
      maybe_ip_address: None,
      maybe_url: None,
      message: raw_body,
      mysql_executor: &mut *mysql_connection,
      phantom: Default::default(),
    }).await {
      warn!("Failed to insert Fal webhook debug log: {:?}", err);
    }
  }

  // Build a failure reason from the error data or the top-level error string.
  let mut public_failure_reason = if let Some(msg) = &error_data.message {
    msg.clone()
  } else if let Some(top_level) = maybe_top_level_error {
    top_level.to_string()
  } else {
    "Unknown FAL error".to_string()
  };

  let mut internal_failure_reason = format!(
    "FAL request_id={}, top_level_error={:?}, error_type={:?}, message={:?}",
    request_id,
    maybe_top_level_error,
    error_data.error_type,
    error_data.message,
  );

  let failure_category = guess_failure_category(
    error_data.error_type.as_ref(),
    error_data.message.as_deref(),
  );

  info!(
    "Marking job {} as failed for request_id {}. Category: {:?}, Reason: {}",
    job.job_token.as_str(),
    request_id,
    failure_category,
    public_failure_reason,
  );

  // Serialize competing deliveries. The wallet helper also locks the original
  // debit, so racing a manual refund cannot refund that same charge twice.
  let mut transaction = mysql_connection.begin().await?;
  let status = select_inference_job_status_for_update(&mut *transaction, &job.job_token).await?;
  if !status.is_some_and(is_in_flight) {
    transaction.rollback().await?;
    return Ok(SimpleGenericJsonSuccess::wrapped(true));
  }

  let mut refund_review = None;
  let ledger_token = match (&job.maybe_wallet_ledger_entry_token, &job.maybe_creator_user_token) {
    (Some(token), _) => Some(token.clone()),
    (None, Some(user_token)) => {
      let mut debits = find_job_debits(FindJobDebitsArgs {
        job_token: &job.job_token,
        user_token,
        mysql_executor: &mut *transaction,
      }).await?;
      if debits.len() > 1 {
        let candidate_tokens = debits.iter().map(|token| token.as_str()).collect::<Vec<_>>().join(", ");
        let case = format!(
          "Fal refund requires manual review for job {}. Multiple wallet debits match: {}. Verify the original charge before issuing a refund.",
          job.job_token.as_str(), candidate_tokens,
        );
        // The moderator job view can recover the case even if pager delivery fails.
        internal_failure_reason = format!("{} {}", case, internal_failure_reason);
        public_failure_reason = "Generation failed. The credit refund needs manual review.".to_string();
        refund_review = Some(case);
        None
      } else {
        debits.pop()
      }
    }
    (None, None) => None,
  };
  if let Some(ledger_token) = ledger_token {
    try_to_refund_ledger_entry(&ledger_token, &mut transaction).await
      .map_err(CommonWebError::from_error)?;
  }
  mark_job_failed_by_token_with_executor(
    &mut *transaction, &job.job_token, Some(&public_failure_reason),
    &internal_failure_reason, Some(failure_category),
  ).await?;
  transaction.commit().await?;

  if let Some(case) = refund_review {
    warn!("{}", case);
    let notification = NotificationDetailsBuilder::from_title("Fal refund requires manual review".to_string())
      .set_description(Some(case))
      .set_third_party_id(Some(request_id.to_string()))
      .set_urgency(Some(NotificationUrgency::High))
      .build();
    if let Err(err) = server_state.pager.enqueue_page(notification) {
      error!("Could not page for fal refund review on job {}: {:?}", job.job_token.as_str(), err);
    }
  }

  info!(
    "Job {} marked as failed for request_id {}.",
    job.job_token.as_str(),
    request_id,
  );

  // Issue #1069 investigation: Sora wall-clock by plan (no behavior change).
  maybe_record_sora_fal_job_completion(
    &server_state.metrics,
    &job.job_token,
    job.maybe_creator_user_token.as_ref(),
    job.created_at,
    "failure",
    &mut mysql_connection,
  ).await;

  Ok(SimpleGenericJsonSuccess::wrapped(true))
}

// =============== Private helpers ===============

fn fal_status_url(app: &str, request_id: &str) -> Result<Url, CommonWebError> {
  let mut url = Url::parse("https://queue.fal.run").map_err(CommonWebError::from_error)?;
  url.path_segments_mut()
    .map_err(|_| CommonWebError::server_error_with_message("Invalid Fal queue URL"))?
    .extend(app.split('/'))
    .extend(["requests", request_id, "status"]);
  Ok(url)
}

fn is_in_flight(status: JobStatusPlus) -> bool {
  matches!(status, JobStatusPlus::Pending | JobStatusPlus::Started | JobStatusPlus::AttemptFailed)
}

/// Map a FAL WebhookErrorType (and, for generic validation errors, the
/// human-readable message) to a frontend failure category.
///
/// Returns `GenerationFailed` as the default if the error type is None or unrecognized.
fn guess_failure_category(
  error_type: Option<&WebhookErrorType>,
  maybe_message: Option<&str>,
) -> FrontendFailureCategory {
  match error_type {
    Some(WebhookErrorType::ContentPolicyViolation) => FrontendFailureCategory::RuleBansUserContent,
    Some(WebhookErrorType::FaceDetectionError) => FrontendFailureCategory::FaceNotDetected,
    Some(WebhookErrorType::FileTooLarge) => FrontendFailureCategory::FilesizeTooLarge,
    Some(WebhookErrorType::ImageTooLarge) => FrontendFailureCategory::ImageDimensionsTooLarge,
    Some(WebhookErrorType::ImageTooSmall) => FrontendFailureCategory::ImageDimensionsTooSmall,
    // `input_value_error` / `value_error` are generic validation errors; the
    // message carries the specifics.
    Some(WebhookErrorType::InputValueError)
    | Some(WebhookErrorType::ValueError) => guess_validation_failure_category(maybe_message),
    Some(WebhookErrorType::NoMediaGenerated)
    | Some(WebhookErrorType::ImageLoadError)
    | Some(WebhookErrorType::FileDownloadError) => FrontendFailureCategory::GenerationFailed,
    _ => FrontendFailureCategory::GenerationFailed,
  }
}

/// Classify a generic fal validation error (`input_value_error` /
/// `value_error`) by its human-readable message.
fn guess_validation_failure_category(maybe_message: Option<&str>) -> FrontendFailureCategory {
  let Some(message) = maybe_message else {
    return FrontendFailureCategory::GenerationFailed;
  };

  let message = message.to_ascii_lowercase();

  // TripoSplat: "No foreground subject could be detected in the input image
  // after background removal. ..."
  if message.contains("no foreground subject") {
    return FrontendFailureCategory::NoForegroundSubjectDetected;
  }

  // Hunyuan 3D Part: "Part generation only supports FBX format. Please
  // provide an FBX file or use /convert-format to convert your model to FBX
  // first."
  if message.contains("only supports") && message.contains("format") {
    return FrontendFailureCategory::FormatNotSupported;
  }

  FrontendFailureCategory::GenerationFailed
}

#[cfg(test)]
mod tests {
  use super::*;

  const NO_FOREGROUND_SUBJECT_MESSAGE: &str =
      "No foreground subject could be detected in the input image after background removal. \
       Provide an image with a clear, visible subject against a plain or distinct background.";

  const FBX_ONLY_MESSAGE: &str =
      "Part generation only supports FBX format. Please provide an FBX file or use \
       /convert-format to convert your model to FBX first.";

  mod guess_failure_category_tests {
    use super::*;

    #[test]
    fn input_value_error_with_no_foreground_subject_message() {
      let category = guess_failure_category(
        Some(&WebhookErrorType::InputValueError),
        Some(NO_FOREGROUND_SUBJECT_MESSAGE),
      );
      assert_eq!(category, FrontendFailureCategory::NoForegroundSubjectDetected);
    }

    #[test]
    fn value_error_with_fbx_only_message() {
      let category = guess_failure_category(
        Some(&WebhookErrorType::ValueError),
        Some(FBX_ONLY_MESSAGE),
      );
      assert_eq!(category, FrontendFailureCategory::FormatNotSupported);
    }

    #[test]
    fn input_value_error_with_fbx_only_message() {
      // Both generic validation error types share the message classifier.
      let category = guess_failure_category(
        Some(&WebhookErrorType::InputValueError),
        Some(FBX_ONLY_MESSAGE),
      );
      assert_eq!(category, FrontendFailureCategory::FormatNotSupported);
    }

    #[test]
    fn input_value_error_with_other_message() {
      let category = guess_failure_category(
        Some(&WebhookErrorType::InputValueError),
        Some("Field `num_gaussians` must be a positive integer."),
      );
      assert_eq!(category, FrontendFailureCategory::GenerationFailed);
    }

    #[test]
    fn value_error_with_other_message() {
      let category = guess_failure_category(
        Some(&WebhookErrorType::ValueError),
        Some("Input file could not be parsed."),
      );
      assert_eq!(category, FrontendFailureCategory::GenerationFailed);
    }

    #[test]
    fn input_value_error_without_message() {
      let category = guess_failure_category(Some(&WebhookErrorType::InputValueError), None);
      assert_eq!(category, FrontendFailureCategory::GenerationFailed);
    }

    #[test]
    fn content_policy_violation_ignores_message() {
      let category = guess_failure_category(
        Some(&WebhookErrorType::ContentPolicyViolation),
        Some(NO_FOREGROUND_SUBJECT_MESSAGE),
      );
      assert_eq!(category, FrontendFailureCategory::RuleBansUserContent);
    }

    #[test]
    fn no_error_type_defaults_to_generation_failed() {
      let category = guess_failure_category(None, Some(FBX_ONLY_MESSAGE));
      assert_eq!(category, FrontendFailureCategory::GenerationFailed);
    }
  }
}

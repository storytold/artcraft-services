use std::future::Future;
use std::sync::Arc;
use std::time::Duration;

use enums::by_table::generic_inference_jobs::inference_job_external_third_party::InferenceJobExternalThirdParty;
use enums::by_table::generic_inference_jobs::inference_model_type::InferenceModelType;
use enums::common::job_status_plus::JobStatusPlus;
use fal_client::error::api_generic_error::FalGenericApiError;
use fal_client::error::fal_error_plus::FalErrorPlus;
use fal_client::polling::poll_job_response::poll_job_response::{poll_job_response, PollJobResponse, PollJobResponseArgs};
use fal_client::polling::poll_job_status::poll_job_status::{poll_job_status, FalJobStatus, PollJobStatusArgs, PollJobStatusResponse};
use fal_client::webhook_payload::hydrated::hydrated_webhook_contents::{ErrorData, VideoData};
use fal_client::webhook_payload::raw::webhook_error_type::WebhookErrorType;
use futures_util::{stream, StreamExt};
use log::{info, warn};
use mysql_queries::queries::generic_inference::api_providers::fal::get_inference_job_by_fal_id::get_inference_job_by_fal_id_from_connection;
use mysql_queries::queries::generic_inference::api_providers::fal::list_stalled_muse_video_jobs::{
  list_stalled_muse_video_jobs, ListStalledMuseVideoJobsArgs, StalledMuseVideoJob,
};
use mysql_queries::queries::generic_inference::moderation::get_job_by_token_for_moderation::{
  get_job_by_token_for_moderation, GetJobByTokenForModerationArgs,
};
use mysql_queries::queries::generic_inference::web::get_inference_job_status_value::get_inference_job_status_value;
use redis::Client;
use serde_json::Value;
use shared_env_var_config::redis::env_get_redis_0_connection_string_or_default;
use tokio::time::{sleep, timeout};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use url::Url;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::state::server_state::ServerState;
use super::process_failure::handle_failed_fal_webhook::{
  handle_failed_fal_webhook_with_status, settle_muse_queue_rejection,
};
use super::process_success::process_video_payload::process_muse_video_payload;

const SWEEP_INTERVAL: Duration = Duration::from_secs(30);
const QUEUE_TIMEOUT: Duration = Duration::from_secs(5);
const POLL_LEASE_SECONDS: u64 = 180;
const MAX_CONCURRENT_POLLS: usize = 4;

pub async fn reconcile_muse_video_jobs(server_state: Arc<ServerState>) {
  let redis = match Client::open(env_get_redis_0_connection_string_or_default()) {
    Ok(redis) => redis,
    Err(error) => {
      warn!("Could not start Muse Video 2 result recovery: {}", error);
      return;
    }
  };

  let mut after_id = 0;
  loop {
    if let Err(error) = reconcile_batch(&server_state, &redis, &mut after_id).await {
      warn!("Muse Video 2 result recovery sweep failed: {:?}", error);
    }
    sleep(SWEEP_INTERVAL).await;
  }
}

/// Operator-only replay, with the same authenticated provider checks and atomic settlement as the sweep.
pub(crate) async fn reconcile_muse_video_job_by_token(
  server_state: &ServerState,
  job_token: &InferenceJobToken,
) -> Result<(), CommonWebError> {
  if let Some(candidate) = load_muse_video_job_for_replay(server_state, job_token).await? {
    reconcile_job(server_state, &candidate).await?;
  }
  let status = get_inference_job_status_value(&server_state.mysql_pool, job_token).await?;
  info!("Muse Video 2 replay for {} ended with job status {:?}", job_token, status);
  Ok(())
}

pub(crate) async fn load_muse_video_job_for_replay(
  server_state: &ServerState,
  job_token: &InferenceJobToken,
) -> Result<Option<StalledMuseVideoJob>, CommonWebError> {
  let row = get_job_by_token_for_moderation(GetJobByTokenForModerationArgs {
    job_token,
    mysql_executor: &server_state.mysql_pool,
    phantom: Default::default(),
  }).await?.ok_or(CommonWebError::NotFound)?;
  if row.maybe_model_type.as_deref() != Some(InferenceModelType::MuseVideo2.to_str())
    || row.maybe_external_third_party.as_deref() != Some(InferenceJobExternalThirdParty::Fal.to_str())
  {
    return Err(CommonWebError::BadInputWithSimpleMessage("The job is not a fal Muse Video 2 job.".to_string()));
  }
  if ![JobStatusPlus::Pending, JobStatusPlus::Started, JobStatusPlus::AttemptFailed]
    .iter().any(|status| status.to_str() == row.status)
  {
    return Ok(None);
  }
  let request_id = row.maybe_external_third_party_id
    .filter(|id| !id.is_empty())
    .ok_or_else(|| CommonWebError::BadInputWithSimpleMessage("The job has no fal request ID.".to_string()))?;
  Ok(Some(StalledMuseVideoJob { id: 0, job_token: row.token, request_id }))
}

async fn reconcile_batch(
  server_state: &ServerState,
  redis: &Client,
  after_id: &mut i64,
) -> Result<(), CommonWebError> {
  let jobs = list_stalled_muse_video_jobs(ListStalledMuseVideoJobsArgs {
    after_id: *after_id,
    mysql_executor: &server_state.mysql_pool,
  }).await?;
  // Visit older pages as well as newer jobs, including when some requests wait in fal's queue.
  *after_id = jobs.last().map_or(0, |job| job.id);
  reconcile_candidates(redis, jobs, |job| async move {
    reconcile_job(server_state, &job).await
  }).await
}

async fn reconcile_candidates<F, Fut>(
  redis: &Client,
  jobs: Vec<StalledMuseVideoJob>,
  reconcile: F,
) -> Result<(), CommonWebError>
where
  F: Fn(StalledMuseVideoJob) -> Fut + Send + Sync,
  Fut: Future<Output = Result<(), CommonWebError>> + Send,
{
  if jobs.is_empty() {
    return Ok(());
  }

  // Each web replica runs the sweep. Claim a poll for a job across all replicas.
  let claimed = timeout(QUEUE_TIMEOUT, claim_polls(redis, jobs))
    .await.map_err(CommonWebError::from_error)?
    .map_err(CommonWebError::from_error)?;
  let reconcile = &reconcile;
  stream::iter(claimed).for_each_concurrent(MAX_CONCURRENT_POLLS, |job| async move {
    let job_token = job.job_token.clone();
    if let Err(error) = reconcile(job).await {
      warn!("Muse Video 2 result recovery could not process job {}: {:?}", job_token, error);
    }
  }).await;
  Ok(())
}

async fn claim_polls(
  redis: &Client,
  jobs: Vec<StalledMuseVideoJob>,
) -> redis::RedisResult<Vec<StalledMuseVideoJob>> {
  let mut connection = redis.get_multiplexed_async_connection().await?;
  let mut claims = redis::pipe();
  for job in &jobs {
    claims.cmd("SET")
      .arg(format!("artcraft:fal:muse-video-2:reconcile:{}", job.job_token))
      .arg("1").arg("NX").arg("EX").arg(POLL_LEASE_SECONDS);
  }
  let results: Vec<Option<String>> = claims.query_async(&mut connection).await?;
  Ok(jobs.into_iter().zip(results)
    .filter_map(|(job, claim)| claim.map(|_| job))
    .collect())
}

async fn reconcile_job(server_state: &ServerState, job: &StalledMuseVideoJob) -> Result<(), CommonWebError> {
  let api_key = &server_state.inference_providers.fal.api_key;
  reconcile_job_with_provider(
    server_state,
    job,
    async |status_url| poll_job_status(PollJobStatusArgs { api_key, status_url }).await,
    async |response_url| poll_job_response(PollJobResponseArgs { api_key, response_url }).await,
  ).await
}

pub(crate) async fn reconcile_job_with_provider(
  server_state: &ServerState,
  job: &StalledMuseVideoJob,
  get_status: impl AsyncFnOnce(&str) -> Result<PollJobStatusResponse, FalErrorPlus>,
  get_result: impl AsyncFnOnce(&str) -> Result<PollJobResponse, FalErrorPlus>,
) -> Result<(), CommonWebError> {
  let (status_url, response_url) = muse_queue_urls(&job.request_id)?;
  let status = timeout(QUEUE_TIMEOUT, get_status(status_url.as_str()))
    .await.map_err(CommonWebError::from_error)?
    .map_err(CommonWebError::from_error)?;

  match completed_outcome(&status, &job.request_id)? {
    None => return Ok(()),
    Some(FalOutcome::Failure) => {
      let error_type = serde_json::from_str::<Value>(&status.raw_body).ok()
        .and_then(|body| body["error_type"].as_str().map(WebhookErrorType::from_str));
      let error = ErrorData { message: None, error_type };
      let raw_body = status.raw_body.clone();
      // Reuse the existing verified-failure path and its atomic wallet and status update.
      handle_failed_fal_webhook_with_status(
        server_state, &job.request_id, &error, Some("Generation failed at fal"), &raw_body,
        async |_| Ok(status),
      ).await?;
    }
    Some(FalOutcome::Success) => {
      let response = match timeout(QUEUE_TIMEOUT, get_result(response_url.as_str()))
        .await.map_err(CommonWebError::from_error)?
      {
        Ok(response) => response,
        Err(error) => {
          let rejection = muse_result_rejection(&error).ok_or_else(|| CommonWebError::from_error(error))?;
          return settle_muse_queue_rejection(server_state, &job.job_token, &job.request_id, &rejection).await;
        }
      };
      let video: VideoData = serde_json::from_value(response.payload["video"].clone())
        .map_err(CommonWebError::from_error)?;

      let mut connection = server_state.mysql_pool.acquire().await?;
      let Some(record) = get_inference_job_by_fal_id_from_connection(&job.request_id, &mut connection)
        .await.map_err(CommonWebError::from_anyhow_error)? else {
        return Ok(());
      };
      if record.job_token != job.job_token || record.maybe_model_type != Some(InferenceModelType::MuseVideo2) {
        return Err(CommonWebError::server_error_with_message("Muse Video 2 recovery job changed"));
      }
      process_muse_video_payload(Some(&video), &record, server_state, &mut connection).await?;
      info!("Processed Muse Video 2 queue result for job {}", job.job_token);
    }
  }
  Ok(())
}

#[derive(Debug, PartialEq, Eq)]
enum FalOutcome {
  Success,
  Failure,
}

fn completed_outcome(
  response: &PollJobStatusResponse,
  request_id: &str,
) -> Result<Option<FalOutcome>, CommonWebError> {
  if response.request_id.as_deref() != Some(request_id) {
    return Err(CommonWebError::server_error_with_message("Muse Video 2 queue status request ID did not match"));
  }
  if response.status != FalJobStatus::Completed {
    return Ok(None);
  }
  Ok(Some(if response.reported_failure { FalOutcome::Failure } else { FalOutcome::Success }))
}

fn muse_result_rejection(error: &FalErrorPlus) -> Option<ErrorData> {
  let FalErrorPlus::ApiGeneric(FalGenericApiError::UncategorizedBadResponseWithStatusAndBody {
    status_code, body,
  }) = error else {
    return None;
  };
  if status_code.as_u16() != 422 {
    return None;
  }
  // fal's terminal input error is structured. Unrelated errors and proxy responses are retried.
  // Never persist the provider's raw detail here because it may contain uploaded media URLs.
  let body: Value = serde_json::from_str(body).ok()?;
  let detail = body.get("detail")?.as_array()?.iter().find(|detail| {
    detail.get("type").and_then(Value::as_str).is_some_and(|kind| !kind.is_empty())
      && detail.get("loc").and_then(Value::as_array)
        .and_then(|location| location.first()).and_then(Value::as_str) == Some("body")
  })?;
  let error_type = WebhookErrorType::from_str(detail.get("type")?.as_str()?);
  let message = match (&error_type, detail.get("loc")?.as_array()?.get(1).and_then(Value::as_str)) {
    (WebhookErrorType::FileTooLarge, Some("reference_image_urls" | "image_url")) =>
      "A Muse Video 2 image exceeds the 20 MiB per-image limit.",
    (WebhookErrorType::FileTooLarge, _) => "A Muse Video 2 input file exceeds fal's size limit.",
    _ => "Muse Video 2 inputs were rejected by fal.",
  };
  Some(ErrorData { error_type: Some(error_type), message: Some(message.to_string()) })
}

fn muse_queue_urls(request_id: &str) -> Result<(Url, Url), CommonWebError> {
  let mut result = Url::parse("https://queue.fal.run/meta/muse-video-2/requests")
    .map_err(CommonWebError::from_error)?;
  let invalid = |_| CommonWebError::server_error_with_message("Invalid Muse Video 2 queue URL");
  result.path_segments_mut().map_err(invalid)?.push(request_id);
  let mut status = result.clone();
  status.path_segments_mut().map_err(invalid)?.push("status");
  Ok((status, result))
}

#[cfg(test)]
mod tests {
  use std::sync::Mutex;

  use redis::{ConnectionInfo, ProtocolVersion, RedisConnectionInfo};
  use tokio::io::{AsyncReadExt, AsyncWriteExt};
  use tokio::net::TcpListener;
  use tokens::tokens::generic_inference_jobs::InferenceJobToken;

  use super::*;

  #[test]
  fn muse_video_classifies_only_structured_result_rejections() {
    let rejection = |status_code, body: &str| FalErrorPlus::ApiGeneric(
      FalGenericApiError::UncategorizedBadResponseWithStatusAndBody {
        status_code,
        body: body.to_string(),
      },
    );
    let oversized_video = r#"{"detail":[{"loc":["body","video_url"],"type":"file_too_large","input":"https://example.invalid/private"}]}"#;
    let error = muse_result_rejection(&rejection(reqwest::StatusCode::UNPROCESSABLE_ENTITY, oversized_video)).unwrap();
    assert_eq!(error.error_type, Some(WebhookErrorType::FileTooLarge));
    assert_eq!(error.message.as_deref(), Some("A Muse Video 2 input file exceeds fal's size limit."));
    assert!(muse_result_rejection(&rejection(reqwest::StatusCode::SERVICE_UNAVAILABLE, oversized_video)).is_none());

    let invalid_prompt = r#"{"detail":[{"loc":["body","prompt"],"type":"value_error","input":"private prompt"}]}"#;
    let error = muse_result_rejection(&rejection(reqwest::StatusCode::UNPROCESSABLE_ENTITY, invalid_prompt)).unwrap();
    assert_eq!(error.error_type, Some(WebhookErrorType::ValueError));
    assert_eq!(error.message.as_deref(), Some("Muse Video 2 inputs were rejected by fal."));

    for invalid in [
      "<gateway error>",
      r#"{"detail":[{"loc":["query"],"type":"value_error"}]}"#,
      r#"{"detail":[{"loc":["body"],"type":""}]}"#,
    ] {
      assert!(muse_result_rejection(&rejection(reqwest::StatusCode::UNPROCESSABLE_ENTITY, invalid)).is_none());
    }
    assert!(muse_result_rejection(&FalErrorPlus::InvalidPollingUrl("invalid URL".to_string())).is_none());
  }

  #[tokio::test]
  async fn a_muse_sweep_only_checks_jobs_it_claimed() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let address = listener.local_addr().unwrap();
    let settings = RedisConnectionInfo::default()
      .set_protocol(ProtocolVersion::RESP2)
      .set_skip_set_lib_name();
    let connection: ConnectionInfo = format!("redis://{address}").parse().unwrap();
    let redis = Client::open(connection.set_redis_settings(settings)).unwrap();

    let unclaimed = InferenceJobToken::generate();
    let claimed = InferenceJobToken::generate();
    let candidates = || vec![
      StalledMuseVideoJob { id: 1, job_token: unclaimed.clone(), request_id: "other-replica".into() },
      StalledMuseVideoJob { id: 2, job_token: claimed.clone(), request_id: "this-replica".into() },
    ];

    let mut pipeline = redis::pipe();
    for token in [&unclaimed, &claimed] {
      pipeline.cmd("SET").arg(format!("artcraft:fal:muse-video-2:reconcile:{token}"))
        .arg("1").arg("NX").arg("EX").arg(180);
    }
    let expected = pipeline.get_packed_pipeline();
    let redis_stub = tokio::spawn(async move {
      // The first replica already claimed the first job. Once the test runner
      // claims the second job too, neither job is eligible for the next scan.
      for replies in [b"$-1\r\n+OK\r\n".as_slice(), b"$-1\r\n$-1\r\n".as_slice()] {
        let (mut stream, _) = listener.accept().await.unwrap();
        let mut actual = vec![0; expected.len()];
        stream.read_exact(&mut actual).await.unwrap();
        assert_eq!(actual, expected);
        stream.write_all(replies).await.unwrap();
      }
    });

    let checked = &Mutex::new(Vec::new());
    let process = |job: StalledMuseVideoJob| async move {
      checked.lock().unwrap().push(job.request_id);
      Err(CommonWebError::server_error_with_message("retryable provider error"))
    };

    reconcile_candidates(&redis, Vec::new(), process).await.unwrap();
    reconcile_candidates(&redis, candidates(), process).await.unwrap();
    reconcile_candidates(&redis, candidates(), process).await.unwrap();
    assert_eq!(*checked.lock().unwrap(), ["this-replica"]);
    redis_stub.await.unwrap();
  }

  #[test]
  fn recovery_requires_matching_terminal_status() {
    let mut response = PollJobStatusResponse {
      status: FalJobStatus::InProgress,
      reported_failure: true,
      request_id: Some("muse-request".to_string()),
      response_url: None,
      maybe_queue_position: None,
      maybe_inference_time: None,
      raw_body: String::new(),
    };

    assert_eq!(completed_outcome(&response, "muse-request").unwrap(), None);
    response.status = FalJobStatus::Completed;
    assert!(completed_outcome(&response, "other-request").is_err());
    assert_eq!(completed_outcome(&response, "muse-request").unwrap(), Some(FalOutcome::Failure));
    response.reported_failure = false;
    assert_eq!(completed_outcome(&response, "muse-request").unwrap(), Some(FalOutcome::Success));
  }

  #[test]
  fn queue_lookup_uses_model_root_and_exact_request_id() {
    let (status, result) = muse_queue_urls("muse/request").unwrap();

    assert_eq!(result.as_str(), "https://queue.fal.run/meta/muse-video-2/requests/muse%2Frequest");
    assert_eq!(status.as_str(), "https://queue.fal.run/meta/muse-video-2/requests/muse%2Frequest/status");
  }
}

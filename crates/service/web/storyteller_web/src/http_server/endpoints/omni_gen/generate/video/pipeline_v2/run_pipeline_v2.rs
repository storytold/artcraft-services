use std::convert::TryFrom;
use std::future::Future;
use std::time::Duration;

use std::collections::HashMap;
use std::path::PathBuf;

use log::{error, info, warn};
use artcraft_router::api::router_provider::RouterProvider;
use artcraft_router::api::router_video_model::RouterVideoModel;
use artcraft_router::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use artcraft_router::generate::generate_video::generate_video_response::GenerateVideoResponse;
use artcraft_router::generate::generate_video::providers::kinovi::seedance_2p5::finish_draft::FinishSeedanceDraft;
use artcraft_router::generate::generate_video::providers::kinovi::seedance_2p5::request::Seedance2p5Generation;
use artcraft_router::generate::generate_video::video_generation_draft::VideoGenerationDraftRequest;
use artcraft_router::generate::generate_video::video_generation_request::VideoGenerationRequest;
use artcraft_router::generate::generate_video::video_generation_draft_context::VideoGenerationDraftContext;
use artcraft_router::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
use tokio::time::{timeout_at, Instant};
use tokens::tokens::characters::CharacterToken;
use tokens::tokens::media_files::MediaFileToken;
use tokens::tokens::users::UserToken;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::billing::wallets::recover_generation_charge::refund_failed_generation_submission;
use crate::http_server::endpoint_helpers::refund_wallet_after_api_failure::refund_wallet_after_api_failure;
use mysql_queries::queries::wallets::generation_charge_recovery::list_due_generation_charges::GenerationChargeRecovery;
use crate::http_server::endpoints::generate::common::generation_debug_logs::{
  insert_provider_request_debug_log, provider_request_debug_log_type, GenerationDebugLogContext,
};
use crate::http_server::endpoints::omni_gen::generate::video::helpers::bill_wallet::bill_wallet_for_registration;
use crate::http_server::endpoints::omni_gen::generate::video::helpers::build_router_client::build_router_client;
use crate::http_server::endpoints::omni_gen::generate::video::helpers::pipeline_result::PipelineResult;
use crate::http_server::endpoints::omni_gen::generate::video::helpers::resolve_media_tokens_to_urls::resolve_media_tokens_to_urls;
use mysql_queries::queries::generic_inference::common::job_cost_estimates::JobCostEstimates;
use crate::http_server::endpoints::omni_gen::shared_utils::kinovi_account::KinoviAccount;
use crate::http_server::endpoints::omni_gen::shared_utils::map_kinovi_web_router_error::map_router_error_to_web_error;
use crate::state::server_state::ServerState;

// The charge recovery worker can refund unregistered jobs after five minutes.
const RECOVERABLE_FAL_SUBMISSION_TIMEOUT: Duration = Duration::from_secs(90);
// Kinovi submission has its own 60-second timeout. Leave time for registration.
const MINIMAX_H3_UPLOAD_TIMEOUT: Duration = Duration::from_secs(180);

pub struct RunPipelineV2Args<'a> {
  pub router_builder: &'a GenerateVideoRequestBuilder,
  pub is_seedance_preview: bool,
  pub finish_seedance_draft: Option<FinishSeedanceDraft>,
  pub recover_submission_charge: bool,
  pub minimax_h3_on_kinovi: bool,
  pub server_state: &'a ServerState,
  pub user_token: &'a UserToken,
  pub media_file_to_url_map: &'a Option<HashMap<MediaFileToken, String>>,
  pub kinovi_character_id_map: &'a Option<HashMap<CharacterToken, String>>,
  pub kinovi_account: KinoviAccount,
  pub debug_log_context: &'a GenerationDebugLogContext<'a>,

  /// Source URL → local file path for reference videos the handler already
  /// downloaded (for input-seconds billing). The Kinovi upload reads these
  /// instead of downloading the same bytes again.
  pub predownloaded_media_paths: Option<&'a HashMap<String, PathBuf>>,

  /// The handler's open connection. The pipeline uses it for its remaining
  /// pre-request DB writes (billing, outbound-request debug log) and releases
  /// it BEFORE the external provider call.
  pub mysql_connection: sqlx::pool::PoolConnection<sqlx::MySql>,
}

// NB: This pipeline does an external generation call (`upload_and_generate`) that can take many
// seconds. It deliberately does NOT hold a pooled DB connection across that call — it acquires
// short-lived connections only for the billing and (on failure) refund writes. Holding a pooled
// connection across the external call is what starves the pool and causes `PoolTimedOut`.
pub async fn run_pipeline_v2(args: RunPipelineV2Args<'_>) -> Result<PipelineResult, CommonWebError> {
  let RunPipelineV2Args {
    router_builder,
    is_seedance_preview,
    finish_seedance_draft,
    recover_submission_charge,
    minimax_h3_on_kinovi,
    server_state,
    user_token,
    media_file_to_url_map,
    kinovi_character_id_map,
    kinovi_account,
    debug_log_context,
    predownloaded_media_paths,
    mut mysql_connection,
  } = args;

  let router_builder = router_builder.clone();

  let provider = match router_builder.model {
    RouterVideoModel::MinimaxH3 | RouterVideoModel::MinimaxH3Max if minimax_h3_on_kinovi => RouterProvider::KinoviWeb,
    RouterVideoModel::Kling4p5 | RouterVideoModel::Magi2 | RouterVideoModel::HappyWan1p0 | RouterVideoModel::Wan3p0 | RouterVideoModel::Wan3p0Prime => RouterProvider::KinoviWeb,
    RouterVideoModel::HappyHorse1p0 => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0 => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0Fast => RouterProvider::KinoviWeb,
    RouterVideoModel::PreviewModel => RouterProvider::KinoviWeb,
    RouterVideoModel::PreviewModelFast => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0BytePlus => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0BytePlusFast => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0BytePlusUltra => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0BytePlusUltraFast => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0Mini => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0BytePlusMini => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p0BytePlusUltraMini => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p5Preview => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p5 | RouterVideoModel::Seedance2p5Flash => RouterProvider::KinoviWeb,
    RouterVideoModel::Seedance2p5Ultra | RouterVideoModel::Seedance2p6 | RouterVideoModel::Seedance2p6Flash => RouterProvider::KinoviWeb,
    RouterVideoModel::GrokImagineVideo => RouterProvider::GrokApi,
    RouterVideoModel::GrokImagineVideo1p5 => RouterProvider::GrokApi,
    _ => RouterProvider::Fal,
  };

  // 1. Build execution request
  let mut exec_builder = router_builder.clone();
  exec_builder.provider = provider;

  // These variants are FULFILLED by the base model (they build the same
  // execution request), but they are PRICED as themselves — each has its own
  // cost entry under the Artcraft provider.
  //
  // IMPORTANT: the model rewrite must apply to the EXECUTION builder only.
  // The cost estimate below must see the ORIGINAL model. Rewriting before
  // the cost estimate makes every variant price as its base model — a
  // pricing bug we actually shipped, where these variants charged the base
  // rate while the cost endpoint quoted their real prices. Do not "hoist"
  // or "deduplicate" this match to the top of the function.
  match exec_builder.model {
    RouterVideoModel::PreviewModel |
    RouterVideoModel::Seedance2p0BytePlus |
    RouterVideoModel::Seedance2p0BytePlusUltra => {
      exec_builder.model = RouterVideoModel::Seedance2p0;
    },
    RouterVideoModel::PreviewModelFast |
    RouterVideoModel::Seedance2p0BytePlusFast |
    RouterVideoModel::Seedance2p0BytePlusUltraFast => {
      exec_builder.model = RouterVideoModel::Seedance2p0Fast;
    },
    RouterVideoModel::Seedance2p5Ultra => {
      exec_builder.model = RouterVideoModel::Seedance2p5;
    },
    _ => {}, // Fall-through
  }

  // Fal, GmiCloud, and Grok (xAI) take image URLs directly, not media file tokens.
  // Resolve tokens to URLs before building.
  if matches!(provider, RouterProvider::Fal | RouterProvider::GmiCloud | RouterProvider::GrokApi) {
    resolve_media_tokens_to_urls(&mut exec_builder, media_file_to_url_map.as_ref());
  }

  let finish_cost = finish_seedance_draft.as_ref().map(FinishSeedanceDraft::retail_cost);
  let execution = if let Some(finish) = finish_seedance_draft {
    VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::KinoviSeedanceDraftFinish(finish))
  } else {
    let mut execution = exec_builder.build2().map_err(|err| {
      warn!("Failed to build2 for v2 pipeline: {}", err);
      map_router_error_to_web_error(err)
    })?;
    if is_seedance_preview {
      let VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviSeedance2p5(draft)) = &mut execution
      else { return Err(CommonWebError::server_error_with_message("Seedance draft route is unavailable")); };
      draft.generation = Seedance2p5Generation::Draft;
    }
    execution
  };

  // 2. Calculate cost.
  //    Kinovi H3 uses the marked-up cost of the planned provider request.
  //    Other ArtCraft-billable models use their own retail schedule.
  let system_cost_estimate = if let Some(cost) = finish_cost {
    cost
  } else if let VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviMinimaxH3(draft)) = &execution {
    draft.estimate_retail_cost().map_err(map_router_error_to_web_error)?
  } else {
    let mut cost_builder = router_builder.clone();
    cost_builder.provider = RouterProvider::Artcraft;

    cost_builder.build2()
      .map_err(|e| {
        warn!("Failed to build2 cost estimate for v2: {}", e);
        CommonWebError::from_error(e)
      })?
      .estimate_cost()
      .map_err(|e| {
        warn!("Failed to estimate cost for v2: {}", e);
        CommonWebError::from_error(e)
      })?
  };

  let cost = system_cost_estimate.cost_in_credits.unwrap_or(0);

  // Provider-side estimate (what the fulfilling provider charges us). The
  // router defers to the underlying provider crates (kinovi_web_client,
  // gmicloud_client, grok_api_client, the fal pricing modules, etc.) per
  // request variant. Bookkeeping only — failures must not block generation.
  let (provider_credits, provider_cents) = match execution.estimate_cost() {
    Ok(estimate) => (estimate.cost_in_credits, estimate.cost_in_usd_cents),
    Err(err) => {
      warn!("Failed to estimate provider cost for v2 video: {}", err);
      (None, None)
    }
  };

  let cost_estimates = JobCostEstimates {
    maybe_external_third_party_cost_credits: provider_credits.and_then(|v| u32::try_from(v).ok()),
    maybe_external_third_party_cost_usd_cents: provider_cents.and_then(|v| u32::try_from(v).ok()),
    maybe_system_cost_credits: system_cost_estimate.cost_in_credits
      .and_then(|v| u32::try_from(v).ok()),
    maybe_system_cost_usd_cents: system_cost_estimate.cost_in_usd_cents
      .and_then(|v| u32::try_from(v).ok()),
  };

  info!("v2 estimated cost: {} credits (estimates: {:?})", cost, cost_estimates);

  // Leave time for job registration after fal acknowledges the submission.
  let fal_submission_deadline = (recover_submission_charge && matches!(provider, RouterProvider::Fal))
    .then(|| Instant::now() + RECOVERABLE_FAL_SUBMISSION_TIMEOUT);
  let minimax_upload_deadline = minimax_h3_on_kinovi.then(|| Instant::now() + MINIMAX_H3_UPLOAD_TIMEOUT);

  // 3. Bill wallet on the handler's connection (same pre-request DB phase).
  let billing = bill_wallet_for_registration(user_token, cost, recover_submission_charge, &mut mysql_connection).await?;

  // Debug-log the outbound provider request BEFORE the send — still on the
  // handler's connection — so the payload is captured even when the
  // upload/enqueue fails.
  if let Some(debug_log_type) = provider_request_debug_log_type(provider) {
    insert_provider_request_debug_log(
      debug_log_context,
      debug_log_type,
      &format!("{:#?}", execution),
      &mut *mysql_connection,
    ).await;
  }

  // NB: Done with pre-request DB writes. Release the pooled connection before
  // the (slow, external) provider call — holding it across that call is what
  // starves the pool and causes PoolTimedOut. Post-send writes re-acquire.
  drop(mysql_connection);

  // 4. Upload media (if draft) and generate video.
  //    The entire block is wrapped so Kinovi failures trigger a refund.
  //    NB: No pooled DB connection is held across this call.
  let submission = upload_and_generate(
    execution,
    server_state,
    media_file_to_url_map.as_ref(),
    kinovi_character_id_map.as_ref(),
    kinovi_account,
    predownloaded_media_paths,
    minimax_upload_deadline,
  );
  let result = match fal_submission_deadline {
    Some(deadline) => await_fal_submission(deadline, submission).await,
    None => submission.await,
  };

  // 5. Refund a failed submission when recovery is enabled or for other Kinovi requests.
  if let Err(ref err) = result {
    if recover_submission_charge {
      if let Some(ledger_entry_token) = billing.maybe_wallet_ledger_entry_token.as_ref() {
        refund_failed_generation_submission(&server_state.mysql_pool, GenerationChargeRecovery {
          job_token: billing.apriori_job_token.clone(),
          ledger_entry_token: ledger_entry_token.clone(),
        }).await;
      }
    } else if matches!(provider, RouterProvider::KinoviWeb) {
      if let Some(ledger_entry_token) = billing.maybe_wallet_ledger_entry_token.as_ref() {
        warn!("Kinovi v2 generation failed, issuing refund for {}: {:?}", ledger_entry_token.as_str(), err);

        match server_state.mysql_pool.acquire().await {
          Ok(mut refund_connection) => {
            if let Err(refund_err) = refund_wallet_after_api_failure(ledger_entry_token, &mut refund_connection).await {
              error!("Failed to refund wallet after Kinovi v2 failure: {:?}", refund_err);
            }
          }
          Err(acquire_err) => {
            error!("Failed to acquire MySQL connection to refund wallet after Kinovi v2 failure: {:?}", acquire_err);
          }
        }
      }
    }
  }

  let response = result?;

  info!("v2 generation response: {:?}", response);

  Ok(PipelineResult { billing, response, cost_estimates })
}

/// Finalize the draft (uploading media if needed), then send the generation request.
///
/// This is the block that gets refunded on failure for Kinovi providers.
async fn upload_and_generate(
  draft_or_request: VideoGenerationDraftOrRequest,
  server_state: &ServerState,
  media_file_urls_by_token: Option<&HashMap<MediaFileToken, String>>,
  kinovi_character_ids: Option<&HashMap<CharacterToken, String>>,
  kinovi_account: KinoviAccount,
  predownloaded_media_paths: Option<&HashMap<String, PathBuf>>,
  minimax_upload_deadline: Option<Instant>,
) -> Result<GenerateVideoResponse, CommonWebError> {

  let provider = draft_or_request.get_provider();
  let client = build_router_client(provider, server_state, kinovi_account)?;

  let video_request = match draft_or_request {
    VideoGenerationDraftOrRequest::Request(request) => request,
    VideoGenerationDraftOrRequest::Draft(draft) => {
      let draft_context = VideoGenerationDraftContext {
        client: Some(&client),
        media_file_to_artcraft_url_map: media_file_urls_by_token,
        character_token_to_kinovi_id_map: kinovi_character_ids,
        predownloaded_media_paths,
      };

      let finalize = draft.finalize(draft_context);
      // Bound uploads before submission without cancelling an in-flight provider job.
      let result = match minimax_upload_deadline {
        Some(deadline) => timeout_at(deadline, finalize).await.map_err(|_| {
          warn!("MiniMax H3 upload reached the deadline for a recoverable charge");
          CommonWebError::server_error_with_message("MiniMax H3 media upload timed out")
        })?,
        None => finalize.await,
      };
      result.map_err(|err| {
        warn!("Failed to finalize v2 draft: {:?}", err);
        map_router_error_to_web_error(err)
      })?
    }
  };

  video_request.send_request(&client)
      .await
      .map_err(|err| {
        warn!("v2 video generation failed: {:?}", err);
        map_router_error_to_web_error(err)
      })
}

async fn await_fal_submission(
  deadline: Instant,
  submission: impl Future<Output = Result<GenerateVideoResponse, CommonWebError>>,
) -> Result<GenerateVideoResponse, CommonWebError> {
  timeout_at(deadline, submission).await.map_err(|_| {
    warn!("Fal submission reached the deadline for a recoverable charge");
    CommonWebError::server_error_with_message("Fal submission timed out")
  })?
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::future::pending;

  #[actix_web::test]
  async fn stalled_fal_submission_returns_an_error_for_charge_recovery() {
    let result = await_fal_submission(Instant::now(), pending()).await;
    let Err(error) = result else { panic!("expected the fal submission to time out") };
    assert!(error.to_string().contains("Fal submission timed out"));
  }
}

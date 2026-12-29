use artcraft_router::generate::generate_image::generate_image_response::GenerateImageResponse;
use enums::common::generation::common_model_type::CommonModelType;
use log::info;
use mysql_queries::queries::generic_inference::api_providers::kinovi_web::insert_generic_inference_job_for_kinovi_web_queue_with_apriori_job_token::KinoviVersion;
use tokens::tokens::generic_inference_jobs::InferenceJobToken;

use crate::billing::wallets::recover_generation_charge::require_charge_for_job_registration;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::generate::image::pipeline_result::ImagePipelineResult;
use crate::http_server::endpoints::omni_gen::shared_utils::kinovi_account::KinoviAccount;

use super::insert_fal_job::{insert_fal_job, InsertFalJobArgs};
use super::insert_kinovi_web_jobs::{insert_kinovi_web_jobs, InsertKinoviWebJobsArgs};
use super::shared_job_args::SharedJobArgs;

pub async fn insert_image_generation_job(
  pipeline_result: &ImagePipelineResult,
  kinovi_account: KinoviAccount,
  shared: SharedJobArgs<'_, '_>,
) -> Result<InferenceJobToken, CommonWebError> {
  let job_token = match &pipeline_result.response {
    GenerateImageResponse::KinoviWeb(payload) => {
      info!("Inserting kinovi_web image job(s) with token: {:?}", pipeline_result.apriori_job_token);

      let kinovi_version = match kinovi_account {
        KinoviAccount::Volcengine => KinoviVersion::Volcengine,
        KinoviAccount::BytePlus => KinoviVersion::BytePlus,
        KinoviAccount::BytePlusUltra => KinoviVersion::BytePlusUltra,
      };

      let result = insert_kinovi_web_jobs(InsertKinoviWebJobsArgs {
        primary_order_id: &payload.order_id,
        maybe_additional_order_ids: payload.maybe_order_ids.as_deref(),
        maybe_wallet_ledger_entry_token: pipeline_result.maybe_wallet_ledger_entry_token.as_ref(),
        kinovi_version,
        shared,
      }).await?;
      result.primary_job_token
    }
    GenerateImageResponse::Fal(payload) => {
      info!("Inserting fal image job with token: {:?}", pipeline_result.apriori_job_token);
      let external_job_id = payload.request_id.as_deref().unwrap_or_default();
      let maybe_wallet_ledger_entry_token = if matches!(shared.maybe_model_type, Some(CommonModelType::NanoBanana2p1 | CommonModelType::NanoBanana3 | CommonModelType::MuseImage2)) {
        if external_job_id.is_empty() {
          return Err(CommonWebError::server_error_with_message("Fal did not return a request ID"));
        }
        if let Some(ledger_entry_token) = &pipeline_result.maybe_wallet_ledger_entry_token {
          require_charge_for_job_registration(shared.apriori_job_token, ledger_entry_token, shared.transaction).await?;
        }
        pipeline_result.maybe_wallet_ledger_entry_token.as_ref()
      } else {
        None
      };
      insert_fal_job(InsertFalJobArgs {
        external_job_id,
        maybe_wallet_ledger_entry_token,
        shared,
      }).await?
    }
    GenerateImageResponse::Artcraft(payload) => {
      // The omni image pipeline never dispatches via the Artcraft provider
      // itself today (everything routes to Fal or Kinovi), but the response
      // variant exists so we cover it defensively — Artcraft jobs come back
      // already inserted server-side, so just propagate the token.
      payload.inference_job_token.clone()
    }
  };
  Ok(job_token)
}

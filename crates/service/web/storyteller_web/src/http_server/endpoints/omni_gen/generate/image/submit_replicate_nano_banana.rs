use artcraft_router::api::image_list_ref::ImageListRef;
use artcraft_router::api::router_image_model::RouterImageModel;
use artcraft_router::generate::generate_image::generate_image_request_builder::GenerateImageRequestBuilder;
use artcraft_router::generate::generate_image::generate_image_response::GenerateImageResponse;
use artcraft_router::generate::generate_image::providers::artcraft::replicate_nano_banana::ReplicateNanoBananaSettings;
use mysql_queries::queries::wallets::generation_charge_recovery::list_due_generation_charges::GenerationChargeRecovery;
use replicate_client::{NanoBananaInput, NanoBananaModel};
use sqlx::{pool::PoolConnection, MySql};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;

use crate::billing::wallets::attempt_wallet_deduction::deduct_recoverable_generation_charge;
use crate::billing::wallets::recover_generation_charge::refund_failed_generation_submission;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::generate::image::pipeline_result::ImagePipelineResult;
use crate::http_server::endpoints::omni_gen::shared_utils::map_kinovi_web_router_error::map_router_error_to_web_error;
use crate::state::server_state::ServerState;
use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::MediaFilesAsCdnUrlListAndMap;

pub async fn submit_replicate_nano_banana(
  builder: &GenerateImageRequestBuilder,
  server_state: &ServerState,
  user_token: &UserToken,
  resolved_media: &MediaFilesAsCdnUrlListAndMap,
  mut mysql_connection: PoolConnection<MySql>,
) -> Result<ImagePipelineResult, CommonWebError> {
  let client = server_state.inference_providers.maybe_replicate.as_ref().ok_or(CommonWebError::NotFound)?;
  let model = match builder.model {
    RouterImageModel::NanoBanana2p1 => NanoBananaModel::V2p1,
    RouterImageModel::NanoBanana3 => NanoBananaModel::V3,
    _ => return Err(CommonWebError::NotFound),
  };
  let settings = ReplicateNanoBananaSettings::from_builder(builder).map_err(map_router_error_to_web_error)?;
  let prompt = builder.prompt.as_deref().map(str::trim).filter(|prompt| !prompt.is_empty())
    .ok_or_else(|| CommonWebError::BadInputWithSimpleMessage("Nano Banana requires a prompt".to_owned()))?;
  let image_input = match &builder.image_inputs {
    None => Vec::new(),
    Some(ImageListRef::MediaFileTokens(tokens)) => tokens.iter().map(|token| {
      resolved_media.token_to_url_map.get(token).map(String::as_str).ok_or_else(|| {
        CommonWebError::BadInputWithSimpleMessage("Nano Banana requires accessible ArtCraft reference images".to_owned())
      })
    }).collect::<Result<Vec<_>, _>>()?,
    Some(ImageListRef::Urls(_)) => return Err(CommonWebError::BadInputWithSimpleMessage(
      "Nano Banana requires resolved ArtCraft reference images".to_owned(),
    )),
  };

  let apriori_job_token = InferenceJobToken::generate();
  let deduction = deduct_recoverable_generation_charge(
    user_token, &apriori_job_token, settings.retail_credits(), &mut mysql_connection,
  ).await?;
  drop(mysql_connection);

  let input = NanoBananaInput { prompt, resolution: settings.resolution, aspect_ratio: settings.aspect_ratio, image_input };
  let prediction_id = match client.create_nano_banana(model, &input).await {
    Ok(id) => id,
    Err(err) => {
      refund_failed_generation_submission(&server_state.mysql_pool, GenerationChargeRecovery {
        job_token: apriori_job_token,
        ledger_entry_token: deduction.ledger_entry_token,
      }).await;
      return Err(CommonWebError::from_anyhow_error(err));
    }
  };

  Ok(ImagePipelineResult {
    apriori_job_token,
    response: GenerateImageResponse::Replicate { prediction_id },
    maybe_wallet_ledger_entry_token: Some(deduction.ledger_entry_token),
  })
}

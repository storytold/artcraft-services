use artcraft_router::api::image_list_ref::ImageListRef;
use artcraft_router::api::router_image_model::RouterImageModel;
use artcraft_router::generate::generate_image::generate_image_request_builder::GenerateImageRequestBuilder;
use artcraft_router::generate::generate_image::generate_image_response::GenerateImageResponse;
use artcraft_router::generate::generate_image::providers::artcraft::replicate_nano_banana::ReplicateNanoBananaSettings;
use log::error;
use replicate_client::{NanoBananaInput, NanoBananaModel};
use sqlx::{pool::PoolConnection, MySql};
use tokens::tokens::generic_inference_jobs::InferenceJobToken;
use tokens::tokens::users::UserToken;

use crate::billing::wallets::attempt_wallet_deduction::attempt_wallet_deduction_else_common_web_error;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoint_helpers::refund_wallet_after_api_failure::refund_wallet_after_api_failure;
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
  let deduction = attempt_wallet_deduction_else_common_web_error(
    user_token, Some(apriori_job_token.as_str()), settings.retail_credits(), &mut mysql_connection,
  ).await?;
  drop(mysql_connection);

  let input = NanoBananaInput { prompt, resolution: settings.resolution, aspect_ratio: settings.aspect_ratio, image_input };
  let prediction_id = match client.create_nano_banana(model, &input).await {
    Ok(id) => id,
    Err(err) => {
      match server_state.mysql_pool.acquire().await {
        Ok(mut connection) => {
          if let Err(refund_err) = refund_wallet_after_api_failure(&deduction.ledger_entry_token, &mut connection).await {
            error!("Nano Banana submission refund failed: {refund_err:?}");
          }
        }
        Err(refund_err) => error!("Could not acquire a connection for Nano Banana refund: {refund_err}"),
      }
      return Err(CommonWebError::from_anyhow_error(err));
    }
  };

  Ok(ImagePipelineResult {
    apriori_job_token,
    response: GenerateImageResponse::Replicate { prediction_id },
    maybe_wallet_ledger_entry_token: Some(deduction.ledger_entry_token),
  })
}

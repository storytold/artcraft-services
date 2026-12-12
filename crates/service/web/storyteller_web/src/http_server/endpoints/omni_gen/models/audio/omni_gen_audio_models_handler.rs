use std::sync::Arc;

use actix_web::web::{Json, Query};
use actix_web::{web, HttpRequest};
use artcraft_api_defs::omni_gen::models::omni_gen_audio_models::{OmniGenAudioModelsQuery, OmniGenAudioModelsResponse};
use enums::common::generation::common_audio_model::CommonAudioModel;

use crate::configs::omni_gen::audio_models::OMNI_GEN_AUDIO_MODELS_AND_PROVIDERS;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::state::server_state::ServerState;

/// List available audio models.
#[utoipa::path(
  get,
  tag = "Omni Gen",
  path = "/v1/omni_gen/models/audio",
  params(OmniGenAudioModelsQuery),
  responses(
    (status = 200, description = "Success", body = OmniGenAudioModelsResponse),
    (status = 500, description = "Server error"),
  ),
)]
pub async fn omni_gen_audio_models_handler(
  _http_request: HttpRequest,
  _server_state: web::Data<Arc<ServerState>>,
  query: Query<OmniGenAudioModelsQuery>,
) -> Result<Json<OmniGenAudioModelsResponse>, CommonWebError> {
  let mut response = (*OMNI_GEN_AUDIO_MODELS_AND_PROVIDERS).clone();
  if query.catalog_version.unwrap_or(1) < 2 {
    response.models.retain(|entry| entry.model != CommonAudioModel::SeedAudio1p5);
    for provider in &mut response.providers {
      provider.models.retain(|entry| entry.model != CommonAudioModel::SeedAudio1p5);
    }
  }
  Ok(Json(response))
}

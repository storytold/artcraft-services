use enums::common::generation::common_image_model::CommonImageModel;

use crate::configs::omni_gen::image_models::OMNI_GEN_IMAGE_MODELS_AND_PROVIDERS;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use actix_web::web::{Json, Query};
use actix_web::HttpRequest;
use artcraft_api_defs::omni_gen::models::omni_gen_image_models::{
  OmniGenImageModelsQuery,
  OmniGenImageModelsResponse,
};

/// List available image models.
#[utoipa::path(
  get,
  tag = "Omni Gen",
  path = "/v1/omni_gen/models/image",
  params(OmniGenImageModelsQuery),
  responses(
    (status = 200, description = "Success", body = OmniGenImageModelsResponse),
    (status = 500, description = "Server error"),
  ),
)]
pub async fn omni_gen_image_models_handler(
  _http_request: HttpRequest,
  query: Query<OmniGenImageModelsQuery>,
) -> Result<Json<OmniGenImageModelsResponse>, CommonWebError> {
  Ok(Json(image_models_for_catalog_version(query.catalog_version)))
}

fn image_models_for_catalog_version(version: Option<u16>) -> OmniGenImageModelsResponse {
  let mut response = (*OMNI_GEN_IMAGE_MODELS_AND_PROVIDERS).clone();
  if version.unwrap_or(1) < 3 {
    let available = |model| !matches!(model,
      CommonImageModel::NanoBanana2p1 | CommonImageModel::NanoBanana3
        | CommonImageModel::Flux3p1Image | CommonImageModel::Flux3p1ImageFast
    );
    response.models.retain(|details| available(details.model));
    for provider in &mut response.providers {
      provider.models.retain(|details| available(details.model));
    }
  }
  if version.unwrap_or(1) < 2 {
    // Older Tauri builds can display unknown IDs but reject them at submission.
    let legacy_model = |model| !matches!(model,
      CommonImageModel::GptImage2p6Flare | CommonImageModel::GptImage2p6Sunburst | CommonImageModel::Seedream5p5
    );
    response.models.retain(|details| legacy_model(details.model));
    for provider in &mut response.providers {
      provider.models.retain(|details| legacy_model(details.model));
    }
  }
  response
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn new_image_models_require_catalog_v3() {
    for (version, expected) in [(None, false), (Some(2), false), (Some(3), true)] {
      let catalog = image_models_for_catalog_version(version);
      for model in [
        CommonImageModel::NanoBanana2p1,
        CommonImageModel::NanoBanana3,
        CommonImageModel::Flux3p1Image,
        CommonImageModel::Flux3p1ImageFast,
      ] {
        let details = catalog.models.iter().find(|item| item.model == model);
        assert_eq!(details.is_some(), expected);
        if let Some(details) = details {
          assert_eq!(details.image_edit_supported, Some(true));
        }
        assert_eq!(catalog.providers.iter().flat_map(|provider| &provider.models)
          .any(|item| item.model == model), expected);
      }
    }
  }

  #[test]
  fn only_updated_clients_discover_new_image_models() {
    let original = image_models_for_catalog_version(None);
    let updated = image_models_for_catalog_version(Some(2));
    for model in [
      CommonImageModel::GptImage2p6Flare, CommonImageModel::GptImage2p6Sunburst, CommonImageModel::Seedream5p5,
    ] {
      assert!(!original.models.iter().any(|item| item.model == model));
      assert!(!original.providers.iter().flat_map(|p| &p.models).any(|item| item.model == model));
      assert!(updated.models.iter().any(|item| item.model == model));
      assert!(updated.providers.iter().flat_map(|p| &p.models).any(|item| item.model == model));
    }
  }
}

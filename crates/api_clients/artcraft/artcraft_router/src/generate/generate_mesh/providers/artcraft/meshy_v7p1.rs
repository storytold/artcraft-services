use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_mesh_cost_and_generate_request::OmniGenMeshCostAndGenerateRequest;
use enums::common::generation::common_mesh_model::CommonMeshModel;
use enums::common::generation::common_mesh_output_type::CommonMeshOutputType;
use fal_client::requests::api::mesh::meshy_v7p1::cost_in_cents;

use crate::client::router_artcraft_client::RouterArtcraftClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_mesh::generate_mesh_request_builder::GenerateMeshRequestBuilder;
use crate::generate::generate_mesh::generate_mesh_response::GenerateMeshResponse;
use crate::generate::generate_mesh::mesh_generation_cost_estimate::MeshGenerationCostEstimate;
use crate::generate::generate_mesh::mesh_generation_draft_or_request::MeshGenerationDraftOrRequest;
use crate::generate::generate_mesh::mesh_generation_request::MeshGenerationRequest;
use crate::generate::generate_mesh::providers::artcraft::build_common::build_artcraft_omni_mesh_request;
use crate::generate::generate_mesh::providers::artcraft::request_common::send_artcraft_omni_mesh_request;
use crate::generate::generate_mesh::providers::fal::meshy_v7p1::validate_meshy_v7p1_options;

#[derive(Clone, Debug)]
pub struct ArtcraftMeshyV7p1RequestState {
  pub request: OmniGenMeshCostAndGenerateRequest,
}

impl ArtcraftMeshyV7p1RequestState {
  pub fn estimate_cost(&self) -> MeshGenerationCostEstimate {
    let textured = self.request.mesh_output_type != Some(CommonMeshOutputType::Geometry)
      && self.request.enable_texture != Some(false);
    let cents = cost_in_cents(textured);
    MeshGenerationCostEstimate {
      cost_in_credits: Some(cents),
      cost_in_usd_cents: Some(cents),
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
      failures_are_refunded: None,
    }
  }

  pub async fn send(&self, client: &RouterArtcraftClient) -> Result<GenerateMeshResponse, ArtcraftRouterError> {
    send_artcraft_omni_mesh_request(&self.request, client).await
  }
}

pub fn build_artcraft_meshy_v7p1(builder: GenerateMeshRequestBuilder) -> Result<MeshGenerationDraftOrRequest, ArtcraftRouterError> {
  validate_meshy_v7p1_options(&builder)?;
  let request = build_artcraft_omni_mesh_request(builder, CommonMeshModel::MeshyV7p1)?;
  let state = ArtcraftMeshyV7p1RequestState { request };
  Ok(MeshGenerationDraftOrRequest::Request(MeshGenerationRequest::ArtcraftMeshyV7p1(state)))
}

#[cfg(test)]
mod tests {
  use enums::common::generation::common_mesh_quality::CommonMeshQuality;

  use crate::client::request_mismatch_mitigation_strategy::RequestMismatchMitigationStrategy;
  use crate::errors::client_error::ClientError;

  use super::*;

  #[test]
  fn strict_requests_reject_unsupported_options_before_forwarding() {
    let builder = GenerateMeshRequestBuilder {
      prompt: Some("A ceramic vase".to_string()),
      texture_quality: Some(CommonMeshQuality::Detailed),
      request_mismatch_mitigation_strategy: RequestMismatchMitigationStrategy::ErrorOut,
      ..Default::default()
    };
    assert!(matches!(build_artcraft_meshy_v7p1(builder), Err(ArtcraftRouterError::Client(
      ClientError::ModelDoesNotSupportOption { field: "texture_quality", .. }
    ))));
  }
}

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;

use crate::client::router_artcraft_client::RouterArtcraftClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::{
  generate_video_response::GenerateVideoResponse,
  video_generation_cost_estimate::VideoGenerationCostEstimate,
};
use super::super::request_common::send_artcraft_omni_video_request;
use crate::generate::generate_video::providers::seedance_2p6::Seedance2p6Settings;
use super::cost::estimate_seedance_2p6_cost;

#[derive(Clone, Debug)]
pub struct ArtcraftSeedance2p6Request {
  pub(super) request: OmniGenVideoCostAndGenerateRequest,
  pub(super) settings: Seedance2p6Settings,
}

impl ArtcraftSeedance2p6Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_seedance_2p6_cost(&self.settings)
  }

  pub async fn send(&self, client: &RouterArtcraftClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    send_artcraft_omni_video_request(&self.request, client).await
  }
}

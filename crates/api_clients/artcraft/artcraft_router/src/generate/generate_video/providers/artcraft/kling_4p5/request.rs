use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;

use crate::{
  client::router_artcraft_client::RouterArtcraftClient,
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::{generate_video_response::GenerateVideoResponse, providers::kling_4p5::Kling4p5Settings, video_generation_cost_estimate::VideoGenerationCostEstimate},
};

use super::super::request_common::send_artcraft_omni_video_request;
use super::cost::estimate_kling_4p5_cost;

#[derive(Clone, Debug)]
pub struct ArtcraftKling4p5Request {
  pub(super) request: OmniGenVideoCostAndGenerateRequest,
  pub(super) settings: Kling4p5Settings,
}

impl ArtcraftKling4p5Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_kling_4p5_cost(self.settings.resolution, self.settings.duration, true)
  }

  pub async fn send(&self, client: &RouterArtcraftClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    send_artcraft_omni_video_request(&self.request, client).await
  }
}

use kinovi_web_client::generate::video::generate_kling_4p5::{generate_kling_4p5, GenerateKling4p5Request};

use crate::{
  client::router_kinovi_web_client::RouterKinoviWebClient,
  errors::{artcraft_router_error::ArtcraftRouterError, provider_error::ProviderError},
  generate::generate_video::{
    generate_video_response::{GenerateVideoResponse, KinoviWebVideoResponsePayload},
    providers::artcraft::kling_4p5::cost::estimate_kling_4p5_cost,
    video_generation_cost_estimate::VideoGenerationCostEstimate,
  },
};

#[derive(Clone, Debug)]
pub struct KinoviKling4p5Request {
  pub(super) request: GenerateKling4p5Request,
}

impl KinoviKling4p5Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_kling_4p5_cost(self.request.resolution, self.request.duration_seconds, false)
  }

  pub async fn send(&self, client: &RouterKinoviWebClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = generate_kling_4p5(&self.request, &client.session).await.map_err(|error| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(error)))?;
    Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload { order_id: response.order_id, task_id: response.task_id, maybe_order_ids: response.order_ids, maybe_task_ids: response.task_ids }))
  }
}

use kinovi_web_client::generate::video::generate_magi_2::{generate_magi_2, GenerateMagi2Request};

use crate::{
  client::router_kinovi_web_client::RouterKinoviWebClient,
  errors::{artcraft_router_error::ArtcraftRouterError, provider_error::ProviderError},
  generate::generate_video::{
    generate_video_response::{GenerateVideoResponse, KinoviWebVideoResponsePayload},
    providers::artcraft::magi_2::cost::estimate_magi_2_supplier_cost,
    video_generation_cost_estimate::VideoGenerationCostEstimate,
  },
};

#[derive(Clone, Debug)]
pub struct KinoviMagi2Request {
  pub(super) request: GenerateMagi2Request,
}

impl KinoviMagi2Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_magi_2_supplier_cost(self.request.duration_seconds)
  }

  pub async fn send(&self, client: &RouterKinoviWebClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = generate_magi_2(&self.request, &client.session).await
      .map_err(|error| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(error)))?;
    Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload {
      order_id: response.order_id,
      task_id: response.task_id,
      maybe_order_ids: response.order_ids,
      maybe_task_ids: response.task_ids,
    }))
  }
}

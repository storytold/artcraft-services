use kinovi_web_client::generate::video::generate_minimax_h3::{generate_minimax_h3, GenerateMinimaxH3Request};

use crate::client::router_kinovi_web_client::RouterKinoviWebClient;
use crate::errors::{artcraft_router_error::ArtcraftRouterError, provider_error::ProviderError};
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::generate_video_response::{GenerateVideoResponse, KinoviWebVideoResponsePayload};

use super::cost::KinoviMinimaxH3Cost;

#[derive(Clone, Debug)]
pub struct KinoviMinimaxH3Request {
  pub(super) request: GenerateMinimaxH3Request,
  pub(super) cost: KinoviMinimaxH3Cost,
}

impl KinoviMinimaxH3Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    self.cost.estimate_supplier()
  }

  pub async fn send(&self, client: &RouterKinoviWebClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = generate_minimax_h3(&self.request, &client.session).await.map_err(|error| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(error)))?;
    Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload { order_id: response.order_id, task_id: response.task_id, maybe_order_ids: response.order_ids, maybe_task_ids: response.task_ids }))
  }
}

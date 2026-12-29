use kinovi_web_client::generate::video::generate_happy_wan_1p0::{generate_happy_wan_1p0, GenerateHappyWan1p0Request};

use crate::client::router_kinovi_web_client::RouterKinoviWebClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::provider_error::ProviderError;
use crate::generate::generate_video::generate_video_response::{GenerateVideoResponse, KinoviWebVideoResponsePayload};
use crate::generate::generate_video::providers::happy_wan_1p0::HappyWanSettings;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

#[derive(Clone, Debug)]
pub struct KinoviHappyWan1p0Request {
  pub(crate) request: GenerateHappyWan1p0Request,
  pub(crate) settings: HappyWanSettings,
}

impl KinoviHappyWan1p0Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    self.settings.estimate_supplier_cost()
  }

  pub async fn send(&self, client: &RouterKinoviWebClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = generate_happy_wan_1p0(&self.request, &client.session).await
      .map_err(|err| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(err)))?;
    Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload {
      order_id: response.order_id,
      task_id: response.task_id,
      maybe_order_ids: response.order_ids,
      maybe_task_ids: response.task_ids,
    }))
  }
}

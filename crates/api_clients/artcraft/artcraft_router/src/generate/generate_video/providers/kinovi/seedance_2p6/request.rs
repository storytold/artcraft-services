use kinovi_web_client::generate::video::generate_seedance_2p6::{generate_seedance_2p6, GenerateSeedance2p6Request};

use crate::{
  client::router_kinovi_web_client::RouterKinoviWebClient,
  errors::{artcraft_router_error::ArtcraftRouterError, provider_error::ProviderError},
  generate::generate_video::{
    generate_video_response::{GenerateVideoResponse, KinoviWebVideoResponsePayload},
    providers::{
      artcraft::seedance_2p6::cost::estimate_seedance_2p6_supplier_cost,
      seedance_2p6::Seedance2p6Settings,
    },
    video_generation_cost_estimate::VideoGenerationCostEstimate,
  },
};

#[derive(Clone, Debug)]
pub struct KinoviSeedance2p6Request {
  pub(super) request: GenerateSeedance2p6Request,
  pub(super) settings: Seedance2p6Settings,
}

impl KinoviSeedance2p6Request {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_seedance_2p6_supplier_cost(&self.settings)
  }

  pub async fn send(&self, client: &RouterKinoviWebClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = generate_seedance_2p6(&self.request, &client.session).await
      .map_err(|error| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(error)))?;
    Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload {
      order_id: response.order_id,
      task_id: response.task_id,
      maybe_order_ids: response.order_ids,
      maybe_task_ids: response.task_ids,
    }))
  }
}

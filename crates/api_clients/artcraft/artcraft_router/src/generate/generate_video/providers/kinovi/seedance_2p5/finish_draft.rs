use enums::common::generation::common_resolution::CommonResolution;
use kinovi_web_client::generate::video::generate_seedance_2p5::{
  finish_seedance_2p5_draft, KinoviSeedance2p5OutputResolution, SeedanceDraftFinalResolution,
};

use crate::client::router_kinovi_web_client::RouterKinoviWebClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::provider_error::ProviderError;
use crate::generate::generate_video::generate_video_response::{GenerateVideoResponse, KinoviWebVideoResponsePayload};
use crate::generate::generate_video::providers::artcraft::seedance_common::seedance_2p5_usd_cents;
use crate::generate::generate_video::providers::kinovi::seedance_2p5::cost::KinoviSeedance2p5CostState;
use crate::generate::generate_video::providers::kinovi::seedance_2p5::request::Seedance2p5Generation;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

#[derive(Clone, Debug)]
pub struct FinishSeedanceDraft {
  pub task_id: String,
  pub resolution: SeedanceDraftFinalResolution,
  pub duration_seconds: u8,
  pub reference_video_seconds: Option<u16>,
}

impl FinishSeedanceDraft {
  pub fn retail_cost(&self) -> VideoGenerationCostEstimate {
    let cents = match self.resolution {
      SeedanceDraftFinalResolution::TenEightyP => seedance_2p5_usd_cents(
        CommonResolution::TenEightyP, u16::from(self.duration_seconds), 1,
        self.reference_video_seconds.is_some(), self.reference_video_seconds,
      ),
      SeedanceDraftFinalResolution::FourK => {
        let cost = self.supplier_pricing().supplier_cost();
        (cost.usd_cents_fractional * 1.10).ceil() as u64
      }
    };
    VideoGenerationCostEstimate {
      cost_in_credits: Some(cents),
      cost_in_usd_cents: Some(cents),
      failures_are_refunded: Some(true),
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
    }
  }

  pub fn supplier_cost(&self) -> VideoGenerationCostEstimate {
    self.supplier_pricing().estimate_cost()
  }

  fn supplier_pricing(&self) -> KinoviSeedance2p5CostState {
    KinoviSeedance2p5CostState {
      generation: Seedance2p5Generation::Standard,
      resolution: Some(match self.resolution {
        SeedanceDraftFinalResolution::TenEightyP => KinoviSeedance2p5OutputResolution::TenEightyP,
        SeedanceDraftFinalResolution::FourK => KinoviSeedance2p5OutputResolution::FourK,
      }),
      duration_seconds: self.duration_seconds,
      batch_count: None,
      has_video_references: self.reference_video_seconds.is_some(),
      total_input_seconds: self.reference_video_seconds.map(|seconds| seconds.min(30) as u8),
    }
  }

  pub async fn send(&self, client: &RouterKinoviWebClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = finish_seedance_2p5_draft(
      &client.session, &self.task_id, self.resolution, self.duration_seconds,
    ).await.map_err(|err| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(err)))?;
    Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload {
      order_id: response.order_id,
      task_id: response.task_id,
      maybe_order_ids: response.order_ids,
      maybe_task_ids: response.task_ids,
    }))
  }
}

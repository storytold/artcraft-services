use kinovi_web_client::generate::video::generate_minimax_h3::MinimaxH3Resolution;

use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

// Kinovi's advertised selling rates, in hundredths of a US cent.
// https://kinovi.ai/models/minimax-h3-reference-to-video
const RATE_768P: u64 = 677;
const RATE_2K: u64 = 1_083;
const INCLUDED_IMAGES: usize = 5;
const EXTRA_IMAGE_RATE: u64 = 271;

#[derive(Clone, Copy, Debug)]
pub(super) struct KinoviMinimaxH3Cost {
  pub resolution: MinimaxH3Resolution,
  pub duration_seconds: u16,
  pub reference_image_count: usize,
  pub reference_video_input_millis: Option<u64>,
}

impl KinoviMinimaxH3Cost {
  pub fn estimate(self) -> VideoGenerationCostEstimate {
    let rate = match self.resolution {
      MinimaxH3Resolution::SevenSixtyEightP => RATE_768P,
      MinimaxH3Resolution::TwoK => RATE_2K,
    };
    let extra_images = self.reference_image_count.saturating_sub(INCLUDED_IMAGES) as u64;
    let cost = self.reference_video_input_millis.map(|input_millis| {
      let billable_millis = u64::from(self.duration_seconds) * 1_000 + input_millis;
      (rate * billable_millis + extra_images * EXTRA_IMAGE_RATE * 1_000).div_ceil(100_000)
    });
    VideoGenerationCostEstimate { cost_in_credits: None, cost_in_usd_cents: cost, is_free: false, is_unlimited: false, is_rate_limited: false, has_watermark: false, failures_are_refunded: Some(true) }
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn applies_supplier_output_reference_and_extra_image_rates() {
    let output_only = KinoviMinimaxH3Cost { resolution: MinimaxH3Resolution::TwoK, duration_seconds: 10, reference_image_count: 5, reference_video_input_millis: Some(0) };
    assert_eq!(output_only.estimate().cost_in_usd_cents, Some(109));
    let references = KinoviMinimaxH3Cost { resolution: MinimaxH3Resolution::SevenSixtyEightP, reference_image_count: 7, reference_video_input_millis: Some(10_000), ..output_only };
    assert_eq!(references.estimate().cost_in_usd_cents, Some(141));
    let unmeasured_video = KinoviMinimaxH3Cost { reference_video_input_millis: None, ..references };
    assert_eq!(unmeasured_video.estimate().cost_in_usd_cents, None);
  }
}

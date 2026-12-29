use kinovi_web_client::generate::video::generate_minimax_h3::MinimaxH3Resolution;

use crate::api::router_resolution::RouterResolution;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::providers::fal::minimax_h3::build::check_reference_counts;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

use super::build::{plan_minimax_h3_duration, MAX_REFERENCE_DURATION_MILLIS, MIN_REFERENCE_DURATION_MILLIS};

// Kinovi's advertised selling rates, in hundredths of a US cent.
// https://kinovi.ai/models/minimax-h3-reference-to-video
const RATE_768P: u64 = 677;
const RATE_2K: u64 = 1_083;
const INCLUDED_IMAGES: usize = 5;
const EXTRA_IMAGE_RATE: u64 = 271;
const RETAIL_MARKUP_PERCENT: u64 = 115;
const RATE_SCALE: u64 = 100 * 1_000; // Hundredths of a cent × milliseconds.

#[derive(Clone, Copy, Debug)]
pub(super) struct KinoviMinimaxH3Cost {
  pub resolution: MinimaxH3Resolution,
  pub duration_seconds: u16,
  pub reference_image_count: usize,
  pub reference_video_input_millis: Option<u64>,
}

pub fn estimate_kinovi_minimax_h3_retail(
  builder: &GenerateVideoRequestBuilder,
) -> Result<VideoGenerationCostEstimate, ArtcraftRouterError> {
  KinoviMinimaxH3Cost::from_builder(builder)?.estimate_retail()
}

/// The legacy quote API supplies an image count and has no video or audio fields.
pub fn estimate_kinovi_minimax_h3_image_retail(
  builder: &GenerateVideoRequestBuilder,
  reference_image_count: usize,
) -> Result<VideoGenerationCostEstimate, ArtcraftRouterError> {
  check_reference_counts(reference_image_count, 0, 0)?;
  let cost = KinoviMinimaxH3Cost::from_builder(builder)?;
  KinoviMinimaxH3Cost { reference_image_count, ..cost }.estimate_retail()
}

impl KinoviMinimaxH3Cost {
  pub fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    // Preserve the resolution aliases supported by ArtCraft clients.
    let resolution = match builder.resolution {
      Some(RouterResolution::HalfK | RouterResolution::FourEightyP | RouterResolution::SevenTwentyP) =>
        MinimaxH3Resolution::SevenSixtyEightP,
      _ => MinimaxH3Resolution::TwoK,
    };
    let (images, videos, _) = builder.reference_counts();
    let reference_video_input_millis = if videos == 0 {
      Some(0)
    } else {
      let minimum = MIN_REFERENCE_DURATION_MILLIS.saturating_mul(videos as u64);
      builder.total_reference_video_input_millis
        .filter(|millis| (minimum..=MAX_REFERENCE_DURATION_MILLIS).contains(millis))
    };

    Ok(Self {
      resolution,
      duration_seconds: plan_minimax_h3_duration(builder.duration_seconds)?,
      reference_image_count: images,
      reference_video_input_millis,
    })
  }

  pub fn estimate_supplier(self) -> VideoGenerationCostEstimate {
    let cents = self.scaled_cost().map(|cost| cost.div_ceil(RATE_SCALE));
    cost_estimate(None, cents)
  }

  pub fn estimate_retail(self) -> Result<VideoGenerationCostEstimate, ArtcraftRouterError> {
    let cost = self.scaled_cost().ok_or_else(|| ArtcraftRouterError::InvalidInput(
      "MiniMax H3 needs the total reference video duration to calculate a price".to_owned(),
    ))?;
    // Apply the markup to the full cost before rounding once, at 100 credits per dollar.
    let credits = (cost * RETAIL_MARKUP_PERCENT).div_ceil(RATE_SCALE * 100);
    Ok(cost_estimate(Some(credits), Some(credits)))
  }

  fn scaled_cost(self) -> Option<u64> {
    let rate = match self.resolution {
      MinimaxH3Resolution::SevenSixtyEightP => RATE_768P,
      MinimaxH3Resolution::TwoK => RATE_2K,
    };
    let extra_images = self.reference_image_count.saturating_sub(INCLUDED_IMAGES) as u64;
    self.reference_video_input_millis.map(|input_millis| {
      let billable_millis = u64::from(self.duration_seconds) * 1_000 + input_millis;
      rate * billable_millis + extra_images * EXTRA_IMAGE_RATE * 1_000
    })
  }
}

fn cost_estimate(credits: Option<u64>, cents: Option<u64>) -> VideoGenerationCostEstimate {
  VideoGenerationCostEstimate {
    cost_in_credits: credits,
    cost_in_usd_cents: cents,
    is_free: false,
    is_unlimited: false,
    is_rate_limited: false,
    has_watermark: false,
    failures_are_refunded: Some(true),
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn applies_supplier_output_reference_and_extra_image_rates() {
    let output_only = KinoviMinimaxH3Cost { resolution: MinimaxH3Resolution::TwoK, duration_seconds: 10, reference_image_count: 5, reference_video_input_millis: Some(0) };
    assert_eq!(output_only.estimate_supplier().cost_in_usd_cents, Some(109));
    let references = KinoviMinimaxH3Cost { resolution: MinimaxH3Resolution::SevenSixtyEightP, reference_image_count: 7, reference_video_input_millis: Some(10_000), ..output_only };
    assert_eq!(references.estimate_supplier().cost_in_usd_cents, Some(141));
    let unmeasured_video = KinoviMinimaxH3Cost { reference_video_input_millis: None, ..references };
    assert_eq!(unmeasured_video.estimate_supplier().cost_in_usd_cents, None);
  }

  #[test]
  fn marks_up_the_total_supplier_cost_before_rounding() {
    use MinimaxH3Resolution::{SevenSixtyEightP, TwoK};
    for (resolution, duration_seconds, input_millis, reference_image_count, expected_credits) in [
      (SevenSixtyEightP, 5, 0, 0, 39),
      (TwoK, 5, 0, 5, 63),
      (TwoK, 10, 0, 0, 125),
      (TwoK, 10, 3_000, 1, 162),
      (TwoK, 5, 15_000, 5, 250),
      (SevenSixtyEightP, 10, 10_000, 7, 162),
      (TwoK, 5, 2_125, 6, 92),
    ] {
      let cost = KinoviMinimaxH3Cost {
        resolution, duration_seconds, reference_image_count, reference_video_input_millis: Some(input_millis),
      };
      let retail = cost.estimate_retail().unwrap();
      assert_eq!(retail.cost_in_credits, Some(expected_credits));
      assert_eq!(retail.cost_in_usd_cents, Some(expected_credits));
      assert_eq!(cost.estimate_supplier().cost_in_credits, None);
    }
  }

  #[test]
  fn legacy_image_quotes_count_images_beyond_the_free_allowance() {
    let builder = GenerateVideoRequestBuilder::default();
    let retail = |count| estimate_kinovi_minimax_h3_image_retail(&builder, count).unwrap().cost_in_credits;
    assert_eq!(retail(5), Some(63));
    assert_eq!(retail(9), Some(75));
    assert!(estimate_kinovi_minimax_h3_image_retail(&builder, 10).is_err());
  }

  #[test]
  fn missing_reference_duration_cannot_quote_or_charge_output_only() {
    let builder = GenerateVideoRequestBuilder {
      reference_videos: Some(crate::api::video_list_ref::VideoListRef::Urls(vec!["https://example.test/ref.mp4".to_owned()])),
      ..Default::default()
    };
    assert!(estimate_kinovi_minimax_h3_retail(&builder).is_err());
    assert!(estimate_kinovi_minimax_h3_retail(&GenerateVideoRequestBuilder {
      total_reference_video_input_millis: Some(1_999), ..builder.clone()
    }).is_err());
    assert!(estimate_kinovi_minimax_h3_retail(&GenerateVideoRequestBuilder {
      total_reference_video_input_millis: Some(15_001), ..builder
    }).is_err());
  }

}

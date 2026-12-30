use kinovi_web_client::generate::video::generate_minimax_h3::MinimaxH3Tier;

use crate::api::router_resolution::RouterResolution;
use crate::api::router_video_model::RouterVideoModel;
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
  pub tier: MinimaxH3Tier,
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
    let tier = match (builder.model, builder.resolution) {
      (RouterVideoModel::MinimaxH3Max, Some(RouterResolution::FourEightyP)) => MinimaxH3Tier::Max480p,
      // ArtCraft's existing 720p wire value selects native 768p on both H3 models.
      (RouterVideoModel::MinimaxH3Max, None | Some(RouterResolution::SevenTwentyP)) => MinimaxH3Tier::Max768p,
      (RouterVideoModel::MinimaxH3Max, _) => return Err(ArtcraftRouterError::InvalidInput(
        "MiniMax H3 Max supports 480p and 768p".to_owned(),
      )),
      (_, Some(RouterResolution::HalfK | RouterResolution::FourEightyP | RouterResolution::SevenTwentyP)) =>
        MinimaxH3Tier::Standard768p,
      _ => MinimaxH3Tier::Standard2k,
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
      tier,
      duration_seconds: plan_minimax_h3_duration(builder)?,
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
    // https://kinovi.ai/models/minimax-h3-max-reference-to-video
    // Max has different input and output rates and includes only two images.
    let (output_rate, input_rate, included_images, image_rate) = match self.tier {
      MinimaxH3Tier::Standard768p => (RATE_768P, RATE_768P, INCLUDED_IMAGES, EXTRA_IMAGE_RATE),
      MinimaxH3Tier::Standard2k => (RATE_2K, RATE_2K, INCLUDED_IMAGES, EXTRA_IMAGE_RATE),
      MinimaxH3Tier::Max480p => (447, 501, 2, 677),
      MinimaxH3Tier::Max768p => (677, 1_313, 2, 677),
    };
    let extra_images = self.reference_image_count.saturating_sub(included_images) as u64;
    self.reference_video_input_millis.map(|input_millis| {
      (output_rate * u64::from(self.duration_seconds) + extra_images * image_rate) * 1_000
        + input_rate * input_millis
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
    let output_only = KinoviMinimaxH3Cost { tier: MinimaxH3Tier::Standard2k, duration_seconds: 10, reference_image_count: 5, reference_video_input_millis: Some(0) };
    assert_eq!(output_only.estimate_supplier().cost_in_usd_cents, Some(109));
    let references = KinoviMinimaxH3Cost { tier: MinimaxH3Tier::Standard768p, reference_image_count: 7, reference_video_input_millis: Some(10_000), ..output_only };
    assert_eq!(references.estimate_supplier().cost_in_usd_cents, Some(141));
    let unmeasured_video = KinoviMinimaxH3Cost { reference_video_input_millis: None, ..references };
    assert_eq!(unmeasured_video.estimate_supplier().cost_in_usd_cents, None);
  }

  #[test]
  fn marks_up_the_total_supplier_cost_before_rounding() {
    use MinimaxH3Tier::{Standard768p, Standard2k};
    for (tier, duration_seconds, input_millis, reference_image_count, expected_credits) in [
      (Standard768p, 5, 0, 0, 39),
      (Standard2k, 5, 0, 5, 63),
      (Standard2k, 10, 0, 0, 125),
      (Standard2k, 10, 3_000, 1, 162),
      (Standard2k, 5, 15_000, 5, 250),
      (Standard768p, 10, 10_000, 7, 162),
      (Standard2k, 5, 2_125, 6, 92),
    ] {
      let cost = KinoviMinimaxH3Cost {
        tier, duration_seconds, reference_image_count, reference_video_input_millis: Some(input_millis),
      };
      let retail = cost.estimate_retail().unwrap();
      assert_eq!(retail.cost_in_credits, Some(expected_credits));
      assert_eq!(retail.cost_in_usd_cents, Some(expected_credits));
      assert_eq!(cost.estimate_supplier().cost_in_credits, None);
    }
  }

  #[test]
  fn max_prices_input_and_output_separately_then_rounds_once() {
    use MinimaxH3Tier::{Max480p, Max768p};
    for (tier, seconds, millis, images, cents, credits) in [
      (Max480p, 5, 0, 0, 23, 26),
      (Max768p, 5, 0, 2, 34, 39),
      (Max768p, 5, 0, 3, 41, 47),
      (Max480p, 5, 2_125, 3, 40, 46),
      (Max768p, 5, 2_125, 3, 69, 79),
      (Max480p, 15, 15_000, 9, 190, 219),
      (Max768p, 15, 15_000, 9, 346, 398),
    ] {
      let cost = KinoviMinimaxH3Cost {
        tier, duration_seconds: seconds, reference_image_count: images, reference_video_input_millis: Some(millis),
      };
      assert_eq!(cost.estimate_supplier().cost_in_usd_cents, Some(cents));
      assert_eq!(cost.estimate_retail().unwrap().cost_in_credits, Some(credits));
      let unknown = KinoviMinimaxH3Cost { reference_video_input_millis: None, ..cost };
      assert!(unknown.estimate_retail().is_err());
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

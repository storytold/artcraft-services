use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;

use crate::generate::generate_video::providers::kinovi::seedance_2p5::cost::flash_supplier_cost;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::providers::artcraft::seedance_common::seedance_2p5_usd_cents;
use crate::generate::generate_video::providers::artcraft::seedance_2p5::request::ArtcraftSeedance2p5RequestState;

/// Seedance 2.5 pricing depends on the resolution, the output duration, and
/// — when reference videos are attached — the total seconds of reference
/// video input, which are billed on top of the output duration (at a lower
/// per-second rate). The TOTAL input duration clamps to the 4..=30 second
/// billing range. Batch count multiplies the total before rounding.
pub struct ArtcraftSeedance2p5CostState {
  pub is_flash: bool,
  pub resolution: CommonResolution,
  pub duration_seconds: u16,
  pub batch_count: u16,
  pub has_video_references: bool,
  pub maybe_total_input_seconds: Option<u16>,
}

impl ArtcraftSeedance2p5CostState {
  pub fn from_request(request: &ArtcraftSeedance2p5RequestState) -> Self {
    let resolution = request.request.resolution
      .unwrap_or(CommonResolution::SevenTwentyP);
    let duration_seconds = request.request.duration_seconds.unwrap_or(5);

    let has_video_references = request.request.reference_video_media_tokens
      .as_ref()
      .is_some_and(|tokens| !tokens.is_empty());

    Self {
      is_flash: request.request.model == Some(CommonVideoModel::Seedance2p5Flash),
      resolution,
      duration_seconds,
      batch_count: request.request.video_batch_count.unwrap_or(1),
      has_video_references,
      maybe_total_input_seconds: request.total_input_seconds,
    }
  }

  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    // Input-second clamping (the 4..=30 billing range) and the
    // unknown-or-zero-input failsafe happen inside the shared pricing
    // function.
    let maybe_total_input_seconds = self.maybe_total_input_seconds;

    let usd_cents = if self.is_flash {
      let supplier = flash_supplier_cost(
        self.resolution == CommonResolution::FourEightyP,
        self.duration_seconds,
        self.has_video_references,
        maybe_total_input_seconds,
      );
      (supplier.usd_cents_fractional * 1.15).ceil() as u64
    } else {
      seedance_2p5_usd_cents(
        self.resolution,
        self.duration_seconds,
        self.batch_count,
        self.has_video_references,
        maybe_total_input_seconds,
      )
    };

    // ArtCraft credits: 100 credits = $1.00, so credits = cents.
    VideoGenerationCostEstimate {
      cost_in_credits: Some(usd_cents),
      cost_in_usd_cents: Some(usd_cents),
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
      failures_are_refunded: None,
    }
  }
}

#[cfg(test)]
mod tests {
  use crate::api::router_provider::RouterProvider;
  use crate::api::router_resolution::RouterResolution;
  use crate::api::router_video_model::RouterVideoModel;
  use crate::api::video_list_ref::VideoListRef;
  use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
  use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

  use tokens::tokens::media_files::MediaFileToken;

  #[test]
  fn flash_quotes_the_same_native_resolution_and_markup_as_execution() {
    for (resolution, supplier_cents, retail_credits) in [
      (RouterResolution::FourEightyP, 36, 42),
      (RouterResolution::SevenTwentyP, 81, 93),
      (RouterResolution::TenEightyP, 81, 93),
    ] {
      for (provider, expected) in [
        (RouterProvider::Artcraft, retail_credits),
        (RouterProvider::KinoviWeb, supplier_cents),
      ] {
        let estimate = GenerateVideoRequestBuilder {
          provider,
          model: RouterVideoModel::Seedance2p5Flash,
          resolution: Some(resolution),
          duration_seconds: Some(5),
          ..Default::default()
        }.build2().unwrap().estimate_cost().unwrap();
        assert_eq!(estimate.cost_in_usd_cents, Some(expected));
      }
    }
  }

  mod pricing_without_video_references {
    use super::*;

    #[test]
    fn table_480p() {
      // 11.76954733 ¢/s, rounded up.
      assert_eq!(cents(Some(RouterResolution::FourEightyP), 4), 48);
      assert_eq!(cents(Some(RouterResolution::FourEightyP), 5), 59);
      assert_eq!(cents(Some(RouterResolution::FourEightyP), 10), 118);
      assert_eq!(cents(Some(RouterResolution::FourEightyP), 30), 354);
    }

    #[test]
    fn table_720p() {
      // 26.70781893 ¢/s, rounded up.
      assert_eq!(cents(Some(RouterResolution::SevenTwentyP), 4), 107);
      assert_eq!(cents(Some(RouterResolution::SevenTwentyP), 5), 134);
      assert_eq!(cents(Some(RouterResolution::SevenTwentyP), 10), 268);
      assert_eq!(cents(Some(RouterResolution::SevenTwentyP), 30), 802);
    }

    #[test]
    fn table_1080p() {
      // 61.62732357 ¢/s, rounded up.
      assert_eq!(cents(Some(RouterResolution::TenEightyP), 4), 247);
      assert_eq!(cents(Some(RouterResolution::TenEightyP), 5), 309);
      assert_eq!(cents(Some(RouterResolution::TenEightyP), 10), 617);
      assert_eq!(cents(Some(RouterResolution::TenEightyP), 30), 1849);
    }

    #[test]
    fn four_k_downgrades_to_1080p_and_prices_accordingly() {
      assert_eq!(cents(Some(RouterResolution::FourK), 10), cents(Some(RouterResolution::TenEightyP), 10));
    }

    #[test]
    fn none_defaults_to_720p() {
      assert_eq!(cents(None, 10), cents(Some(RouterResolution::SevenTwentyP), 10));
    }
  }

  mod pricing_with_video_references {
    use super::*;

    #[test]
    fn thirty_second_output_with_ten_input_seconds_bills_forty() {
      // 7.24279835 ¢/s × 40 = 289.71 → 290¢.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 30, Some(10)), 290);
      // 15.84362140 ¢/s × 40 = 633.74 → 634¢.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::SevenTwentyP), 30, Some(10)), 634);
      // 38.49728574 ¢/s × 40 = 1539.89 → 1540¢.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::TenEightyP), 30, Some(10)), 1540);
    }

    #[test]
    fn table_1080p_with_ten_input_seconds() {
      // 38.49728574 ¢/s over (output + 10) billed seconds, rounded up.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::TenEightyP), 5, Some(10)), 578);
      assert_eq!(cents_with_video_refs(Some(RouterResolution::TenEightyP), 10, Some(10)), 770);
      assert_eq!(cents_with_video_refs(Some(RouterResolution::TenEightyP), 30, Some(10)), 1540);
    }

    #[test]
    fn fourteen_input_seconds_bill_forty_four() {
      // 7.24279835 ¢/s × 44 = 318.68 → 319¢.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 30, Some(14)), 319);
    }

    #[test]
    fn missing_or_zero_input_seconds_bill_the_thirty_second_maximum() {
      // FAILSAFE: an unmeasured (or zero) input bills the 30-second MAXIMUM,
      // matching the provider client's fallback:
      // 7.24279835 ¢/s × (10+30) = 289.71 → 290¢.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 10, None), 290);
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 10, Some(0)), 290);
    }

    #[test]
    fn input_totals_under_four_seconds_clamp_to_four() {
      // 1s, 3s, and 4s totals price identically; 5s bills more.
      let at_minimum = cents_with_video_refs(Some(RouterResolution::FourEightyP), 10, Some(4));
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 10, Some(1)), at_minimum);
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 10, Some(3)), at_minimum);
      assert!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 10, Some(5)) > at_minimum);
    }

    #[test]
    fn input_seconds_clamp_to_max_billed_input_seconds() {
      // 200 input seconds clamp to 30: 7.24279835 ¢/s × (30+30) = 434.57 → 435¢.
      assert_eq!(cents_with_video_refs(Some(RouterResolution::FourEightyP), 30, Some(200)), 435);
      assert_eq!(
        cents_with_video_refs(Some(RouterResolution::FourEightyP), 30, Some(200)),
        cents_with_video_refs(Some(RouterResolution::FourEightyP), 30, Some(30)),
      );
    }
  }

  mod credits_tests {
    use super::*;

    #[test]
    fn credits_equal_usd_cents() {
      for dur in [4u16, 10, 30] {
        let estimate = estimate_with(|b| {
          b.resolution = Some(RouterResolution::FourEightyP);
          b.duration_seconds = Some(dur);
        });
        assert_eq!(estimate.cost_in_credits, estimate.cost_in_usd_cents);
      }
    }
  }

  // ── Helpers ──

  fn estimate_with(f: impl FnOnce(&mut GenerateVideoRequestBuilder)) -> VideoGenerationCostEstimate {
    let mut builder = GenerateVideoRequestBuilder {
      model: RouterVideoModel::Seedance2p5,
      provider: RouterProvider::Artcraft,
      duration_seconds: Some(5),
      video_batch_count: Some(1),
      ..Default::default()
    };
    f(&mut builder);
    builder.build2()
      .expect("build should succeed")
      .estimate_cost()
      .expect("estimate should succeed")
  }

  fn cents(resolution: Option<RouterResolution>, duration_seconds: u16) -> u64 {
    estimate_with(|b| {
      b.resolution = resolution;
      b.duration_seconds = Some(duration_seconds);
    }).cost_in_usd_cents.unwrap()
  }

  fn cents_with_video_refs(
    resolution: Option<RouterResolution>,
    duration_seconds: u16,
    total_input_seconds: Option<u16>,
  ) -> u64 {
    estimate_with(|b| {
      b.resolution = resolution;
      b.duration_seconds = Some(duration_seconds);
      b.reference_videos = Some(VideoListRef::MediaFileTokens(vec![
        MediaFileToken::new("mf_ref".to_string()),
      ]));
      b.total_reference_video_input_seconds = total_input_seconds;
    }).cost_in_usd_cents.unwrap()
  }
}

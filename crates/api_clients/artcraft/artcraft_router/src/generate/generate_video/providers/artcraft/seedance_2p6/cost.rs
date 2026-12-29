use enums::common::generation::common_resolution::CommonResolution;
use kinovi_web_client::generate::video::generate_seedance_2p6::Seedance2p6Variant;

use crate::generate::generate_video::{
  providers::seedance_2p6::Seedance2p6Settings,
  video_generation_cost_estimate::VideoGenerationCostEstimate,
};

const RETAIL_MARKUP_PERCENT: u64 = 115;

// Kinovi Studio's published rates in $0.0001 units. When a video reference
// is present, the reference rate applies to the combined input and output.
fn supplier_cost_units(settings: &Seedance2p6Settings) -> u64 {
  let (output_rate, reference_rate) = match (settings.variant, settings.resolution) {
    (Seedance2p6Variant::Flash, CommonResolution::TenEightyP) => (4_372, 2_686),
    (Seedance2p6Variant::Flash, _) => (1_753, 1_077),
    (Seedance2p6Variant::Standard, CommonResolution::FourK) => (10_663, 6_611),
    (Seedance2p6Variant::Standard, CommonResolution::TenEightyP) => (6_611, 3_945),
    (Seedance2p6Variant::Standard, _) => (2_678, 1_611),
  };
  let seconds = u64::from(settings.duration);
  match settings.reference_video_millis {
    Some(millis) => (seconds + (millis + 500) / 1_000) * reference_rate,
    None => seconds * output_rate,
  }
}

pub(super) fn estimate_seedance_2p6_cost(settings: &Seedance2p6Settings) -> VideoGenerationCostEstimate {
  let credits = (supplier_cost_units(settings) * RETAIL_MARKUP_PERCENT).div_ceil(10_000);
  VideoGenerationCostEstimate {
    cost_in_credits: Some(credits),
    cost_in_usd_cents: Some(credits),
    is_free: false,
    is_unlimited: false,
    is_rate_limited: false,
    has_watermark: false,
    failures_are_refunded: Some(true),
  }
}

pub(in crate::generate::generate_video::providers) fn estimate_seedance_2p6_supplier_cost(settings: &Seedance2p6Settings) -> VideoGenerationCostEstimate {
  VideoGenerationCostEstimate {
    cost_in_credits: None,
    cost_in_usd_cents: Some(supplier_cost_units(settings).div_ceil(100)),
    ..estimate_seedance_2p6_cost(settings)
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::{
    router_resolution::RouterResolution, router_video_model::RouterVideoModel, video_list_ref::VideoListRef,
  };
  use crate::generate::generate_video::{
    generate_video_request_builder::GenerateVideoRequestBuilder,
    providers::seedance_2p6::set_measured_seedance_2p6_video_durations,
  };

  #[test]
  fn bills_published_rates_for_each_resolution() {
    for (model, resolution, standalone, with_video) in [
      (RouterVideoModel::Seedance2p6, RouterResolution::SevenTwentyP, 154, 278),
      (RouterVideoModel::Seedance2p6, RouterResolution::TenEightyP, 381, 681),
      (RouterVideoModel::Seedance2p6, RouterResolution::FourK, 614, 1_141),
      (RouterVideoModel::Seedance2p6Flash, RouterResolution::SevenTwentyP, 101, 186),
      (RouterVideoModel::Seedance2p6Flash, RouterResolution::TenEightyP, 252, 464),
    ] {
      let builder = GenerateVideoRequestBuilder { model, resolution: Some(resolution), ..Default::default() };
      let settings = Seedance2p6Settings::from_builder(&builder).unwrap();
      assert_eq!(estimate_seedance_2p6_cost(&settings).cost_in_credits, Some(standalone));

      let builder = GenerateVideoRequestBuilder {
        reference_videos: Some(VideoListRef::Urls(vec!["clip.mp4".to_owned()])),
        total_reference_video_input_millis: Some(10_000),
        ..builder
      };
      let settings = Seedance2p6Settings::from_builder(&builder).unwrap();
      assert_eq!(estimate_seedance_2p6_cost(&settings).cost_in_credits, Some(with_video));
    }
  }

  #[test]
  fn measured_durations_replace_quote_hints_and_round_the_sum_once() {
    let mut builder = GenerateVideoRequestBuilder {
      reference_videos: Some(VideoListRef::Urls(vec!["clip.mp4".to_owned(), "other.mp4".to_owned()])),
      total_reference_video_input_millis: Some(1_000),
      ..Default::default()
    };
    for (durations, credits) in [
      ([Some(2_250), Some(2_249)], 167),
      ([Some(2_250), Some(2_250)], 186),
    ] {
      set_measured_seedance_2p6_video_durations(&mut builder, &durations).unwrap();
      let settings = Seedance2p6Settings::from_builder(&builder).unwrap();
      assert_eq!(estimate_seedance_2p6_cost(&settings).cost_in_credits, Some(credits));
    }
    for durations in [
      [Some(2_000), None],
      [Some(2_000), Some(1_999)],
      [Some(15_101), Some(15_100)],
    ] {
      assert!(set_measured_seedance_2p6_video_durations(&mut builder, &durations).is_err());
    }
  }
}

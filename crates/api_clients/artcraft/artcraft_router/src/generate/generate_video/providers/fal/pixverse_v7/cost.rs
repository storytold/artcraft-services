use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

use super::build::PixVerseSettings;

// USD per second in hundred-thousandths. Keep fractional cents until after the
// 15% markup. See https://fal.ai/models/pixverse/v7/reference-to-video/api
pub(super) fn estimate(settings: &PixVerseSettings, retail: bool) -> VideoGenerationCostEstimate {
  // fal rounds the combined reference duration once, not each clip.
  let seconds = u64::from(settings.duration) + settings.video_millis.div_ceil(1_000);
  let units = seconds * settings.resolution.rate;
  let cents = (units * if retail { 115 } else { 100 }).div_ceil(100_000);
  VideoGenerationCostEstimate {
    cost_in_credits: retail.then_some(cents),
    cost_in_usd_cents: Some(cents),
    is_free: false,
    is_unlimited: false,
    is_rate_limited: false,
    has_watermark: false,
    failures_are_refunded: Some(true),
  }
}

#[cfg(test)]
mod tests {
  use crate::api::router_provider::RouterProvider;
  use crate::api::router_resolution::RouterResolution;
  use crate::api::router_video_model::RouterVideoModel;
  use crate::api::video_list_ref::VideoListRef;
  use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
  use tokens::tokens::media_files::MediaFileToken;

  #[test]
  fn rounds_only_after_markup_at_all_resolutions() {
    for (resolution, supplier_cents, five, sixty) in [
      (RouterResolution::FourEightyP, 18, 21, 246),
      (RouterResolution::SevenTwentyP, 36, 41, 491),
      (RouterResolution::TenEightyP, 72, 82, 981),
      (RouterResolution::TwoK, 134, 154, 1839),
    ] {
      let mut builder = quote();
      builder.resolution = Some(resolution);
      assert_eq!(credits(&builder), five);
      builder.generate_audio = Some(true);
      assert_eq!(credits(&builder), five);
      builder.duration_seconds = Some(60);
      assert_eq!(credits(&builder), sixty);
      builder.provider = RouterProvider::Fal;
      builder.prompt = Some("Garden".into());
      builder.duration_seconds = Some(5);
      let supplier = builder.build2().unwrap().estimate_cost().unwrap();
      assert_eq!(supplier.cost_in_usd_cents, Some(supplier_cents));
      assert_eq!(supplier.cost_in_credits, None);
    }
  }

  #[test]
  fn combines_clips_then_rounds_up_to_billable_seconds_once() {
    let mut builder = quote();
    builder.total_reference_video_input_millis = Some(6_700);
    assert_eq!(credits(&builder), 41);
    builder.reference_videos = Some(VideoListRef::MediaFileTokens(vec![MediaFileToken::generate(), MediaFileToken::generate()]));
    assert_eq!(credits(&builder), 99); // ceil((5 + 7) * 0.07104 * 115)
    builder.total_reference_video_input_millis = Some(7_000);
    assert_eq!(credits(&builder), 99);
    builder.total_reference_video_input_millis = Some(7_001);
    assert_eq!(credits(&builder), 107);
    for invalid in [None, Some(5_999), Some(30_001), Some(u64::MAX)] {
      builder.total_reference_video_input_millis = invalid;
      assert!(builder.clone().build2().is_err());
    }
  }

  fn quote() -> GenerateVideoRequestBuilder {
    GenerateVideoRequestBuilder {
      model: RouterVideoModel::PixVerseV7,
      provider: RouterProvider::Artcraft,
      ..Default::default()
    }
  }

  fn credits(builder: &GenerateVideoRequestBuilder) -> u64 {
    builder.clone().build2().unwrap().estimate_cost().unwrap().cost_in_credits.unwrap()
  }
}

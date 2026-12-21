use kinovi_web_client::generate::video::generate_kling_4p5::Kling4p5Resolution;

use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

// Kinovi's published standard Kling 4.5 rates, in hundredths of a US cent.
// https://kinovi.ai/kling-4-5-api
const COST_480P: u64 = 512;
const COST_1080P: u64 = 1918;
const RETAIL_MARKUP_PERCENT: u64 = 115;

pub(in crate::generate::generate_video::providers) fn estimate_kling_4p5_cost(resolution: Kling4p5Resolution, duration: u16, retail: bool) -> VideoGenerationCostEstimate {
  let rate = match resolution {
    Kling4p5Resolution::FourEightyP => COST_480P,
    Kling4p5Resolution::TenEightyP => COST_1080P,
  };
  let cost = rate * u64::from(duration);
  let cents = if retail { (cost * RETAIL_MARKUP_PERCENT).div_ceil(10_000) } else { cost.div_ceil(100) };

  VideoGenerationCostEstimate { cost_in_credits: retail.then_some(cents), cost_in_usd_cents: Some(cents), is_free: false, is_unlimited: false, is_rate_limited: false, has_watermark: false, failures_are_refunded: Some(true) }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn marks_up_the_full_supplier_cost_before_rounding_to_credits() {
    use Kling4p5Resolution::*;
    for (resolution, seconds, supplier, retail) in [(FourEightyP, 4, 21, 24), (FourEightyP, 10, 52, 59), (FourEightyP, 45, 231, 265), (TenEightyP, 4, 77, 89), (TenEightyP, 10, 192, 221), (TenEightyP, 45, 864, 993)] {
      let quote = estimate_kling_4p5_cost(resolution, seconds, true);
      assert_eq!(quote.cost_in_credits, Some(retail));
      assert_eq!(quote.cost_in_usd_cents, Some(retail));
      let provider = estimate_kling_4p5_cost(resolution, seconds, false);
      assert_eq!(provider.cost_in_credits, None);
      assert_eq!(provider.cost_in_usd_cents, Some(supplier));
    }
  }
}

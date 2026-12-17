use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

const FAL_CENTS_PER_SECOND: u64 = 8;
const RETAIL_PERCENT: u64 = 115;

/// Sum billable input and output times before rounding to whole credits.
pub(super) fn estimate(output_seconds: u16, input_millis: u64, retail: bool) -> VideoGenerationCostEstimate {
  let billable_millis = u64::from(output_seconds) * 1_000 + input_millis;
  let supplier = billable_millis * FAL_CENTS_PER_SECOND;
  let cents = if retail { (supplier * RETAIL_PERCENT).div_ceil(100_000) } else { supplier.div_ceil(1_000) };
  VideoGenerationCostEstimate { cost_in_credits: retail.then_some(cents), cost_in_usd_cents: Some(cents), is_free: false, is_unlimited: false, is_rate_limited: false, has_watermark: false, failures_are_refunded: Some(true) }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn quotes_generation_and_charges_for_video_input_at_the_same_rate() {
    assert_eq!(estimate(5, 0, false).cost_in_usd_cents, Some(40));
    assert_eq!(estimate(5, 0, true).cost_in_credits, Some(46));
    assert_eq!(estimate(5, 5_000, false).cost_in_usd_cents, Some(80));
    assert_eq!(estimate(5, 5_001, true).cost_in_credits, Some(93));
  }
}

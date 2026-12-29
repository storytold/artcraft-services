use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

const SUPPLIER_CENTS_PER_SECOND: u64 = 8;
const RETAIL_MARKUP_PERCENT: u64 = 115;

fn magi_2_supplier_cost_cents(duration_seconds: u16) -> u64 {
  SUPPLIER_CENTS_PER_SECOND * u64::from(duration_seconds)
}

pub(super) fn estimate_magi_2_cost(duration_seconds: u16) -> VideoGenerationCostEstimate {
  let credits = (magi_2_supplier_cost_cents(duration_seconds) * RETAIL_MARKUP_PERCENT).div_ceil(100);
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

pub(in crate::generate::generate_video::providers) fn estimate_magi_2_supplier_cost(duration_seconds: u16) -> VideoGenerationCostEstimate {
  VideoGenerationCostEstimate {
    cost_in_credits: None,
    cost_in_usd_cents: Some(magi_2_supplier_cost_cents(duration_seconds)),
    ..estimate_magi_2_cost(duration_seconds)
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn bills_only_output_seconds_and_rounds_the_total_once() {
    for (seconds, supplier, retail) in [(4, 32, 37), (5, 40, 46), (30, 240, 276)] {
      assert_eq!(magi_2_supplier_cost_cents(seconds), supplier);
      assert_eq!(estimate_magi_2_cost(seconds).cost_in_credits, Some(retail));
    }
  }
}

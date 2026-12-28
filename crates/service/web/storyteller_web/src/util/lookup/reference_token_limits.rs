use crate::http_server::common_responses::common_web_error::CommonWebError;

/// Ceilings on how many reference media tokens one request may carry, enforced before any
/// reference is resolved, downloaded or probed. HappyWan supports up to 50 images,
/// 10 videos and 10 audio files. Providers enforce their own limits within these ceilings.
pub const MAX_REFERENCE_IMAGE_TOKENS: usize = 50;
pub const MAX_REFERENCE_VIDEO_TOKENS: usize = 16;
pub const MAX_REFERENCE_AUDIO_TOKENS: usize = 16;

pub fn check_reference_token_counts(
  image_count: usize,
  video_count: usize,
  audio_count: usize,
) -> Result<(), CommonWebError> {
  for (label, count, max) in [
    ("image", image_count, MAX_REFERENCE_IMAGE_TOKENS),
    ("video", video_count, MAX_REFERENCE_VIDEO_TOKENS),
    ("audio", audio_count, MAX_REFERENCE_AUDIO_TOKENS),
  ] {
    if count > max {
      return Err(CommonWebError::BadInputWithSimpleMessage(format!(
        "too many reference {label} files: at most {max} are accepted (got {count})",
      )));
    }
  }
  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_at_the_ceiling_are_accepted() {
    assert!(check_reference_token_counts(50, 10, 10).is_ok());
    assert!(check_reference_token_counts(MAX_REFERENCE_IMAGE_TOKENS, MAX_REFERENCE_VIDEO_TOKENS, MAX_REFERENCE_AUDIO_TOKENS).is_ok());
  }

  #[test]
  fn counts_past_the_ceiling_are_rejected() {
    assert!(check_reference_token_counts(MAX_REFERENCE_IMAGE_TOKENS + 1, 0, 0).is_err());
    assert!(check_reference_token_counts(0, MAX_REFERENCE_VIDEO_TOKENS + 1, 0).is_err());
    assert!(check_reference_token_counts(0, 0, MAX_REFERENCE_AUDIO_TOKENS + 1).is_err());
  }
}

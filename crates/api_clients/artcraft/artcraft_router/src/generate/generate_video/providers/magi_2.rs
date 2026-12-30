use enums::common::generation::common_aspect_ratio::CommonAspectRatio;

use crate::api::{
  character_list_ref::CharacterListRef,
  router_aspect_ratio::RouterAspectRatio, router_resolution::RouterResolution,
  router_video_output_format::RouterVideoOutputFormat,
};
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;

pub const MIN_DURATION_SECONDS: u16 = 4;
pub const MAX_DURATION_SECONDS: u16 = 30;
pub const DEFAULT_DURATION_SECONDS: u16 = 5;
pub const MAX_PROMPT_CHARS: u16 = 15_000;
pub const MAX_REFERENCE_IMAGES: u16 = 10;
pub const MAX_REFERENCE_VIDEOS: u16 = 5;
pub const MAX_REFERENCE_AUDIO: u16 = 5;
pub const MAX_REFERENCE_DURATION_SECONDS: u16 = 30;

#[derive(Clone, Debug)]
pub(crate) struct Magi2Settings {
  pub(crate) duration: u16,
  pub(crate) generate_audio: bool,
  pub(crate) aspect_ratio: CommonAspectRatio,
}

/// Validate the request shape before resolving or downloading any media.
pub fn validate_magi_2_generation(builder: &GenerateVideoRequestBuilder) -> Result<(), ArtcraftRouterError> {
  Magi2Settings::from_builder(builder)?;
  if builder.prompt.as_deref().unwrap_or_default().trim().is_empty() {
    return Err(invalid("MAGI-2 requires a prompt"));
  }
  Ok(())
}

/// Call separately for video and audio. Each has its own 30-second budget.
pub fn validate_magi_2_reference_durations(durations_millis: &[Option<u64>]) -> Result<(), ArtcraftRouterError> {
  let mut remaining = u64::from(MAX_REFERENCE_DURATION_SECONDS) * 1_000;
  for duration in durations_millis {
    let millis = duration.filter(|millis| *millis >= 2_000)
      .ok_or_else(|| invalid("Each MAGI-2 reference clip must have a measurable duration of at least 2 seconds"))?;
    remaining = remaining.checked_sub(millis)
      .ok_or_else(|| invalid("MAGI-2 supports up to 30 seconds of video and 30 seconds of audio references"))?;
  }
  Ok(())
}

impl Magi2Settings {
  pub(crate) fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    let has_keyframes = builder.start_frame.is_some();
    if builder.end_frame.is_some() && !has_keyframes {
      return Err(invalid("An ending frame requires a starting frame"));
    }
    if !matches!(builder.video_batch_count, None | Some(1)) {
      return Err(invalid("MAGI-2 supports one video per request"));
    }
    if !matches!(builder.resolution, None | Some(RouterResolution::TenEightyP)) {
      return Err(invalid("MAGI-2 supports 1080p output"));
    }
    if matches!(builder.maybe_output_format, Some(RouterVideoOutputFormat::Mov)) {
      return Err(invalid("MAGI-2 supports MP4 output"));
    }
    if matches!(&builder.reference_character_tokens, Some(CharacterListRef::CharacterTokens(tokens)) if !tokens.is_empty()) {
      return Err(invalid("Use image, video, or audio references for MAGI-2"));
    }

    let (images, videos, audio) = builder.reference_counts();
    if images > usize::from(MAX_REFERENCE_IMAGES)
      || videos > usize::from(MAX_REFERENCE_VIDEOS)
      || audio > usize::from(MAX_REFERENCE_AUDIO)
    {
      return Err(invalid("MAGI-2 supports up to 10 images, 5 videos, and 5 audio clips"));
    }
    if has_keyframes && (images + videos + audio > 0) {
      return Err(invalid("Choose Start/End or Omni Reference for MAGI-2"));
    }

    let duration = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
    if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration) {
      return Err(invalid("MAGI-2 duration must be 4 to 30 seconds"));
    }
    if builder.prompt.as_ref().is_some_and(|prompt| prompt.trim().encode_utf16().count() > usize::from(MAX_PROMPT_CHARS)) {
      return Err(invalid("MAGI-2 prompts must be 15,000 characters or fewer"));
    }
    let aspect_ratio = match builder.aspect_ratio {
      None | Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) => CommonAspectRatio::WideSixteenByNine,
      Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) => CommonAspectRatio::TallNineBySixteen,
      Some(RouterAspectRatio::Square) => CommonAspectRatio::Square,
      Some(RouterAspectRatio::WideFourByThree) => CommonAspectRatio::WideFourByThree,
      Some(RouterAspectRatio::TallThreeByFour) => CommonAspectRatio::TallThreeByFour,
      Some(RouterAspectRatio::WideTwentyOneByNine) if builder.end_frame.is_none() => CommonAspectRatio::WideTwentyOneByNine,
      _ => return Err(invalid("Unsupported aspect ratio for this MAGI-2 mode")),
    };
    Ok(Self {
      duration,
      generate_audio: builder.generate_audio.unwrap_or(true),
      aspect_ratio,
    })
  }

  pub(crate) fn provider_aspect_ratio(&self) -> &'static str {
    match self.aspect_ratio {
      CommonAspectRatio::Square => "1:1",
      CommonAspectRatio::TallNineBySixteen => "9:16",
      CommonAspectRatio::WideFourByThree => "4:3",
      CommonAspectRatio::TallThreeByFour => "3:4",
      CommonAspectRatio::WideTwentyOneByNine => "21:9",
      _ => "16:9",
    }
  }
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn accepts_exact_clip_boundaries_and_rejects_unknown_or_excess_duration() {
    for valid in [vec![], vec![Some(30_000)], vec![Some(2_000), Some(28_000)]] {
      assert!(validate_magi_2_reference_durations(&valid).is_ok());
    }
    for invalid in [vec![None], vec![Some(1_999)], vec![Some(30_001)], vec![Some(2_000), Some(28_001)]] {
      assert!(validate_magi_2_reference_durations(&invalid).is_err());
    }
  }

  #[test]
  fn matches_the_kinovi_web_utf16_limit_and_allows_promptless_quotes() {
    let mut builder = GenerateVideoRequestBuilder::default();
    assert!(Magi2Settings::from_builder(&builder).is_ok());
    assert!(validate_magi_2_generation(&builder).is_err());
    builder.prompt = Some("🎬".repeat(7_500));
    assert!(validate_magi_2_generation(&builder).is_ok());
    builder.prompt.as_mut().unwrap().push('a');
    assert!(Magi2Settings::from_builder(&builder).is_err());
    assert!(validate_magi_2_generation(&builder).is_err());
  }
}

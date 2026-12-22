use enums::common::generation::{common_aspect_ratio::CommonAspectRatio, common_resolution::CommonResolution};
use kinovi_web_client::generate::video::generate_kling_4p5::Kling4p5Resolution;

use crate::{
  api::{character_list_ref::CharacterListRef, router_aspect_ratio::RouterAspectRatio, router_resolution::RouterResolution},
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder,
};

pub const MIN_DURATION_SECONDS: u16 = 4;
pub const MAX_DURATION_SECONDS: u16 = 45;
pub const DEFAULT_DURATION_SECONDS: u16 = 10;
pub const MAX_PROMPT_CHARS: u16 = 52_000;
pub const MAX_REFERENCE_IMAGES: u16 = 6;

const MAX_NON_ASCII_PROMPT_CHARS: u16 = 22_000;

#[derive(Clone, Copy, Debug)]
pub(super) struct Kling4p5Settings {
  pub duration: u16,
  pub resolution: Kling4p5Resolution,
  pub aspect_ratio: (CommonAspectRatio, &'static str),
}

impl Kling4p5Settings {
  pub fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    let duration = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
    if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration) {
      return Err(invalid("Kling 4.5 duration must be 4–45 seconds"));
    }

    let resolution = match builder.resolution {
      Some(RouterResolution::FourEightyP) => Kling4p5Resolution::FourEightyP,
      Some(RouterResolution::TenEightyP) | None => Kling4p5Resolution::TenEightyP,
      _ => return Err(invalid("Kling 4.5 supports 480p and 1080p")),
    };
    if builder.video_batch_count.unwrap_or(1) != 1 {
      return Err(invalid("Kling 4.5 generates one video per job"));
    }

    let (images, videos, audio) = builder.reference_counts();
    let has_characters = match &builder.reference_character_tokens {
      Some(CharacterListRef::CharacterTokens(tokens)) => !tokens.is_empty(),
      None => false,
    };
    if videos > 0 || audio > 0 || has_characters {
      return Err(invalid("Kling 4.5 Omni Reference supports image references only"));
    }
    if images > usize::from(MAX_REFERENCE_IMAGES) {
      return Err(invalid("Kling 4.5 supports up to 6 reference images"));
    }
    if builder.end_frame.is_some() && builder.start_frame.is_none() {
      return Err(invalid("Kling 4.5 requires a first frame when a last frame is provided"));
    }
    if builder.start_frame.is_some() && images > 0 {
      return Err(invalid("Kling 4.5 accepts either keyframes or reference images"));
    }

    if let Some(prompt) = &builder.prompt {
      validate_prompt(prompt.trim())?;
    }
    let aspect_ratio = if builder.start_frame.is_some() {
      // Both keyframe requests inherit the first frame's aspect ratio.
      plan_aspect_ratio(None, false)?
    } else {
      plan_aspect_ratio(builder.aspect_ratio, images > 0)?
    };

    Ok(Self { duration, resolution, aspect_ratio })
  }

  pub fn common_resolution(self) -> CommonResolution {
    match self.resolution {
      Kling4p5Resolution::FourEightyP => CommonResolution::FourEightyP,
      Kling4p5Resolution::TenEightyP => CommonResolution::TenEightyP,
    }
  }
}

fn plan_aspect_ratio(ratio: Option<RouterAspectRatio>, has_reference_images: bool) -> Result<(CommonAspectRatio, &'static str), ArtcraftRouterError> {
  use CommonAspectRatio as Common;
  use RouterAspectRatio as Router;

  let ratio = match ratio {
    None | Some(Router::WideSixteenByNine) => (Common::WideSixteenByNine, "16:9"),
    Some(Router::TallNineBySixteen) => (Common::TallNineBySixteen, "9:16"),
    Some(Router::Square) => (Common::Square, "1:1"),
    Some(Router::WideFourByThree) => (Common::WideFourByThree, "4:3"),
    Some(Router::TallThreeByFour) => (Common::TallThreeByFour, "3:4"),
    Some(Router::WideTwentyOneByNine) => (Common::WideTwentyOneByNine, "21:9"),
    Some(Router::Auto) if !has_reference_images => (Common::Auto, "adaptive"),
    _ => return Err(invalid("Unsupported aspect ratio for this Kling 4.5 mode")),
  };
  Ok(ratio)
}

fn validate_prompt(prompt: &str) -> Result<(), ArtcraftRouterError> {
  let mut remaining = u64::from(MAX_PROMPT_CHARS) * u64::from(MAX_NON_ASCII_PROMPT_CHARS);
  for character in prompt.chars() {
    let weight = if character.is_ascii() { MAX_NON_ASCII_PROMPT_CHARS } else { MAX_PROMPT_CHARS };
    remaining = remaining.checked_sub(u64::from(weight)).ok_or_else(|| invalid("Kling 4.5 prompts support 52,000 ASCII characters or 22,000 non-ASCII characters with a shared limit"))?;
  }
  Ok(())
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn counts_ascii_and_non_ascii_in_one_prompt_budget() {
    assert!(validate_prompt(&"a".repeat(52_000)).is_ok());
    assert!(validate_prompt(&"a".repeat(52_001)).is_err());
    assert!(validate_prompt(&"🎬".repeat(22_000)).is_ok());
    assert!(validate_prompt(&"🎬".repeat(22_001)).is_err());

    let half_each = format!("{}{}", "a".repeat(26_000), "界".repeat(11_000));
    assert!(validate_prompt(&half_each).is_ok());
    assert!(validate_prompt(&(half_each + "a")).is_err());
  }
}

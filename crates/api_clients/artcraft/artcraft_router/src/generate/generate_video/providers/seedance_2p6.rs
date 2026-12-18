use enums::common::generation::{
  common_aspect_ratio::CommonAspectRatio, common_bitrate::CommonBitrate,
  common_resolution::CommonResolution, common_video_output_format::CommonVideoOutputFormat,
};

use kinovi_web_client::generate::video::generate_seedance_2p6::Seedance2p6Variant;

use crate::api::{
  character_list_ref::CharacterListRef,
  router_aspect_ratio::RouterAspectRatio, router_bitrate::RouterBitrate, router_resolution::RouterResolution,
  router_video_model::RouterVideoModel, router_video_output_format::RouterVideoOutputFormat,
};
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;

pub const MIN_DURATION_SECONDS: u16 = 4;
pub const MAX_DURATION_SECONDS: u16 = 30;
pub const DEFAULT_DURATION_SECONDS: u16 = 5;
pub const MAX_PROMPT_CHARS: u16 = 30_000;
pub const MAX_REFERENCE_IMAGES: u16 = 30;
pub const MAX_REFERENCE_VIDEOS: u16 = 10;
pub const MAX_REFERENCE_AUDIO: u16 = 10;
pub const FLASH_MAX_REFERENCE_IMAGES: u16 = 10;
pub const FLASH_MAX_REFERENCE_VIDEOS: u16 = 5;
pub const FLASH_MAX_REFERENCE_AUDIO: u16 = 5;
pub const MAX_REFERENCE_DURATION_SECONDS: u16 = 30;
const MIN_REFERENCE_CLIP_MILLIS: u64 = 2_000;
// Studio allows 200ms of container timing tolerance for audio and video.
const MAX_REFERENCE_DURATION_MILLIS: u64 = 30_200;
const UNMEASURED_REFERENCE_VIDEO_MILLIS: u64 = 15_000;

#[derive(Clone, Debug)]
pub(crate) struct Seedance2p6Settings {
  pub(crate) variant: Seedance2p6Variant,
  pub(crate) duration: u16,
  pub(crate) generate_audio: bool,
  pub(crate) aspect_ratio: CommonAspectRatio,
  pub(crate) resolution: CommonResolution,
  pub(crate) bitrate: CommonBitrate,
  pub(crate) output_format: CommonVideoOutputFormat,
  pub(crate) has_references: bool,
  pub(crate) reference_video_millis: Option<u64>,
}

impl Seedance2p6Settings {
  pub(crate) fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    let has_keyframes = builder.start_frame.is_some();
    if builder.end_frame.is_some() && !has_keyframes {
      return Err(invalid("An ending frame requires a starting frame"));
    }
    if !matches!(builder.video_batch_count, None | Some(1)) {
      return Err(invalid("Seedance 2.6 supports one video per request"));
    }
    let variant = match builder.model {
      RouterVideoModel::Seedance2p6Flash => Seedance2p6Variant::Flash,
      _ => Seedance2p6Variant::Standard,
    };
    let resolution = match (builder.resolution, variant) {
      (None | Some(RouterResolution::SevenTwentyP), _) => CommonResolution::SevenTwentyP,
      (Some(RouterResolution::TenEightyP), _) => CommonResolution::TenEightyP,
      (Some(RouterResolution::FourK), Seedance2p6Variant::Standard) => CommonResolution::FourK,
      (_, Seedance2p6Variant::Flash) => return Err(invalid("Seedance 2.6 Flash supports 720p and 1080p output")),
      _ => return Err(invalid("Seedance 2.6 supports 720p, 1080p, and 4K output")),
    };
    if matches!(&builder.reference_character_tokens, Some(CharacterListRef::CharacterTokens(tokens)) if !tokens.is_empty()) {
      return Err(invalid("Use image, video, or audio references for Seedance 2.6"));
    }

    let (images, videos, audio) = builder.reference_counts();
    let (max_images, max_videos, max_audio) = match variant {
      Seedance2p6Variant::Flash => (FLASH_MAX_REFERENCE_IMAGES, FLASH_MAX_REFERENCE_VIDEOS, FLASH_MAX_REFERENCE_AUDIO),
      Seedance2p6Variant::Standard => (MAX_REFERENCE_IMAGES, MAX_REFERENCE_VIDEOS, MAX_REFERENCE_AUDIO),
    };
    if images > usize::from(max_images) || videos > usize::from(max_videos) || audio > usize::from(max_audio) {
      return Err(invalid(&format!(
        "Use up to {max_images} images, {max_videos} videos, and {max_audio} audio clips",
      )));
    }
    let has_references = images > 0 || videos > 0 || audio > 0;
    if has_keyframes && has_references {
      return Err(invalid("Choose Start/End or Omni Reference for Seedance 2.6"));
    }

    let duration = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
    if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration) {
      return Err(invalid("Seedance 2.6 duration must be 4 to 30 seconds"));
    }
    if builder.prompt.as_ref().is_some_and(|prompt| prompt.encode_utf16().count() > usize::from(MAX_PROMPT_CHARS)) {
      return Err(invalid("Seedance 2.6 prompts must be 30,000 characters or fewer"));
    }
    let aspect_ratio = match (has_keyframes, builder.aspect_ratio) {
      (true, None | Some(RouterAspectRatio::Auto)) => CommonAspectRatio::Auto,
      (true, _) => return Err(invalid("Seedance 2.6 keyframe video uses the aspect ratio of the first frame")),
      (false, None | Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine)) => CommonAspectRatio::WideSixteenByNine,
      (false, Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen)) => CommonAspectRatio::TallNineBySixteen,
      (false, Some(RouterAspectRatio::Square)) => CommonAspectRatio::Square,
      (false, Some(RouterAspectRatio::WideFourByThree)) => CommonAspectRatio::WideFourByThree,
      (false, Some(RouterAspectRatio::TallThreeByFour)) => CommonAspectRatio::TallThreeByFour,
      (false, Some(RouterAspectRatio::WideTwentyOneByNine)) => CommonAspectRatio::WideTwentyOneByNine,
      _ => return Err(invalid("Unsupported aspect ratio for this Seedance 2.6 mode")),
    };
    let reference_video_millis = if videos > 0 {
      let millis = builder.total_reference_video_input_millis
        .or_else(|| builder.total_reference_video_input_seconds.map(|seconds| u64::from(seconds) * 1_000))
        .unwrap_or(UNMEASURED_REFERENCE_VIDEO_MILLIS);
      validate_reference_duration(millis, "video")?;
      Some(millis)
    } else {
      None
    };

    Ok(Self {
      variant,
      duration,
      generate_audio: builder.generate_audio.unwrap_or(true),
      aspect_ratio,
      resolution,
      bitrate: match builder.bitrate {
        Some(RouterBitrate::High) => CommonBitrate::High,
        _ => CommonBitrate::Normal,
      },
      output_format: match builder.maybe_output_format {
        Some(RouterVideoOutputFormat::Mov) => CommonVideoOutputFormat::Mov,
        _ => CommonVideoOutputFormat::Mp4,
      },
      has_references,
      reference_video_millis,
    })
  }

  pub(crate) fn provider_aspect_ratio(&self) -> &'static str {
    match self.aspect_ratio {
      CommonAspectRatio::Auto => "adaptive",
      CommonAspectRatio::Square => "1:1",
      CommonAspectRatio::TallNineBySixteen => "9:16",
      CommonAspectRatio::WideFourByThree => "4:3",
      CommonAspectRatio::TallThreeByFour => "3:4",
      CommonAspectRatio::WideTwentyOneByNine => "21:9",
      _ => "16:9",
    }
  }
}

pub fn validate_seedance_2p6_inputs(builder: &GenerateVideoRequestBuilder) -> Result<(), ArtcraftRouterError> {
  Seedance2p6Settings::from_builder(builder).map(|_| ())
}

pub fn set_measured_seedance_2p6_video_durations(
  builder: &mut GenerateVideoRequestBuilder,
  durations_millis: &[Option<u64>],
) -> Result<(), ArtcraftRouterError> {
  let millis = measured_reference_duration(durations_millis, "video")?;
  builder.total_reference_video_input_millis = Some(millis);
  Ok(())
}

pub fn validate_measured_seedance_2p6_audio_durations(durations_millis: &[Option<u64>]) -> Result<(), ArtcraftRouterError> {
  measured_reference_duration(durations_millis, "audio").map(|_| ())
}

fn measured_reference_duration(
  durations_millis: &[Option<u64>],
  media_kind: &str,
) -> Result<u64, ArtcraftRouterError> {
  let millis = durations_millis.iter().try_fold(0_u64, |total, duration| -> Result<u64, ArtcraftRouterError> {
    let duration = duration
      .ok_or_else(|| invalid(&format!("Could not measure a Seedance 2.6 reference {media_kind} clip")))?;
    if duration < MIN_REFERENCE_CLIP_MILLIS {
      return Err(invalid(&format!("Each Seedance 2.6 reference {media_kind} clip must be at least 2 seconds")));
    }
    Ok(total.saturating_add(duration))
  })?;
  validate_reference_duration(millis, media_kind)?;
  Ok(millis)
}

fn validate_reference_duration(millis: u64, media_kind: &str) -> Result<(), ArtcraftRouterError> {
  if millis == 0 || millis > MAX_REFERENCE_DURATION_MILLIS {
    return Err(invalid(&format!(
      "Seedance 2.6 reference {media_kind} clips must have a positive duration and total at most {MAX_REFERENCE_DURATION_SECONDS} seconds",
    )));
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
  fn bounds_output_duration_resolution_and_aspect_ratio_for_both_variants() {
    for model in [RouterVideoModel::Seedance2p6, RouterVideoModel::Seedance2p6Flash] {
      for (seconds, valid) in [(3, false), (4, true), (30, true), (31, false)] {
        let builder = GenerateVideoRequestBuilder { model, duration_seconds: Some(seconds), ..Default::default() };
        assert_eq!(Seedance2p6Settings::from_builder(&builder).is_ok(), valid);
      }
      for (resolution, valid) in [
        (RouterResolution::FourEightyP, false),
        (RouterResolution::SevenTwentyP, true),
        (RouterResolution::TenEightyP, true),
        (RouterResolution::FourK, matches!(model, RouterVideoModel::Seedance2p6)),
      ] {
        let builder = GenerateVideoRequestBuilder { model, resolution: Some(resolution), ..Default::default() };
        assert_eq!(Seedance2p6Settings::from_builder(&builder).is_ok(), valid);
      }
      for (ratio, expected) in [
        (RouterAspectRatio::WideSixteenByNine, "16:9"),
        (RouterAspectRatio::TallNineBySixteen, "9:16"),
        (RouterAspectRatio::Square, "1:1"),
        (RouterAspectRatio::WideFourByThree, "4:3"),
        (RouterAspectRatio::TallThreeByFour, "3:4"),
        (RouterAspectRatio::WideTwentyOneByNine, "21:9"),
      ] {
        let builder = GenerateVideoRequestBuilder { model, aspect_ratio: Some(ratio), ..Default::default() };
        assert_eq!(Seedance2p6Settings::from_builder(&builder).unwrap().provider_aspect_ratio(), expected);
      }
      let builder = GenerateVideoRequestBuilder {
        model,
        aspect_ratio: Some(RouterAspectRatio::WideThreeByTwo),
        ..Default::default()
      };
      assert!(Seedance2p6Settings::from_builder(&builder).is_err());
    }
  }

  #[test]
  fn keyframe_requests_only_accept_the_source_aspect_ratio() {
    use crate::api::image_ref::ImageRef;

    for model in [RouterVideoModel::Seedance2p6, RouterVideoModel::Seedance2p6Flash] {
      for (aspect_ratio, expected) in [
        (None, true),
        (Some(RouterAspectRatio::Auto), true),
        (Some(RouterAspectRatio::WideSixteenByNine), false),
      ] {
        let builder = GenerateVideoRequestBuilder {
          model,
          aspect_ratio,
          start_frame: Some(ImageRef::Url("https://example.com/frame.png".to_owned())),
          ..Default::default()
        };
        let settings = Seedance2p6Settings::from_builder(&builder);
        if expected {
          assert_eq!(settings.unwrap().aspect_ratio, CommonAspectRatio::Auto);
        } else {
          assert!(settings.is_err());
        }
      }
    }
  }

  #[test]
  fn measures_audio_clip_bounds_without_using_a_billing_fallback() {
    for (clips, valid) in [
      ([Some(2_000), Some(2_000)], true),
      ([Some(15_000), Some(15_200)], true),
      ([Some(1_999), Some(2_000)], false),
      ([None, Some(2_000)], false),
      ([Some(15_001), Some(15_200)], false),
    ] {
      assert_eq!(validate_measured_seedance_2p6_audio_durations(&clips).is_ok(), valid);
    }
  }
}

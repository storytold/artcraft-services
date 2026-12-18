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
pub const MAX_REFERENCE_VIDEO_DURATION_SECONDS: u16 = 30;
// Studio allows a small tolerance for the container duration reported by a probe.
const MAX_REFERENCE_VIDEO_MILLIS: u64 = 30_200;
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
    let aspect_ratio = match builder.aspect_ratio {
      _ if has_keyframes => CommonAspectRatio::WideSixteenByNine,
      None | Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) => CommonAspectRatio::WideSixteenByNine,
      Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) => CommonAspectRatio::TallNineBySixteen,
      Some(RouterAspectRatio::Square) => CommonAspectRatio::Square,
      Some(RouterAspectRatio::WideFourByThree) => CommonAspectRatio::WideFourByThree,
      Some(RouterAspectRatio::TallThreeByFour) => CommonAspectRatio::TallThreeByFour,
      Some(RouterAspectRatio::WideTwentyOneByNine) => CommonAspectRatio::WideTwentyOneByNine,
      _ => return Err(invalid("Unsupported aspect ratio for this Seedance 2.6 mode")),
    };
    let reference_video_millis = if videos > 0 {
      let millis = builder.total_reference_video_input_millis
        .or_else(|| builder.total_reference_video_input_seconds.map(|seconds| u64::from(seconds) * 1_000))
        .unwrap_or(UNMEASURED_REFERENCE_VIDEO_MILLIS);
      validate_reference_video_millis(millis)?;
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
  let millis = durations_millis.iter().try_fold(0_u64, |total, duration| -> Result<u64, ArtcraftRouterError> {
    let duration = duration.filter(|duration| *duration > 0)
      .ok_or_else(|| invalid("Could not measure a Seedance 2.6 reference video"))?;
    Ok(total.saturating_add(duration))
  })?;
  validate_reference_video_millis(millis)?;
  builder.total_reference_video_input_millis = Some(millis);
  Ok(())
}

fn validate_reference_video_millis(millis: u64) -> Result<(), ArtcraftRouterError> {
  if millis == 0 || millis > MAX_REFERENCE_VIDEO_MILLIS {
    return Err(invalid("Seedance 2.6 reference videos must have a positive duration and total at most 30 seconds"));
  }
  Ok(())
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

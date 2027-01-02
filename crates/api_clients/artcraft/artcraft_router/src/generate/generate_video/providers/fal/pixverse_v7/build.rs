use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::{
  EstimateFields, OmniGenVideoCostAndGenerateRequest,
};
use enums::common::generation::{
  common_aspect_ratio::CommonAspectRatio, common_resolution::CommonResolution, common_video_model::CommonVideoModel,
};

use crate::api::character_list_ref::CharacterListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_provider::RouterProvider;
use crate::api::router_resolution::RouterResolution;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::providers::artcraft::resolve::{
  resolve_audio_list_ref, resolve_image_list_ref, resolve_image_ref, resolve_video_list_ref,
};
use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
use crate::generate::generate_video::video_generation_request::VideoGenerationRequest;

use super::request::PixVerseV7Request;

pub const MIN_DURATION: u16 = 3;
pub const MAX_DURATION: u16 = 60;
pub const DEFAULT_DURATION: u16 = 5;
pub const MAX_PROMPT_CHARS: u16 = 20_000;
pub const MAX_IMAGES: u16 = 30;
pub const MAX_VIDEOS: u16 = 5;
pub const MAX_AUDIOS: u16 = 5;
pub const MAX_REFERENCE_SECONDS: u16 = 30;
const MIN_CLIP_MILLIS: u64 = 3_000;
const MAX_TOTAL_MILLIS: u64 = MAX_REFERENCE_SECONDS as u64 * 1_000;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum Mode {
  Text,
  Image,
  Reference,
}

#[derive(Clone, Copy, Debug)]
pub struct PixVerseSettings {
  pub(super) mode: Mode,
  pub(super) resolution: Resolution,
  pub(super) duration: u16,
  pub(super) video_millis: u64,
  pub(super) ratio: Option<(CommonAspectRatio, &'static str)>,
}

#[derive(Clone, Copy, Debug)]
pub(super) struct Resolution {
  common: CommonResolution,
  pub(super) fal: &'static str,
  pub(super) rate: u64,
}

pub fn build_pixverse_v7(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = PixVerseSettings::from_builder(&builder)?;
  let request = match builder.provider {
    RouterProvider::Artcraft => {
      let request = OmniGenVideoCostAndGenerateRequest {
        idempotency_token: Some(builder.get_or_generate_idempotency_token()),
        model: Some(CommonVideoModel::PixVerseV7),
        prompt: builder.prompt,
        start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
        reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?,
        reference_video_media_tokens: resolve_video_list_ref(builder.reference_videos)?,
        reference_audio_media_tokens: resolve_audio_list_ref(builder.reference_audio)?,
        duration_seconds: Some(settings.duration),
        generate_audio: builder.generate_audio,
        resolution: Some(settings.resolution.common),
        aspect_ratio: settings.ratio.map(|(ratio, _)| ratio),
        video_batch_count: Some(1),
        estimate_only: builder.total_reference_video_input_millis.map(|millis| EstimateFields {
          total_input_video_duration_millis: u32::try_from(millis).ok(),
          ..Default::default()
        }),
        video_transform_operation: None,
        happy_wan_operation: None,
        seedance_draft: None,
        negative_prompt: None,
        end_frame_image_media_token: None,
        reference_character_tokens: None,
        bitrate: None,
        maybe_output_format: None,
        quality: None,
      };
      PixVerseV7Request::Artcraft { request, settings }
    },
    RouterProvider::Fal => PixVerseV7Request::fal(builder, settings)?,
    _ => return Err(invalid("PixVerse V7 requires fal")),
  };
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::PixVerseV7(request)))
}

/// Run before fetching references. Quotes may omit the prompt while the user types.
pub fn validate_inputs(builder: &GenerateVideoRequestBuilder, generating: bool) -> Result<(), ArtcraftRouterError> {
  validate_mode(builder, generating).map(|_| ())
}

fn validate_mode(builder: &GenerateVideoRequestBuilder, generating: bool) -> Result<Mode, ArtcraftRouterError> {
  let mode = mode(builder)?;
  let prompt = builder.prompt.as_deref().unwrap_or_default();
  if generating && mode != Mode::Image && prompt.trim().is_empty() {
    return Err(invalid("PixVerse V7 requires a prompt for text or reference generation"));
  }
  if prompt.chars().count() > usize::from(MAX_PROMPT_CHARS) || prompt.len() > usize::from(u16::MAX) {
    return Err(invalid("PixVerse V7 prompts must fit in 20,000 characters and 65,535 UTF-8 bytes"));
  }
  if !(MIN_DURATION..=MAX_DURATION).contains(&builder.duration_seconds.unwrap_or(DEFAULT_DURATION)) {
    return Err(invalid("PixVerse V7 supports 3 to 60 seconds of output"));
  }
  if builder.video_batch_count.unwrap_or(1) != 1 {
    return Err(invalid("PixVerse V7 generates one video at a time"));
  }
  Ok(mode)
}

/// Validate each track independently. Only video time contributes to the price.
pub fn measured_clip_millis(durations: &[Option<u64>]) -> Result<u64, ArtcraftRouterError> {
  let mut total = 0u64;
  for duration in durations {
    let millis = duration.filter(|ms| *ms >= MIN_CLIP_MILLIS)
      .ok_or_else(|| invalid("PixVerse V7 requires each clip to be measurable and at least 3 seconds"))?;
    total = total.saturating_add(millis);
  }
  if total > MAX_TOTAL_MILLIS {
    return Err(invalid("PixVerse V7 allows up to 30 seconds each of reference video and audio"));
  }
  Ok(total)
}

impl PixVerseSettings {
  fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    let mode = validate_mode(builder, matches!(builder.provider, RouterProvider::Fal))?;
    let (_, videos, _) = builder.reference_counts();
    let video_millis = if videos == 0 {
      0
    } else {
      builder.total_reference_video_input_millis
        .filter(|ms| (MIN_CLIP_MILLIS * videos as u64..=MAX_TOTAL_MILLIS).contains(ms))
        .ok_or_else(|| invalid("PixVerse V7 needs a valid combined reference video duration"))?
    };
    Ok(Self {
      mode,
      video_millis,
      resolution: Resolution::resolve(builder.resolution)?,
      duration: builder.duration_seconds.unwrap_or(DEFAULT_DURATION),
      ratio: aspect_ratio(mode, builder.aspect_ratio)?,
    })
  }
}

impl Resolution {
  fn resolve(value: Option<RouterResolution>) -> Result<Self, ArtcraftRouterError> {
    let (common, fal, rate) = match value.unwrap_or(RouterResolution::SevenTwentyP) {
      RouterResolution::FourEightyP => (CommonResolution::FourEightyP, "480p", 3_552),
      RouterResolution::SevenTwentyP => (CommonResolution::SevenTwentyP, "720p", 7_104),
      RouterResolution::TenEightyP => (CommonResolution::TenEightyP, "1080p", 14_208),
      RouterResolution::TwoK => (CommonResolution::TwoK, "2k", 26_640),
      _ => return Err(invalid("PixVerse V7 supports 480p, 720p, 1080p and 2K")),
    };
    Ok(Self { common, fal, rate })
  }
}

fn mode(builder: &GenerateVideoRequestBuilder) -> Result<Mode, ArtcraftRouterError> {
  let (images, videos, audio) = builder.reference_counts();
  if images > usize::from(MAX_IMAGES) || videos > usize::from(MAX_VIDEOS) || audio > usize::from(MAX_AUDIOS) {
    return Err(invalid("PixVerse V7 supports at most 30 images, 5 videos and 5 audio clips"));
  }
  if builder.end_frame.is_some() || builder.video_transform_operation.is_some() || builder.happy_wan_transform.is_some()
    || matches!(&builder.reference_character_tokens, Some(CharacterListRef::CharacterTokens(items)) if !items.is_empty())
  {
    return Err(invalid("PixVerse V7 accepts a first frame or Omni Reference media only"));
  }
  match (builder.start_frame.is_some(), images + videos, audio) {
    (true, 0, 0) => Ok(Mode::Image),
    (true, _, _) => Err(invalid("Choose a first frame or Omni Reference for PixVerse V7")),
    (false, 0, 0) => Ok(Mode::Text),
    (false, 0, _) => Err(invalid("Include an image or video with PixVerse V7 audio references")),
    (false, _, _) => Ok(Mode::Reference),
  }
}

fn aspect_ratio(mode: Mode, ratio: Option<RouterAspectRatio>) -> Result<Option<(CommonAspectRatio, &'static str)>, ArtcraftRouterError> {
  if mode == Mode::Image {
    return Ok(None);
  }
  let value = match ratio {
    None | Some(RouterAspectRatio::Auto) if mode == Mode::Reference => (CommonAspectRatio::Auto, "auto"),
    None | Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) => (CommonAspectRatio::WideSixteenByNine, "16:9"),
    Some(RouterAspectRatio::WideThreeByTwo) => (CommonAspectRatio::WideThreeByTwo, "3:2"),
    Some(RouterAspectRatio::WideFourByThree) => (CommonAspectRatio::WideFourByThree, "4:3"),
    Some(RouterAspectRatio::WideTwentyOneByNine) => (CommonAspectRatio::WideTwentyOneByNine, "21:9"),
    Some(RouterAspectRatio::Square | RouterAspectRatio::SquareHd) => (CommonAspectRatio::Square, "1:1"),
    Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) => (CommonAspectRatio::TallNineBySixteen, "9:16"),
    Some(RouterAspectRatio::TallTwoByThree) => (CommonAspectRatio::TallTwoByThree, "2:3"),
    Some(RouterAspectRatio::TallThreeByFour) => (CommonAspectRatio::TallThreeByFour, "3:4"),
    _ => return Err(invalid("Unsupported PixVerse V7 aspect ratio")),
  };
  Ok(Some(value))
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::audio_list_ref::AudioListRef;
  use crate::api::image_list_ref::ImageListRef;
  use crate::api::video_list_ref::VideoListRef;
  use crate::api::image_ref::ImageRef;
  use crate::api::router_video_model::RouterVideoModel;
  use serde_json::{json, Value};

  mod routes {
    use super::*;

    #[test]
    fn text_defaults_and_overrides() {
      let (endpoint, payload) = fal(builder());
      assert_eq!(endpoint, "pixverse/v7/text-to-video");
      assert_eq!(payload, json!({
        "prompt": "River", "aspect_ratio": "16:9", "duration": 5,
        "resolution": "720p", "generate_audio_switch": false,
      }));
      let (_, payload) = fal(GenerateVideoRequestBuilder {
        generate_audio: Some(true),
        aspect_ratio: Some(RouterAspectRatio::TallTwoByThree),
        duration_seconds: Some(60),
        resolution: Some(RouterResolution::TwoK),
        ..builder()
      });
      assert_eq!(payload, json!({
        "prompt": "River", "aspect_ratio": "2:3", "duration": 60,
        "resolution": "2k", "generate_audio_switch": true,
      }));
    }

    #[test]
    fn first_frame_controls_shape_and_prompt_is_optional() {
      let (endpoint, payload) = fal(GenerateVideoRequestBuilder {
        start_frame: Some(ImageRef::Url("frame".into())),
        prompt: None,
        duration_seconds: Some(3),
        aspect_ratio: Some(RouterAspectRatio::Square),
        ..builder()
      });
      assert_eq!(endpoint, "pixverse/v7/image-to-video");
      assert_eq!(payload, json!({
        "image_url": "frame", "duration": 3, "resolution": "720p", "generate_audio_switch": false,
      }));
    }

    #[test]
    fn omni_names_follow_the_composer_and_audio_input_is_independent_of_output() {
      let (endpoint, payload) = fal(GenerateVideoRequestBuilder {
        prompt: Some("@Image2 and @Image1 with @Video1 to @Audio1".into()),
        reference_images: Some(ImageListRef::Urls(vec!["a".into(), "b".into()])),
        reference_videos: Some(VideoListRef::Urls(vec!["v".into()])),
        reference_audio: Some(AudioListRef::Urls(vec!["s".into()])),
        total_reference_video_input_millis: Some(3_001),
        generate_audio: Some(false),
        ..builder()
      });
      assert_eq!(endpoint, "pixverse/v7/reference-to-video");
      assert_eq!(payload["aspect_ratio"], "auto");
      assert_eq!(payload["generate_audio_switch"], false);
      assert_eq!(payload["image_references"], json!([
        {"image_url": "a", "ref_name": "Image1"}, {"image_url": "b", "ref_name": "Image2"},
      ]));
      assert_eq!(payload["video_references"], json!([{"video_url":"v", "ref_name":"Video1"}]));
      assert_eq!(payload["audio_references"], json!([{"audio_url":"s", "ref_name":"Audio1"}]));
      assert!(payload.get("image_url").is_none());
    }
  }

  mod validation {
    use super::*;

    #[test]
    fn disallows_ambiguous_or_incomplete_modes() {
      let images = Some(ImageListRef::Urls(vec!["img".into()]));
      let frame = Some(ImageRef::Url("frame".into()));
      for request in [
        GenerateVideoRequestBuilder { end_frame: frame.clone(), ..builder() },
        GenerateVideoRequestBuilder { start_frame: frame, reference_images: images.clone(), ..builder() },
        GenerateVideoRequestBuilder { reference_audio: Some(AudioListRef::Urls(vec!["a".into()])), ..builder() },
        GenerateVideoRequestBuilder { reference_images: images, prompt: None, ..builder() },
        GenerateVideoRequestBuilder { reference_videos: Some(VideoListRef::Urls(vec!["v".into()])), ..builder() },
        GenerateVideoRequestBuilder { prompt: Some("   ".into()), ..builder() },
      ] {
        assert!(request.build2().is_err());
      }
    }

    #[test]
    fn rejects_unsupported_controls_and_prompt_overflows() {
      for request in [
        GenerateVideoRequestBuilder { duration_seconds: Some(2), ..builder() },
        GenerateVideoRequestBuilder { duration_seconds: Some(61), ..builder() },
        GenerateVideoRequestBuilder { video_batch_count: Some(2), ..builder() },
        GenerateVideoRequestBuilder { aspect_ratio: Some(RouterAspectRatio::TallFourByFive), ..builder() },
        GenerateVideoRequestBuilder { resolution: Some(RouterResolution::FourK), ..builder() },
        GenerateVideoRequestBuilder { prompt: Some("a".repeat(20_001)), ..builder() },
        GenerateVideoRequestBuilder { prompt: Some("🌊".repeat(16_384)), ..builder() },
      ] {
        assert!(request.build2().is_err());
      }
      assert!(GenerateVideoRequestBuilder { prompt: Some("猫".repeat(20_000)), ..builder() }.build2().is_ok());
    }

    #[test]
    fn enforces_each_reference_count() {
      let mixed = |images, videos, audio| GenerateVideoRequestBuilder {
        reference_images: Some(ImageListRef::Urls(vec!["img".into(); images])),
        reference_videos: Some(VideoListRef::Urls(vec!["v".into(); videos])),
        reference_audio: Some(AudioListRef::Urls(vec!["a".into(); audio])),
        total_reference_video_input_millis: Some(30_000),
        ..builder()
      };
      assert!(mixed(30, 5, 5).build2().is_ok());
      assert!(mixed(31, 5, 5).build2().is_err());
      assert!(mixed(30, 6, 5).build2().is_err());
      assert!(mixed(30, 5, 6).build2().is_err());
    }

    #[test]
    fn rejects_unknown_or_invalid_durations_without_a_billing_fallback() {
      assert_eq!(measured_clip_millis(&[Some(3_000), Some(27_000)]).unwrap(), 30_000);
      for clips in [vec![None], vec![Some(2_999)], vec![Some(3_000), Some(27_001)], vec![Some(u64::MAX), Some(3_000)]] {
        assert!(measured_clip_millis(&clips).is_err());
      }
    }
  }

  fn builder() -> GenerateVideoRequestBuilder {
    GenerateVideoRequestBuilder {
      provider: RouterProvider::Fal,
      model: RouterVideoModel::PixVerseV7,
      prompt: Some("River".into()),
      ..Default::default()
    }
  }

  fn fal(builder: GenerateVideoRequestBuilder) -> (&'static str, Value) {
    let VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::PixVerseV7(
      PixVerseV7Request::Fal { endpoint, payload, .. },
    )) = builder.build2().unwrap() else { panic!("Expected a fal request") };
    (endpoint, payload)
  }
}

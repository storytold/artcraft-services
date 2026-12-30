use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::{EstimateFields, OmniGenVideoCostAndGenerateRequest, VideoTransformOperation};
use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
use enums::common::generation::common_resolution::CommonResolution;
use enums::common::generation::common_video_model::CommonVideoModel;

use crate::api::audio_list_ref::AudioListRef;
use crate::api::character_list_ref::CharacterListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_provider::RouterProvider;
use crate::api::router_resolution::RouterResolution;
use crate::api::video_list_ref::VideoListRef;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::providers::artcraft::resolve::{resolve_audio_list_ref, resolve_image_list_ref, resolve_image_ref, resolve_video_list_ref};
use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
use crate::generate::generate_video::video_generation_request::VideoGenerationRequest;

use super::request::MuseVideo2Request;

pub const MIN_DURATION_SECONDS: u16 = 4;
pub const MAX_DURATION_SECONDS: u16 = 30;
pub const DEFAULT_DURATION_SECONDS: u16 = 5;
pub const MAX_REFERENCE_IMAGES: u16 = 20;
pub const MAX_REFERENCE_AUDIO: u16 = 5;
pub const MAX_EDIT_VIDEOS: u16 = 5;
pub const MAX_PROMPT_CHARACTERS: u16 = 32_000;
const MAX_FIRST_FRAME_PROMPT_CHARACTERS: u16 = 31_964;

const MIN_VIDEO_MILLIS: u64 = 4_000;
const MAX_BILLABLE_INPUT_MILLIS: u64 = 30_000;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum MuseMode {
  Text,
  Image,
  Reference,
  Edit,
  Continue,
}

#[derive(Clone, Copy, Debug)]
pub struct MuseSettings {
  pub(super) mode: MuseMode,
  pub(super) duration_seconds: u16,
  pub(super) input_millis: u64,
  pub(super) aspect_ratio: Option<(CommonAspectRatio, &'static str)>,
}

pub fn build_muse_video_2(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = MuseSettings::from_builder(&builder)?;
  let request = match builder.provider {
    RouterProvider::Artcraft => {
      let idempotency_token = builder.get_or_generate_idempotency_token();
      let request = OmniGenVideoCostAndGenerateRequest {
        idempotency_token: Some(idempotency_token),
        model: Some(CommonVideoModel::MuseVideo2),
        video_transform_operation: builder.video_transform_operation,
        happy_wan_operation: None,
        seedance_draft: None,
        prompt: builder.prompt,
        negative_prompt: None,
        start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
        end_frame_image_media_token: None,
        reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?,
        reference_video_media_tokens: resolve_video_list_ref(builder.reference_videos)?,
        reference_audio_media_tokens: resolve_audio_list_ref(builder.reference_audio)?,
        reference_character_tokens: None,
        resolution: Some(CommonResolution::SevenTwentyP),
        aspect_ratio: settings.aspect_ratio.map(|(ratio, _)| ratio),
        bitrate: None,
        maybe_output_format: None,
        quality: None,
        duration_seconds: Some(settings.duration_seconds),
        video_batch_count: Some(1),
        generate_audio: None,
        estimate_only: builder.total_reference_video_input_millis.map(|millis| EstimateFields { total_input_video_duration_millis: u32::try_from(millis).ok(), ..Default::default() }),
      };
      MuseVideo2Request::Artcraft { request, settings }
    },
    RouterProvider::Fal => MuseVideo2Request::fal(builder, settings)?,
    _ => return Err(invalid("Muse Video 2 is served by fal")),
  };
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::MuseVideo2(request)))
}

/// Check shape before downloading any reference media.
pub fn validate_muse_inputs(builder: &GenerateVideoRequestBuilder) -> Result<(), ArtcraftRouterError> {
  mode(builder)?;
  validate_muse_prompt_length(builder.prompt.as_deref(), builder.start_frame.is_some())
}

/// Quotes may omit a prompt. Validate the length of any supplied prompt against its fal route.
pub fn validate_muse_prompt_length(prompt: Option<&str>, has_first_frame: bool) -> Result<(), ArtcraftRouterError> {
  let max = if has_first_frame { MAX_FIRST_FRAME_PROMPT_CHARACTERS } else { MAX_PROMPT_CHARACTERS };
  if prompt.is_some_and(|prompt| prompt.chars().count() > usize::from(max)) {
    return Err(ArtcraftRouterError::InvalidInput(format!("Muse Video 2 prompts must be at most {max} characters")));
  }
  // ArtCraft saves positive prompts in MySQL TEXT. A valid fal prompt can exceed
  // that byte limit even when it fits the route's Unicode character budget.
  if prompt.is_some_and(|prompt| prompt.len() > usize::from(u16::MAX)) {
    return Err(invalid("Muse Video 2 prompts must fit in 65,535 UTF-8 bytes"));
  }
  Ok(())
}

/// Generation uses measured media lengths rather than the browser's quote hint.
pub fn set_measured_muse_video_durations(builder: &mut GenerateVideoRequestBuilder, durations: &[Option<u64>]) -> Result<(), ArtcraftRouterError> {
  let mut total = 0u64;
  for duration in durations {
    let millis = duration.filter(|millis| *millis >= MIN_VIDEO_MILLIS).ok_or_else(|| invalid("Each source video must have a measurable duration of at least 4 seconds"))?;
    total = total.saturating_add(millis);
  }
  builder.total_reference_video_input_millis = Some(total);
  Ok(())
}

impl MuseSettings {
  fn from_builder(builder: &GenerateVideoRequestBuilder) -> Result<Self, ArtcraftRouterError> {
    let mode = mode(builder)?;
    validate_muse_prompt_length(builder.prompt.as_deref(), builder.start_frame.is_some())?;
    let duration_seconds = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
    if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration_seconds) {
      return Err(invalid("Muse Video 2 supports 4 to 30 seconds of output"));
    }
    if !matches!(builder.resolution, None | Some(RouterResolution::SevenTwentyP)) {
      return Err(invalid("Muse Video 2 outputs 720p video"));
    }
    if builder.video_batch_count.unwrap_or(1) != 1 {
      return Err(invalid("Muse Video 2 supports one video per request"));
    }
    let input_millis = match mode {
      MuseMode::Edit | MuseMode::Continue => {
        let millis = builder.total_reference_video_input_millis.filter(|millis| *millis >= MIN_VIDEO_MILLIS).ok_or_else(|| invalid("Muse Video 2 requires a measured source video duration"))?;
        if mode == MuseMode::Edit && millis > MAX_BILLABLE_INPUT_MILLIS {
          return Err(invalid("Muse Video 2 edit source videos must total at most 30 seconds"));
        }
        // For continuation, fal processes only the tail of the source clip.
        millis.min(MAX_BILLABLE_INPUT_MILLIS)
      },
      _ => 0,
    };
    let ratio = match builder.aspect_ratio {
      None | Some(RouterAspectRatio::Auto) => None,
      Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) => Some((CommonAspectRatio::WideSixteenByNine, "16:9")),
      Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) => Some((CommonAspectRatio::TallNineBySixteen, "9:16")),
      Some(RouterAspectRatio::Square | RouterAspectRatio::SquareHd) => Some((CommonAspectRatio::Square, "1:1")),
      Some(RouterAspectRatio::WideFourByThree) => Some((CommonAspectRatio::WideFourByThree, "4:3")),
      Some(RouterAspectRatio::TallThreeByFour) => Some((CommonAspectRatio::TallThreeByFour, "3:4")),
      Some(RouterAspectRatio::WideTwentyOneByNine) => Some((CommonAspectRatio::WideTwentyOneByNine, "21:9")),
      _ => return Err(invalid("Unsupported aspect ratio for Muse Video 2")),
    };
    Ok(Self { mode, duration_seconds, input_millis, aspect_ratio: ratio })
  }
}

fn mode(builder: &GenerateVideoRequestBuilder) -> Result<MuseMode, ArtcraftRouterError> {
  let images = match &builder.reference_images {
    Some(ImageListRef::Urls(urls)) => urls.len(),
    Some(ImageListRef::MediaFileTokens(tokens)) => tokens.len(),
    None => 0,
  };
  let videos = match &builder.reference_videos {
    Some(VideoListRef::Urls(urls)) => urls.len(),
    Some(VideoListRef::MediaFileTokens(tokens)) => tokens.len(),
    None => 0,
  };
  let audios = match &builder.reference_audio {
    Some(AudioListRef::Urls(urls)) => urls.len(),
    Some(AudioListRef::MediaFileTokens(tokens)) => tokens.len(),
    None => 0,
  };
  if images > usize::from(MAX_REFERENCE_IMAGES) || audios > usize::from(MAX_REFERENCE_AUDIO) {
    return Err(invalid("Muse Video 2 supports up to 20 image and 5 audio references"));
  }
  if builder.end_frame.is_some() {
    return Err(invalid("Muse Video 2 takes a first frame only"));
  }
  if matches!(&builder.reference_character_tokens, Some(CharacterListRef::CharacterTokens(tokens)) if !tokens.is_empty()) {
    return Err(invalid("Use an image reference for characters in Muse Video 2"));
  }
  if builder.start_frame.is_some() {
    if images + videos + audios > 0 || builder.video_transform_operation.is_some() {
      return Err(invalid("Choose a first frame or reference media for Muse Video 2"));
    }
    return Ok(MuseMode::Image);
  }
  match builder.video_transform_operation {
    Some(VideoTransformOperation::Continue) if videos == 1 => Ok(MuseMode::Continue),
    Some(VideoTransformOperation::Continue) => Err(invalid("Continue requires one source video")),
    Some(VideoTransformOperation::Edit) if (1..=usize::from(MAX_EDIT_VIDEOS)).contains(&videos) => Ok(MuseMode::Edit),
    Some(VideoTransformOperation::Edit) => Err(invalid("Edit requires 1 to 5 source videos")),
    None if videos > 0 => Err(invalid("Select Edit or Continue to use a source video with Muse Video 2")),
    None if images + audios > 0 => Ok(MuseMode::Reference),
    None => Ok(MuseMode::Text),
  }
}

pub(super) fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use serde_json::{json, Value};
  use super::*;
  use crate::api::image_ref::ImageRef;
  use crate::api::router_video_model::RouterVideoModel;

  fn builder() -> GenerateVideoRequestBuilder {
    GenerateVideoRequestBuilder { model: RouterVideoModel::MuseVideo2, provider: RouterProvider::Fal, prompt: Some("A corgi at the beach".to_owned()), ..Default::default() }
  }

  fn assert_fal(builder: GenerateVideoRequestBuilder, route: &str, fields: Value, cents: u64) {
    let mut expected = json!({
      "prompt": "A corgi at the beach",
      "duration": 5,
      "resolution": "720p",
    });
    expected.as_object_mut().unwrap().extend(fields.as_object().unwrap().clone());

    let VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::MuseVideo2(request)) = builder.build2().unwrap() else {
      panic!("Expected a Muse Video 2 request")
    };
    assert_eq!(request.estimate_cost().cost_in_usd_cents, Some(cents));
    let MuseVideo2Request::Fal { endpoint, payload, .. } = request else {
      panic!("Expected a fal request")
    };
    assert_eq!(endpoint, format!("meta/muse-video-2/{route}"));
    assert_eq!(payload, expected);
  }

  #[test]
  fn checks_the_prompt_limit_for_each_route_in_unicode_characters() {
    for (operation, has_first_frame, has_audio, limit) in [
      (None, false, false, 32_000),
      (None, true, false, 31_964),
      (None, false, true, 32_000),
      (Some(VideoTransformOperation::Edit), false, false, 32_000),
      (Some(VideoTransformOperation::Continue), false, false, 32_000),
    ] {
      let mut request = builder();
      request.prompt = Some("é".repeat(limit));
      if has_first_frame {
        request.start_frame = Some(ImageRef::Url("https://media.test/frame.png".to_owned()));
      }
      if has_audio {
        request.reference_audio = Some(AudioListRef::Urls(vec!["https://media.test/track.wav".to_owned()]));
      }
      if let Some(operation) = operation {
        request.video_transform_operation = Some(operation);
        request.reference_videos = Some(VideoListRef::Urls(vec!["https://media.test/source.mp4".to_owned()]));
        set_measured_muse_video_durations(&mut request, &[Some(5_000)]).unwrap();
      }
      assert!(request.clone().build2().is_ok());
      request.prompt.as_mut().unwrap().push('🎬');
      assert!(matches!(request.build2(), Err(ArtcraftRouterError::InvalidInput(message)) if message.contains(&limit.to_string())));
    }
  }

  #[test]
  fn checks_storage_bytes_separately_from_fal_character_limits() {
    let mut prompt = "🎬".repeat(16_383) + "猫";
    assert_eq!(prompt.len(), 65_535);
    assert!(validate_muse_prompt_length(Some(&prompt), false).is_ok());
    prompt.push('a');
    assert!(validate_muse_prompt_length(Some(&prompt), false).is_err());
    assert!(validate_muse_prompt_length(Some(&prompt), true).is_err());
  }

  #[test]
  fn routes_text_and_first_frame() {
    assert_fal(builder(), "text-to-video", json!({}), 40);
    assert_fal(
      GenerateVideoRequestBuilder { start_frame: Some(ImageRef::Url("https://media.test/frame.png".to_string())), aspect_ratio: Some(RouterAspectRatio::TallNineBySixteen), ..builder() },
      "image-to-video",
      json!({
        "aspect_ratio": "9:16",
        "image_url": "https://media.test/frame.png",
      }),
      40,
    );
  }

  #[test]
  fn routes_omni_reference_with_ordered_images_and_audio() {
    let images = vec!["https://media.test/z.png".to_string(), "https://media.test/a.png".to_string()];
    let audio = vec!["https://media.test/audio.wav".to_string()];
    assert_fal(
      GenerateVideoRequestBuilder { reference_images: Some(ImageListRef::Urls(images.clone())), reference_audio: Some(AudioListRef::Urls(audio.clone())), ..builder() },
      "reference-to-video",
      json!({
        "reference_image_urls": images,
        "reference_audio_urls": audio,
      }),
      40,
    );
  }

  #[test]
  fn edit_bills_for_all_source_videos_and_keeps_media_order() {
    let videos = vec!["https://media.test/z.mp4".to_string(), "https://media.test/a.mp4".to_string()];
    let audio = vec!["https://media.test/audio.wav".to_string()];
    let mut request = GenerateVideoRequestBuilder { video_transform_operation: Some(VideoTransformOperation::Edit), reference_videos: Some(VideoListRef::Urls(videos.clone())), reference_audio: Some(AudioListRef::Urls(audio.clone())), ..builder() };
    assert!(request.clone().build2().is_err());
    assert!(set_measured_muse_video_durations(&mut request, &[Some(3_999), Some(5_000)]).is_err());
    assert!(set_measured_muse_video_durations(&mut request, &[None, Some(5_000)]).is_err());
    set_measured_muse_video_durations(&mut request, &[Some(15_001), Some(15_000)]).unwrap();
    assert!(request.clone().build2().is_err());
    set_measured_muse_video_durations(&mut request, &[Some(4_000), Some(6_000)]).unwrap();
    assert_fal(
      request,
      "video-to-video",
      json!({
        "video_urls": videos,
        "reference_audio_urls": audio,
      }),
      120,
    );
  }

  #[test]
  fn continue_sends_one_source_and_bills_at_most_its_last_thirty_seconds() {
    let video = "https://media.test/source.mp4";
    let images = vec!["https://media.test/image.png".to_string()];
    let mut request = GenerateVideoRequestBuilder { video_transform_operation: Some(VideoTransformOperation::Continue), reference_images: Some(ImageListRef::Urls(images.clone())), reference_videos: Some(VideoListRef::Urls(vec![video.to_string()])), ..builder() };
    set_measured_muse_video_durations(&mut request, &[Some(60_000)]).unwrap();
    assert_fal(
      request,
      "continue-video",
      json!({
        "video_url": video,
        "reference_image_urls": images,
      }),
      280,
    );
  }

  #[test]
  fn rejects_video_in_omni_reference_and_invalid_transform_counts() {
    let videos = vec!["https://media.test/source.mp4".to_string(); 2];
    let mut request = GenerateVideoRequestBuilder { reference_videos: Some(VideoListRef::Urls(videos)), ..builder() };
    assert!(validate_muse_inputs(&request).is_err());
    request.video_transform_operation = Some(VideoTransformOperation::Continue);
    assert!(validate_muse_inputs(&request).is_err());
    request.video_transform_operation = Some(VideoTransformOperation::Edit);
    assert!(validate_muse_inputs(&request).is_ok());
    request.reference_videos = Some(VideoListRef::Urls(vec!["https://media.test/source.mp4".to_string(); 6]));
    assert!(validate_muse_inputs(&request).is_err());
  }
}

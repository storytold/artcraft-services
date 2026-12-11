use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::common::generation::{
  common_aspect_ratio::CommonAspectRatio, common_resolution::CommonResolution,
  common_video_model::CommonVideoModel, common_video_output_format::CommonVideoOutputFormat,
};

use crate::api::{character_list_ref::CharacterListRef, router_aspect_ratio::RouterAspectRatio, router_resolution::RouterResolution, router_video_output_format::RouterVideoOutputFormat};
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::{
  generate_video_request_builder::GenerateVideoRequestBuilder,
  video_generation_draft_or_request::VideoGenerationDraftOrRequest,
  video_generation_request::VideoGenerationRequest,
};
use super::super::resolve::{resolve_audio_list_ref, resolve_image_list_ref, resolve_image_ref, resolve_video_list_ref};
use super::request::ArtcraftMagi2Request;

pub const MIN_DURATION_SECONDS: u16 = 4;
pub const MAX_DURATION_SECONDS: u16 = 30;
pub const DEFAULT_DURATION_SECONDS: u16 = 5;
pub const MAX_PROMPT_CHARS: u16 = 15_000;
pub const MAX_REFERENCE_IMAGES: u16 = 10;
pub const MAX_REFERENCE_VIDEOS: u16 = 5;
pub const MAX_REFERENCE_AUDIO: u16 = 5;
pub const MAX_REFERENCE_DURATION_SECONDS: u16 = 30;

pub fn build_artcraft_magi_2(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let request = build_magi_2_inputs(builder)?;
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftMagi2(
    ArtcraftMagi2Request { request },
  )))
}

pub fn build_magi_2_inputs(builder: GenerateVideoRequestBuilder) -> Result<OmniGenVideoCostAndGenerateRequest, ArtcraftRouterError> {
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

  let idempotency_token = builder.get_or_generate_idempotency_token();
  let images = resolve_image_list_ref(builder.reference_images)?.unwrap_or_default();
  let videos = resolve_video_list_ref(builder.reference_videos)?.unwrap_or_default();
  let audio = resolve_audio_list_ref(builder.reference_audio)?.unwrap_or_default();
  if images.len() > usize::from(MAX_REFERENCE_IMAGES)
    || videos.len() > usize::from(MAX_REFERENCE_VIDEOS)
    || audio.len() > usize::from(MAX_REFERENCE_AUDIO)
  {
    return Err(invalid("MAGI-2 supports up to 10 images, 5 videos, and 5 audio clips"));
  }
  if has_keyframes && !(images.is_empty() && videos.is_empty() && audio.is_empty()) {
    return Err(invalid("Choose Start/End or Omni Reference for MAGI-2"));
  }

  let duration = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
  if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration) {
    return Err(invalid("MAGI-2 duration must be 4 to 30 seconds"));
  }
  if builder.prompt.as_ref().is_some_and(|prompt| prompt.chars().count() > usize::from(MAX_PROMPT_CHARS)) {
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

  Ok(OmniGenVideoCostAndGenerateRequest {
    model: Some(CommonVideoModel::Magi2),
    idempotency_token: Some(idempotency_token),
    prompt: builder.prompt,
    start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
    end_frame_image_media_token: resolve_image_ref(builder.end_frame)?,
    reference_image_media_tokens: (!images.is_empty()).then_some(images),
    reference_video_media_tokens: (!videos.is_empty()).then_some(videos),
    reference_audio_media_tokens: (!audio.is_empty()).then_some(audio),
    aspect_ratio: Some(aspect_ratio),
    resolution: Some(CommonResolution::TenEightyP),
    duration_seconds: Some(duration),
    generate_audio: Some(builder.generate_audio.unwrap_or(true)),
    maybe_output_format: Some(CommonVideoOutputFormat::Mp4),
    video_batch_count: Some(1),
    negative_prompt: None,
    reference_character_tokens: None,
    bitrate: None,
    quality: None,
    estimate_only: None,
  })
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::{audio_list_ref::AudioListRef, image_list_ref::ImageListRef, image_ref::ImageRef, video_list_ref::VideoListRef};
  use tokens::tokens::media_files::MediaFileToken;

  #[test]
  fn omni_keeps_all_three_reference_lists_in_order() {
    let first = MediaFileToken::generate();
    let second = MediaFileToken::generate();
    let video = MediaFileToken::generate();
    let sound = MediaFileToken::generate();
    let builder = GenerateVideoRequestBuilder {
      reference_images: Some(ImageListRef::MediaFileTokens(vec![first.clone(), second.clone()])),
      reference_videos: Some(VideoListRef::MediaFileTokens(vec![video.clone()])),
      reference_audio: Some(AudioListRef::MediaFileTokens(vec![sound.clone()])),
      ..Default::default()
    };
    let request = build_magi_2_inputs(builder.clone()).unwrap();
    assert_eq!(request.reference_image_media_tokens, Some(vec![first, second]));
    assert_eq!(request.reference_video_media_tokens, Some(vec![video]));
    assert_eq!(request.reference_audio_media_tokens, Some(vec![sound]));
    assert!(build_magi_2_inputs(GenerateVideoRequestBuilder {
      start_frame: Some(ImageRef::MediaFileToken(MediaFileToken::generate())),
      ..builder
    }).is_err());
  }

  #[test]
  fn validates_keyframes_and_model_limits() {
    let builder = GenerateVideoRequestBuilder {
      end_frame: Some(ImageRef::MediaFileToken(MediaFileToken::generate())),
      ..Default::default()
    };
    assert!(build_magi_2_inputs(builder.clone()).is_err());
    let builder = GenerateVideoRequestBuilder {
      start_frame: Some(ImageRef::MediaFileToken(MediaFileToken::generate())),
      ..builder
    };
    assert!(build_magi_2_inputs(builder.clone()).is_ok());
    assert!(build_magi_2_inputs(GenerateVideoRequestBuilder {
      aspect_ratio: Some(RouterAspectRatio::WideTwentyOneByNine),
      ..builder
    }).is_err());
    for duration in [3, 31] {
      assert!(build_magi_2_inputs(GenerateVideoRequestBuilder {
        duration_seconds: Some(duration),
        ..Default::default()
      }).is_err());
    }
  }
}

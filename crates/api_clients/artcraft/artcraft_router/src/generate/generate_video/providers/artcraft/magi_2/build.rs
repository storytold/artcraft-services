use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::common::generation::{
  common_resolution::CommonResolution,
  common_video_model::CommonVideoModel, common_video_output_format::CommonVideoOutputFormat,
};

use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::{
  generate_video_request_builder::GenerateVideoRequestBuilder,
  providers::magi_2::Magi2Settings,
  video_generation_draft_or_request::VideoGenerationDraftOrRequest,
  video_generation_request::VideoGenerationRequest,
};
use super::super::resolve::{resolve_audio_list_ref, resolve_image_list_ref, resolve_image_ref, resolve_video_list_ref};
use super::request::ArtcraftMagi2Request;

pub fn build_artcraft_magi_2(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let request = build_magi_2_inputs(builder)?;
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftMagi2(
    ArtcraftMagi2Request { request },
  )))
}

fn build_magi_2_inputs(builder: GenerateVideoRequestBuilder) -> Result<OmniGenVideoCostAndGenerateRequest, ArtcraftRouterError> {
  let settings = Magi2Settings::from_builder(&builder)?;
  let idempotency_token = builder.get_or_generate_idempotency_token();
  Ok(OmniGenVideoCostAndGenerateRequest {
    seedance_draft: None,
    model: Some(CommonVideoModel::Magi2),
    idempotency_token: Some(idempotency_token),
    prompt: builder.prompt,
    start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
    end_frame_image_media_token: resolve_image_ref(builder.end_frame)?,
    reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?.filter(|tokens| !tokens.is_empty()),
    reference_video_media_tokens: resolve_video_list_ref(builder.reference_videos)?.filter(|tokens| !tokens.is_empty()),
    reference_audio_media_tokens: resolve_audio_list_ref(builder.reference_audio)?.filter(|tokens| !tokens.is_empty()),
    aspect_ratio: Some(settings.aspect_ratio),
    resolution: Some(CommonResolution::TenEightyP),
    duration_seconds: Some(settings.duration),
    generate_audio: Some(settings.generate_audio),
    maybe_output_format: Some(CommonVideoOutputFormat::Mp4),
    video_batch_count: Some(1),
    negative_prompt: None,
    reference_character_tokens: None,
    bitrate: None,
    quality: None,
    happy_wan_operation: None,
    video_transform_operation: None,
    estimate_only: None,
  })
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::{audio_list_ref::AudioListRef, image_list_ref::ImageListRef, image_ref::ImageRef, router_aspect_ratio::RouterAspectRatio, video_list_ref::VideoListRef};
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

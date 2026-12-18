use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::common::generation::common_video_model::CommonVideoModel;
use kinovi_web_client::generate::video::generate_seedance_2p6::Seedance2p6Variant;

use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::{
  generate_video_request_builder::GenerateVideoRequestBuilder,
  providers::seedance_2p6::Seedance2p6Settings,
  video_generation_draft_or_request::VideoGenerationDraftOrRequest,
  video_generation_request::VideoGenerationRequest,
};
use super::super::resolve::{resolve_audio_list_ref, resolve_image_list_ref, resolve_image_ref, resolve_video_list_ref};
use super::request::ArtcraftSeedance2p6Request;

pub fn build_artcraft_seedance_2p6(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = Seedance2p6Settings::from_builder(&builder)?;
  let request = build_seedance_2p6_inputs(builder, &settings)?;
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftSeedance2p6(
    ArtcraftSeedance2p6Request { request, settings },
  )))
}

fn build_seedance_2p6_inputs(
  builder: GenerateVideoRequestBuilder,
  settings: &Seedance2p6Settings,
) -> Result<OmniGenVideoCostAndGenerateRequest, ArtcraftRouterError> {
  let idempotency_token = builder.get_or_generate_idempotency_token();
  Ok(OmniGenVideoCostAndGenerateRequest {
    seedance_draft: None,
    model: Some(match settings.variant {
      Seedance2p6Variant::Standard => CommonVideoModel::Seedance2p6,
      Seedance2p6Variant::Flash => CommonVideoModel::Seedance2p6Flash,
    }),
    idempotency_token: Some(idempotency_token),
    prompt: builder.prompt,
    start_frame_image_media_token: resolve_image_ref(builder.start_frame)?,
    end_frame_image_media_token: resolve_image_ref(builder.end_frame)?,
    reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?.filter(|tokens| !tokens.is_empty()),
    reference_video_media_tokens: resolve_video_list_ref(builder.reference_videos)?.filter(|tokens| !tokens.is_empty()),
    reference_audio_media_tokens: resolve_audio_list_ref(builder.reference_audio)?.filter(|tokens| !tokens.is_empty()),
    aspect_ratio: Some(settings.aspect_ratio),
    resolution: Some(settings.resolution),
    duration_seconds: Some(settings.duration),
    generate_audio: Some(settings.generate_audio),
    maybe_output_format: Some(settings.output_format),
    video_batch_count: Some(1),
    negative_prompt: None,
    reference_character_tokens: None,
    bitrate: Some(settings.bitrate),
    quality: None,
    happy_wan_operation: None,
    video_transform_operation: None,
    estimate_only: None,
  })
}

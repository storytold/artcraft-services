use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use enums::common::generation::common_video_model::CommonVideoModel;

use crate::{
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::{generate_video_request_builder::GenerateVideoRequestBuilder, providers::kling_4p5::Kling4p5Settings, video_generation_draft_or_request::VideoGenerationDraftOrRequest, video_generation_request::VideoGenerationRequest},
};

use super::super::resolve::{resolve_image_list_ref, resolve_image_ref};
use super::request::ArtcraftKling4p5Request;

pub fn build_artcraft_kling_4p5(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = Kling4p5Settings::from_builder(&builder)?;
  let idempotency_token = builder.get_or_generate_idempotency_token();
  let aspect_ratio = builder.start_frame.is_none().then_some(settings.aspect_ratio.0);
  let request = OmniGenVideoCostAndGenerateRequest { model: Some(CommonVideoModel::Kling4p5), idempotency_token: Some(idempotency_token), prompt: builder.prompt, start_frame_image_media_token: resolve_image_ref(builder.start_frame)?, end_frame_image_media_token: resolve_image_ref(builder.end_frame)?, reference_image_media_tokens: resolve_image_list_ref(builder.reference_images)?.filter(|tokens| !tokens.is_empty()), aspect_ratio, resolution: Some(settings.common_resolution()), duration_seconds: Some(settings.duration), video_batch_count: Some(1), negative_prompt: None, reference_video_media_tokens: None, reference_audio_media_tokens: None, reference_character_tokens: None, bitrate: None, maybe_output_format: None, quality: None, seedance_draft: None, happy_wan_operation: None, video_transform_operation: None, generate_audio: None, estimate_only: None };
  Ok(VideoGenerationDraftOrRequest::Request(VideoGenerationRequest::ArtcraftKling4p5(ArtcraftKling4p5Request { request, settings })))
}

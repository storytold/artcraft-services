use std::sync::Arc;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use serde_json::{json, Value};

use crate::api::audio_list_ref::AudioListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::image_ref::ImageRef;
use crate::api::router_provider::RouterProvider;
use crate::api::video_list_ref::VideoListRef;
use crate::client::router_client::RouterClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::client_error::ClientError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::generate_video_response::{FalVideoResponsePayload, GenerateVideoResponse};
use crate::generate::generate_video::providers::artcraft::request_common::send_artcraft_omni_video_request;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

use super::build::{invalid, MuseMode, MuseSettings};
use super::cost;

#[derive(Clone, Debug)]
pub enum MuseVideo2Request {
  Artcraft { request: OmniGenVideoCostAndGenerateRequest, settings: MuseSettings },
  Fal { endpoint: &'static str, payload: Value, settings: MuseSettings },
}

impl MuseVideo2Request {
  pub(super) fn fal(builder: GenerateVideoRequestBuilder, settings: MuseSettings) -> Result<Self, ArtcraftRouterError> {
    let prompt = builder.prompt.filter(|p| !p.trim().is_empty()).ok_or_else(|| invalid("Muse Video 2 requires a prompt"))?;
    let mut payload = json!({
      "prompt": prompt,
      "duration": settings.duration_seconds,
      "resolution": "720p",
    });
    if let Some((_, ratio)) = settings.aspect_ratio {
      payload["aspect_ratio"] = json!(ratio);
    }
    if let Some(frame) = builder.start_frame {
      let ImageRef::Url(url) = frame else {
        return Err(ClientError::FalOnlySupportsUrls.into());
      };
      payload["image_url"] = json!(url);
    }
    match builder.reference_images {
      Some(ImageListRef::Urls(urls)) if !urls.is_empty() => payload["reference_image_urls"] = json!(urls),
      Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
      _ => (),
    }
    match builder.reference_audio {
      Some(AudioListRef::Urls(urls)) if !urls.is_empty() => payload["reference_audio_urls"] = json!(urls),
      Some(AudioListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
      _ => (),
    }
    match builder.reference_videos {
      Some(VideoListRef::Urls(urls)) if settings.mode == MuseMode::Continue => payload["video_url"] = json!(urls[0]),
      Some(VideoListRef::Urls(urls)) if !urls.is_empty() => payload["video_urls"] = json!(urls),
      Some(VideoListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
      _ => (),
    }
    let endpoint = match settings.mode {
      MuseMode::Text => "meta/muse-video-2/text-to-video",
      MuseMode::Image => "meta/muse-video-2/image-to-video",
      MuseMode::Reference => "meta/muse-video-2/reference-to-video",
      MuseMode::Edit => "meta/muse-video-2/video-to-video",
      MuseMode::Continue => "meta/muse-video-2/continue-video",
    };
    Ok(Self::Fal { endpoint, payload, settings })
  }

  pub fn provider(&self) -> RouterProvider {
    match self {
      Self::Artcraft { .. } => RouterProvider::Artcraft,
      Self::Fal { .. } => RouterProvider::Fal,
    }
  }

  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    let (settings, retail) = match self {
      Self::Artcraft { settings, .. } => (settings, true),
      Self::Fal { settings, .. } => (settings, false),
    };
    cost::estimate(settings.duration_seconds, settings.input_millis, retail)
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    match self {
      Self::Artcraft { request, .. } => send_artcraft_omni_video_request(request, client.get_artcraft_client_ref()?).await,
      Self::Fal { endpoint, payload, .. } => {
        let response = client.get_fal_client_ref()?.submit(endpoint, payload).await?;
        Ok(GenerateVideoResponse::Fal(FalVideoResponsePayload { request_id: response.request_id, gateway_request_id: response.gateway_request_id, maybe_status_url: response.status_url, maybe_response_url: response.response_url, maybe_outbound_request: Some(Arc::new(payload.clone())) }))
      },
    }
  }
}

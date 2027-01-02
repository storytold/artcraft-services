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

use super::build::{Mode, PixVerseSettings};
use super::cost;

#[derive(Clone, Debug)]
pub enum PixVerseV7Request {
  Artcraft { request: OmniGenVideoCostAndGenerateRequest, settings: PixVerseSettings },
  Fal { endpoint: &'static str, payload: Value, settings: PixVerseSettings },
}

impl PixVerseV7Request {
  pub(super) fn fal(builder: GenerateVideoRequestBuilder, settings: PixVerseSettings) -> Result<Self, ArtcraftRouterError> {
    let mut payload = json!({
      "duration": settings.duration,
      "resolution": settings.resolution.fal,
      "generate_audio_switch": builder.generate_audio.unwrap_or(false),
    });
    if let Some(prompt) = builder.prompt.filter(|s| !s.trim().is_empty()) {
      payload["prompt"] = json!(prompt);
    }
    if let Some((_, ratio)) = settings.ratio {
      payload["aspect_ratio"] = json!(ratio);
    }
    let endpoint = match settings.mode {
      Mode::Text => "pixverse/v7/text-to-video",
      Mode::Image => {
        let Some(ImageRef::Url(url)) = builder.start_frame else {
          return Err(ClientError::FalOnlySupportsUrls.into());
        };
        payload["image_url"] = json!(url);
        "pixverse/v7/image-to-video"
      },
      Mode::Reference => {
        // Match Studio's @Image1, @Video1 and @Audio1 mentions in attachment order.
        match builder.reference_images {
          Some(ImageListRef::Urls(urls)) => add_references(&mut payload, "Image", urls),
          Some(ImageListRef::MediaFileTokens(items)) if !items.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
          _ => (),
        }
        match builder.reference_videos {
          Some(VideoListRef::Urls(urls)) => add_references(&mut payload, "Video", urls),
          Some(VideoListRef::MediaFileTokens(items)) if !items.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
          _ => (),
        }
        match builder.reference_audio {
          Some(AudioListRef::Urls(urls)) => add_references(&mut payload, "Audio", urls),
          Some(AudioListRef::MediaFileTokens(items)) if !items.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
          _ => (),
        }
        "pixverse/v7/reference-to-video"
      },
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
    match self {
      Self::Artcraft { settings, .. } => cost::estimate(settings, true),
      Self::Fal { settings, .. } => cost::estimate(settings, false),
    }
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    match self {
      Self::Artcraft { request, .. } => send_artcraft_omni_video_request(request, client.get_artcraft_client_ref()?).await,
      Self::Fal { endpoint, payload, .. } => {
        let response = client.get_fal_client_ref()?.submit(endpoint, payload).await?;
        Ok(GenerateVideoResponse::Fal(FalVideoResponsePayload {
          request_id: response.request_id,
          gateway_request_id: response.gateway_request_id,
          maybe_status_url: response.status_url,
          maybe_response_url: response.response_url,
          maybe_outbound_request: Some(Arc::new(payload.clone())),
        }))
      },
    }
  }
}

fn add_references(payload: &mut Value, kind: &str, urls: Vec<String>) {
  if urls.is_empty() {
    return;
  }
  let key = kind.to_ascii_lowercase();
  let items = urls.into_iter().enumerate().map(|(index, url)| {
    json!({(format!("{key}_url")): url, "ref_name": format!("{kind}{}", index + 1)})
  }).collect();
  payload[format!("{key}_references")] = Value::Array(items);
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::router_video_model::RouterVideoModel;
  use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
  use crate::test_helpers::get_fal_client;

  #[tokio::test]
  #[ignore = "Requires fal credentials and submits a paid generation"]
  async fn submit_short_text_video() {
    let builder = GenerateVideoRequestBuilder {
      provider: RouterProvider::Fal,
      model: RouterVideoModel::PixVerseV7,
      prompt: Some("Rain falling on a garden pond".to_owned()),
      duration_seconds: Some(3),
      ..Default::default()
    };
    let VideoGenerationDraftOrRequest::Request(request) = builder.build2().unwrap() else { panic!() };
    assert!(matches!(request.send_request(&get_fal_client()).await.unwrap(), GenerateVideoResponse::Fal(_)));
  }
}

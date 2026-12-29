use std::sync::Arc;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::HappyWanOperation;
use serde_json::{json, Value};

use crate::api::audio_list_ref::AudioListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::image_ref::ImageRef;
use crate::api::video_list_ref::VideoListRef;
use crate::client::router_client::RouterClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::client_error::ClientError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::generate_video_response::{FalVideoResponsePayload, GenerateVideoResponse};
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

use super::happy_wan_1p0::HappyWanSettings;

#[derive(Clone, Debug)]
pub struct HappyWanPrimeRequest {
  settings: HappyWanSettings,
  endpoint: &'static str,
  payload: Value,
}

impl HappyWanPrimeRequest {
  pub(super) fn new(builder: GenerateVideoRequestBuilder, settings: HappyWanSettings) -> Result<Self, ArtcraftRouterError> {
    let prompt = builder.prompt.filter(|value| !value.trim().is_empty())
      .ok_or_else(|| ArtcraftRouterError::InvalidInput("HappyWan Prime requires a prompt".to_owned()))?;
    let urls_required = || ClientError::FalOnlySupportsUrls;
    let images = match builder.reference_images {
      Some(ImageListRef::Urls(urls)) => urls,
      Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(urls_required().into()),
      _ => Vec::new(),
    };
    let mut videos = match builder.reference_videos {
      Some(VideoListRef::Urls(urls)) => urls,
      Some(VideoListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(urls_required().into()),
      _ => Vec::new(),
    };
    let audio = match builder.reference_audio {
      Some(AudioListRef::Urls(urls)) => urls,
      Some(AudioListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(urls_required().into()),
      _ => Vec::new(),
    };

    let mut payload = json!({
      "prompt": prompt,
      "resolution": settings.provider_resolution,
      "audio": settings.generate_audio,
    });
    let endpoint = if let Some(operation) = settings.operation {
      let source = videos.first().ok_or_else(|| ArtcraftRouterError::InvalidInput("HappyWan Prime requires a source video".to_owned()))?;
      payload["video_url"] = json!(source);
      videos.remove(0);
      match operation {
        HappyWanOperation::Edit => "alibaba/happy-wan/prime/edit-video",
        HappyWanOperation::Extend => {
          payload["duration"] = json!(settings.duration_seconds);
          "alibaba/happy-wan/prime/extend-video"
        },
      }
    } else {
      payload["duration"] = json!(settings.duration_seconds);
      payload["aspect_ratio"] = json!(settings.provider_aspect_ratio);
      if builder.start_frame.is_some() || builder.end_frame.is_some() {
        for (field, frame) in [("start_image_url", builder.start_frame), ("end_image_url", builder.end_frame)] {
          match frame {
            Some(ImageRef::Url(url)) => payload[field] = json!(url),
            Some(ImageRef::MediaFileToken(_)) => return Err(urls_required().into()),
            None => (),
          }
        }
        "alibaba/happy-wan/prime/image-to-video"
      } else if !images.is_empty() || !videos.is_empty() || !audio.is_empty() {
        "alibaba/happy-wan/prime/reference-to-video"
      } else {
        "alibaba/happy-wan/prime/text-to-video"
      }
    };
    for (field, urls) in [
      ("reference_image_urls", images),
      ("reference_video_urls", videos),
      ("reference_audio_urls", audio),
    ] {
      if !urls.is_empty() {
        payload[field] = json!(urls);
      }
    }
    Ok(Self { settings, endpoint, payload })
  }

  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    let mut estimate = self.settings.estimate_supplier_cost();
    estimate.failures_are_refunded = None;
    estimate
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    let response = client.get_fal_client_ref()?.submit(self.endpoint, &self.payload).await?;
    Ok(GenerateVideoResponse::Fal(FalVideoResponsePayload {
      request_id: response.request_id,
      gateway_request_id: response.gateway_request_id,
      maybe_status_url: response.status_url,
      maybe_response_url: response.response_url,
      maybe_outbound_request: Some(Arc::new(self.payload.clone())),
    }))
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::router_provider::RouterProvider;
  use crate::api::router_video_model::RouterVideoModel;
  use crate::generate::generate_video::providers::happy_wan_1p0::{
    set_measured_reference_video_durations, HappyWanTransform,
  };

  fn base() -> GenerateVideoRequestBuilder {
    GenerateVideoRequestBuilder {
      model: RouterVideoModel::HappyWanPrime,
      provider: RouterProvider::Fal,
      prompt: Some("Follow the motion in Video 1".to_owned()),
      ..Default::default()
    }
  }

  #[test]
  fn uses_the_documented_reference_fields_and_distinct_input_rate() {
    let builder = GenerateVideoRequestBuilder {
      reference_images: Some(ImageListRef::Urls(vec!["https://example.com/storyboard.jpg".into()])),
      reference_videos: Some(VideoListRef::Urls(vec!["https://example.com/source.mp4".into()])),
      reference_audio: Some(AudioListRef::Urls(vec!["https://example.com/source.wav".into()])),
      total_reference_video_input_seconds: Some(5),
      total_reference_video_input_millis: Some(5_250),
      ..base()
    };
    let settings = HappyWanSettings::from_builder(&builder).unwrap();
    assert_eq!(settings.retail_credits(), 132);
    let route = HappyWanPrimeRequest::new(builder, settings).unwrap();
    assert_eq!(route.endpoint, "alibaba/happy-wan/prime/reference-to-video");
    assert!(route.payload["reference_image_urls"].is_array());
    assert!(route.payload["reference_video_urls"].is_array());
    assert!(route.payload["reference_audio_urls"].is_array());
  }

  #[test]
  fn edit_and_extend_keep_source_order_and_price_all_input_videos() {
    for (operation, endpoint, charged) in [
      (HappyWanOperation::Edit, "alibaba/happy-wan/prime/edit-video", 306),
      (HappyWanOperation::Extend, "alibaba/happy-wan/prime/extend-video", 226),
    ] {
      let mut builder = GenerateVideoRequestBuilder {
        reference_videos: Some(VideoListRef::Urls(vec![
          "https://example.com/source.mp4".into(),
          "https://example.com/reference.mp4".into(),
        ])),
        happy_wan_transform: Some(HappyWanTransform { operation, source_duration_millis: None }),
        duration_seconds: (operation == HappyWanOperation::Extend).then_some(5),
        ..base()
      };
      set_measured_reference_video_durations(&mut builder, &[Some(10_000), Some(5_000)]).unwrap();
      let settings = HappyWanSettings::from_builder(&builder).unwrap();
      assert_eq!(settings.retail_credits(), charged);
      let route = HappyWanPrimeRequest::new(builder, settings).unwrap();
      assert_eq!(route.endpoint, endpoint);
      assert_eq!(route.payload["video_url"], "https://example.com/source.mp4");
      assert_eq!(route.payload["reference_video_urls"], json!(["https://example.com/reference.mp4"]));
      assert!(route.payload.get("aspect_ratio").is_none());
      assert_eq!(route.payload.get("duration"), (operation == HappyWanOperation::Extend).then(|| json!(5)).as_ref());
    }
  }
}

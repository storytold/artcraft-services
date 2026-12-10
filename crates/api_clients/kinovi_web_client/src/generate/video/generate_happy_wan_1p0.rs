use serde_derive::Serialize;

use crate::creds::kinovi_web_session::KinoviWebSession;
use crate::error::kinovi_web_error::KinoviWebError;
use crate::requests::workflow_run_task::workflow_run_task::{
  workflow_run_task_custom, WorkflowRunTaskCustomArgs, WorkflowRunTaskResponse,
};

const BUSINESS_TYPE: &str = "happywan-video-generation";

#[derive(Clone, Debug)]
pub struct GenerateHappyWan1p0Request {
  pub prompt: String,
  pub aspect_ratio: &'static str,
  pub output_resolution: &'static str,
  pub duration_seconds: u16,
  pub generate_audio: bool,
  pub input: HappyWanInput,
}

#[derive(Clone, Debug)]
pub enum HappyWanInput {
  Text,
  Keyframes(Vec<String>),
  References {
    image_urls: Option<Vec<String>>,
    video_urls: Option<Vec<String>>,
    audio_urls: Option<Vec<String>>,
  },
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct HappyWanWebParams<'a> {
  model: &'static str,
  content_mode: &'static str,
  face_blur_mode: &'static str,
  prompt: &'a str,
  aspect_ratio: &'static str,
  output_resolution: &'static str,
  duration: String,
  audio: bool,
  #[serde(rename = "imageUrls", skip_serializing_if = "Option::is_none")]
  maybe_image_urls: Option<&'a [String]>,
  #[serde(rename = "videoUrls", skip_serializing_if = "Option::is_none")]
  maybe_video_urls: Option<&'a [String]>,
  #[serde(rename = "audioUrls", skip_serializing_if = "Option::is_none")]
  maybe_audio_urls: Option<&'a [String]>,
}

impl GenerateHappyWan1p0Request {
  fn web_params(&self) -> HappyWanWebParams<'_> {
    let (model, image_urls, video_urls, audio_urls) = match &self.input {
      HappyWanInput::Text => ("happywan-text-to-video", None, None, None),
      HappyWanInput::Keyframes(urls) => ("happywan-image-to-video", Some(urls.as_slice()), None, None),
      HappyWanInput::References { image_urls, video_urls, audio_urls } => (
        "happywan-ref-to-video", image_urls.as_deref(), video_urls.as_deref(), audio_urls.as_deref(),
      ),
    };
    HappyWanWebParams {
      model,
      content_mode: "normal",
      face_blur_mode: "off",
      prompt: &self.prompt,
      aspect_ratio: self.aspect_ratio,
      output_resolution: self.output_resolution,
      duration: format!("{}s", self.duration_seconds),
      audio: self.generate_audio,
      maybe_image_urls: image_urls,
      maybe_video_urls: video_urls,
      maybe_audio_urls: audio_urls,
    }
  }
}

pub async fn generate_happy_wan_1p0(
  request: &GenerateHappyWan1p0Request,
  session: &KinoviWebSession,
) -> Result<WorkflowRunTaskResponse, KinoviWebError> {
  workflow_run_task_custom(WorkflowRunTaskCustomArgs {
    business_type: BUSINESS_TYPE,
    api_params: request.web_params(),
    session,
    host_override: None,
  }).await
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn happy_wan_web_params_keep_keyframes_in_order() {
    let mut request = GenerateHappyWan1p0Request {
      prompt: "A lake at dawn".to_owned(),
      aspect_ratio: "16:9",
      output_resolution: "720p",
      duration_seconds: 45,
      generate_audio: false,
      input: HappyWanInput::Text,
    };
    let text = serde_json::to_value(request.web_params()).unwrap();
    assert_eq!(text["model"], "happywan-text-to-video");
    assert!(text.get("imageUrls").is_none());

    let frames = vec!["https://example.com/start.png".to_owned(), "https://example.com/end.png".to_owned()];
    request.input = HappyWanInput::Keyframes(frames.clone());
    let keyframe = serde_json::to_value(request.web_params()).unwrap();
    assert_eq!(keyframe["model"], "happywan-image-to-video");
    assert!(keyframe.get("mode").is_none());
    assert!(keyframe.get("uploadedUrls").is_none());
    assert_eq!(keyframe["imageUrls"], serde_json::json!(frames));
    assert_eq!(keyframe["duration"], "45s");
    assert_eq!(keyframe["audio"], false);
  }

  #[test]
  fn happy_wan_web_params_send_reference_media_to_the_dedicated_model() {
    let mut request = GenerateHappyWan1p0Request {
      prompt: "Match the rhythm of the reference audio".to_owned(),
      aspect_ratio: "16:9",
      output_resolution: "720p",
      duration_seconds: 5,
      generate_audio: true,
      input: HappyWanInput::References {
        image_urls: None,
        video_urls: Some(vec!["https://example.com/first.mp4".into(), "https://example.com/second.mov".into()]),
        audio_urls: Some(vec!["https://example.com/reference.wav".into()]),
      },
    };
    let params = serde_json::to_value(request.web_params()).unwrap();
    assert_eq!(params["model"], "happywan-ref-to-video");
    assert_eq!(params["videoUrls"], serde_json::json!(["https://example.com/first.mp4", "https://example.com/second.mov"]));
    assert_eq!(params["audioUrls"], serde_json::json!(["https://example.com/reference.wav"]));
    for field in ["mode", "imageUrls", "frameUrls", "uploadedUrls"] {
      assert!(params.get(field).is_none(), "{field} must be absent");
    }

    request.input = HappyWanInput::References {
      image_urls: Some(vec!["https://example.com/reference.png".into()]),
      video_urls: None,
      audio_urls: None,
    };
    let params = serde_json::to_value(request.web_params()).unwrap();
    assert_eq!(params["model"], "happywan-ref-to-video");
    assert_eq!(params["imageUrls"], serde_json::json!(["https://example.com/reference.png"]));
    assert!(params.get("videoUrls").is_none() && params.get("audioUrls").is_none());
  }
}

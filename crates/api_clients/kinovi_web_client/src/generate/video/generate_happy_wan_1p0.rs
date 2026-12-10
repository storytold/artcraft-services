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
  pub uploaded_keyframes: Vec<String>,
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
  #[serde(skip_serializing_if = "Option::is_none")]
  mode: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  uploaded_urls: Option<&'a [String]>,
}

impl GenerateHappyWan1p0Request {
  fn web_params(&self) -> HappyWanWebParams<'_> {
    let keyframe = !self.uploaded_keyframes.is_empty();
    HappyWanWebParams {
      model: if keyframe { "happywan-image-to-video" } else { "happywan-text-to-video" },
      content_mode: "normal",
      face_blur_mode: "off",
      prompt: &self.prompt,
      aspect_ratio: self.aspect_ratio,
      output_resolution: self.output_resolution,
      duration: format!("{}s", self.duration_seconds),
      audio: self.generate_audio,
      mode: keyframe.then_some("keyframe"),
      uploaded_urls: keyframe.then_some(self.uploaded_keyframes.as_slice()),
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
      uploaded_keyframes: vec![],
    };
    let text = serde_json::to_value(request.web_params()).unwrap();
    assert_eq!(text["model"], "happywan-text-to-video");
    assert!(text.get("uploadedUrls").is_none());

    request.uploaded_keyframes = vec!["https://example.com/start.png".into(), "https://example.com/end.png".into()];
    let keyframe = serde_json::to_value(request.web_params()).unwrap();
    assert_eq!(keyframe["model"], "happywan-image-to-video");
    assert_eq!(keyframe["mode"], "keyframe");
    assert_eq!(keyframe["uploadedUrls"], serde_json::json!(request.uploaded_keyframes));
    assert_eq!(keyframe["duration"], "45s");
    assert_eq!(keyframe["audio"], false);
  }
}

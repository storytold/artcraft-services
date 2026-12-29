use serde_derive::Serialize;

use crate::{
  creds::kinovi_web_session::KinoviWebSession,
  error::kinovi_web_error::KinoviWebError,
  requests::workflow_run_task::workflow_run_task::{workflow_run_task_custom, WorkflowRunTaskCustomArgs, WorkflowRunTaskResponse},
};

const GENERATION_WORKFLOW: &str = "kling-45-generation";
const REFERENCE_WORKFLOW: &str = "kling-45-reference-generation";

#[derive(Clone, Debug)]
pub struct GenerateKling4p5Request {
  pub prompt: String,
  pub duration_seconds: u16,
  pub resolution: Kling4p5Resolution,
  pub input: Kling4p5Input,
}

#[derive(Clone, Copy, Debug, Serialize)]
pub enum Kling4p5Resolution {
  #[serde(rename = "480p")]
  FourEightyP,
  #[serde(rename = "1080p")]
  TenEightyP,
}

#[derive(Clone, Debug)]
pub enum Kling4p5Input {
  Text { aspect_ratio: &'static str },
  Keyframes { first: String, last: Option<String> },
  References { image_urls: Vec<String>, aspect_ratio: &'static str },
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct Kling4p5WebParams<'a> {
  model: &'static str,
  prompt: &'a str,
  duration: u16,
  resolution: Kling4p5Resolution,
  #[serde(skip_serializing_if = "Option::is_none")]
  aspect_ratio: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  image_urls: Option<Vec<&'a str>>,
}

pub async fn generate_kling_4p5(request: &GenerateKling4p5Request, session: &KinoviWebSession) -> Result<WorkflowRunTaskResponse, KinoviWebError> {
  let (business_type, api_params) = request.workflow();
  workflow_run_task_custom(WorkflowRunTaskCustomArgs { business_type, api_params, session, host_override: None }).await
}

impl GenerateKling4p5Request {
  fn workflow(&self) -> (&'static str, Kling4p5WebParams<'_>) {
    let (business_type, model, aspect_ratio, image_urls) = match &self.input {
      Kling4p5Input::Text { aspect_ratio } => (GENERATION_WORKFLOW, "kling-4.5/text-to-video", Some(*aspect_ratio), None),
      Kling4p5Input::Keyframes { first, last } => (GENERATION_WORKFLOW, "kling-4.5/image-to-video", None, Some(std::iter::once(first.as_str()).chain(last.as_deref()).collect())),
      Kling4p5Input::References { image_urls, aspect_ratio } => (REFERENCE_WORKFLOW, "kling-4.5/reference-to-video", Some(*aspect_ratio), Some(image_urls.iter().map(String::as_str).collect())),
    };

    (business_type, Kling4p5WebParams { model, prompt: &self.prompt, duration: self.duration_seconds, resolution: self.resolution, aspect_ratio, image_urls })
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use serde_json::{json, to_value};

  #[test]
  fn text_uses_the_standard_workflow_and_explicit_resolution() {
    let request = GenerateKling4p5Request { prompt: "A red kite circles the pier".to_owned(), duration_seconds: 4, resolution: Kling4p5Resolution::FourEightyP, input: Kling4p5Input::Text { aspect_ratio: "21:9" } };
    let (workflow, params) = request.workflow();
    assert_eq!(workflow, "kling-45-generation");
    assert_eq!(
      to_value(params).unwrap(),
      json!({
        "model": "kling-4.5/text-to-video",
        "prompt": "A red kite circles the pier",
        "duration": 4,
        "resolution": "480p",
        "aspectRatio": "21:9",
      })
    );
  }

  #[test]
  fn keyframes_preserve_order_and_follow_the_first_frame_ratio() {
    for last in [None, Some("last.png".to_owned())] {
      let request = GenerateKling4p5Request { prompt: "Fly toward the lighthouse".to_owned(), duration_seconds: 45, resolution: Kling4p5Resolution::TenEightyP, input: Kling4p5Input::Keyframes { first: "first.png".to_owned(), last: last.clone() } };
      let (workflow, params) = request.workflow();
      assert_eq!(workflow, "kling-45-generation");
      assert_eq!(
        to_value(params).unwrap(),
        json!({
          "model": "kling-4.5/image-to-video",
          "prompt": "Fly toward the lighthouse",
          "duration": 45,
          "resolution": "1080p",
          "imageUrls": std::iter::once("first.png").chain(last.as_deref()).collect::<Vec<_>>(),
        })
      );
    }
  }

  #[test]
  fn image_references_use_their_own_workflow() {
    let request = GenerateKling4p5Request { prompt: "Put the subject from image one in image two".to_owned(), duration_seconds: 10, resolution: Kling4p5Resolution::TenEightyP, input: Kling4p5Input::References { image_urls: vec!["subject.png".to_owned(), "location.png".to_owned()], aspect_ratio: "4:3" } };
    let (workflow, params) = request.workflow();
    assert_eq!(workflow, "kling-45-reference-generation");
    assert_eq!(
      to_value(params).unwrap(),
      json!({
        "model": "kling-4.5/reference-to-video",
        "prompt": "Put the subject from image one in image two",
        "duration": 10,
        "resolution": "1080p",
        "aspectRatio": "4:3",
        "imageUrls": ["subject.png", "location.png"],
      })
    );
  }
}

use serde_derive::Serialize;

use crate::{
  creds::kinovi_web_session::KinoviWebSession,
  error::kinovi_web_error::KinoviWebError,
  requests::workflow_run_task::workflow_run_task::{
    workflow_run_task_custom, WorkflowRunTaskCustomArgs, WorkflowRunTaskResponse,
  },
};

const BUSINESS_TYPE: &str = "magi-2-generation";

#[derive(Clone, Debug)]
pub struct GenerateMagi2Request {
  pub prompt: String,
  pub aspect_ratio: &'static str,
  pub duration_seconds: u16,
  pub generate_audio: bool,
  pub input: Magi2Input,
}

#[derive(Clone, Debug)]
pub enum Magi2Input {
  Text,
  Keyframes { first: String, last: Option<String> },
  References {
    image_urls: Option<Vec<String>>,
    video_urls: Option<Vec<String>>,
    audio_urls: Option<Vec<String>>,
  },
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct Magi2WebParams<'a> {
  model: &'static str,
  prompt: &'a str,
  duration: u16,
  generate_audio: bool,
  #[serde(skip_serializing_if = "Option::is_none")]
  aspect_ratio: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  image_urls: Option<Vec<&'a str>>,
  #[serde(skip_serializing_if = "Option::is_none")]
  video_urls: Option<&'a [String]>,
  #[serde(skip_serializing_if = "Option::is_none")]
  audio_urls: Option<&'a [String]>,
}

pub async fn generate_magi_2(
  request: &GenerateMagi2Request,
  session: &KinoviWebSession,
) -> Result<WorkflowRunTaskResponse, KinoviWebError> {
  workflow_run_task_custom(WorkflowRunTaskCustomArgs {
    business_type: BUSINESS_TYPE,
    api_params: request.web_params(),
    session,
    host_override: None,
  }).await
}

impl GenerateMagi2Request {
  fn web_params(&self) -> Magi2WebParams<'_> {
    let mut params = Magi2WebParams {
      model: "magi-2/text-to-video",
      prompt: &self.prompt,
      duration: self.duration_seconds,
      generate_audio: self.generate_audio,
      aspect_ratio: Some(self.aspect_ratio),
      image_urls: None,
      video_urls: None,
      audio_urls: None,
    };

    match &self.input {
      Magi2Input::Text => {}
      Magi2Input::Keyframes { first, last } => {
        params.model = "magi-2/image-to-video";
        params.image_urls = Some(std::iter::once(first.as_str()).chain(last.as_deref()).collect());
        // With one frame, Studio follows the aspect ratio of the image.
        params.aspect_ratio = last.as_ref().map(|_| self.aspect_ratio);
      }
      Magi2Input::References { image_urls, video_urls, audio_urls } => {
        params.model = "magi-2/reference-to-video";
        params.image_urls = image_urls.as_ref().map(|images| images.iter().map(String::as_str).collect());
        params.video_urls = video_urls.as_deref();
        params.audio_urls = audio_urls.as_deref();
      }
    }

    params
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use serde_json::{json, to_value};

  #[test]
  fn text_and_keyframe_payloads_match_studio() {
    let mut request = GenerateMagi2Request {
      prompt: "Pull back slowly".to_owned(),
      aspect_ratio: "4:3",
      duration_seconds: 12,
      generate_audio: false,
      input: Magi2Input::Text,
    };
    assert_eq!(to_value(request.web_params()).unwrap(), json!({
      "model": "magi-2/text-to-video",
      "prompt": "Pull back slowly",
      "aspectRatio": "4:3",
      "duration": 12,
      "generateAudio": false,
    }));

    for last in [None, Some("last.png".to_owned())] {
      let expected_urls: Vec<_> = std::iter::once("first.png").chain(last.as_deref()).collect();
      request.input = Magi2Input::Keyframes { first: "first.png".to_owned(), last: last.clone() };
      let keyframes = to_value(request.web_params()).unwrap();
      assert_eq!(keyframes["model"], "magi-2/image-to-video");
      assert_eq!(keyframes["imageUrls"], json!(expected_urls));
      assert_eq!(keyframes["aspectRatio"].as_str(), last.as_ref().map(|_| "4:3"));
    }
  }

  #[test]
  fn omni_payload_sends_all_reference_types_in_order() {
    let request = GenerateMagi2Request {
      prompt: "Use Image 1 and the motion from Video 1".to_owned(),
      aspect_ratio: "21:9",
      duration_seconds: 5,
      generate_audio: true,
      input: Magi2Input::References {
        image_urls: Some(vec!["first.png".to_owned(), "second.png".to_owned()]),
        video_urls: Some(vec!["motion.mp4".to_owned()]),
        audio_urls: Some(vec!["voice.wav".to_owned()]),
      },
    };
    assert_eq!(to_value(request.web_params()).unwrap(), json!({
      "model": "magi-2/reference-to-video",
      "prompt": "Use Image 1 and the motion from Video 1",
      "aspectRatio": "21:9",
      "duration": 5,
      "generateAudio": true,
      "imageUrls": ["first.png", "second.png"],
      "videoUrls": ["motion.mp4"],
      "audioUrls": ["voice.wav"],
    }));
  }
}

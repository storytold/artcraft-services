use serde_derive::Serialize;

use crate::{
  creds::kinovi_web_session::KinoviWebSession,
  error::kinovi_web_error::KinoviWebError,
  requests::workflow_run_task::workflow_run_task::{
    workflow_run_task_custom, WorkflowRunTaskCustomArgs, WorkflowRunTaskResponse,
  },
};

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Seedance2p6Variant {
  Standard,
  Flash,
}

impl Seedance2p6Variant {
  fn business_type(self) -> &'static str {
    match self {
      Self::Standard => "seedance26-video-generation",
      Self::Flash => "seedance26-flash-video-generation",
    }
  }

  fn model(self, input: &Seedance2p6Input) -> &'static str {
    match (self, input) {
      (Self::Standard, Seedance2p6Input::Text) => "seedance2-6-text-to-video",
      (Self::Standard, Seedance2p6Input::Keyframes { .. }) => "seedance2-6-image-to-video",
      (Self::Standard, Seedance2p6Input::References { .. }) => "seedance2-6-ref-to-video",
      (Self::Flash, Seedance2p6Input::Text) => "seedance2-6-flash-text-to-video",
      (Self::Flash, Seedance2p6Input::Keyframes { .. }) => "seedance2-6-flash-image-to-video",
      (Self::Flash, Seedance2p6Input::References { .. }) => "seedance2-6-flash-ref-to-video",
    }
  }
}

#[derive(Clone, Debug)]
pub struct GenerateSeedance2p6Request {
  pub variant: Seedance2p6Variant,
  pub prompt: String,
  pub aspect_ratio: &'static str,
  pub duration_seconds: u16,
  pub generate_audio: bool,
  pub output_resolution: &'static str,
  pub high_bitrate: bool,
  pub mov_output: bool,
  pub input: Seedance2p6Input,
}

#[derive(Clone, Debug)]
pub enum Seedance2p6Input {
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
struct Seedance2p6WebParams<'a> {
  model: &'static str,
  prompt: &'a str,
  duration: String,
  output_resolution: &'static str,
  content_mode: &'static str,
  #[serde(rename = "generate_audio", skip_serializing_if = "Option::is_none")]
  generate_audio: Option<bool>,
  #[serde(rename = "bitrate_mode", skip_serializing_if = "Option::is_none")]
  bitrate_mode: Option<&'static str>,
  #[serde(rename = "output_format", skip_serializing_if = "Option::is_none")]
  output_format: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  aspect_ratio: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  image_urls: Option<Vec<&'a str>>,
  #[serde(skip_serializing_if = "Option::is_none")]
  video_urls: Option<&'a [String]>,
  #[serde(skip_serializing_if = "Option::is_none")]
  audio_urls: Option<&'a [String]>,
}

pub async fn generate_seedance_2p6(
  request: &GenerateSeedance2p6Request,
  session: &KinoviWebSession,
) -> Result<WorkflowRunTaskResponse, KinoviWebError> {
  workflow_run_task_custom(WorkflowRunTaskCustomArgs {
    business_type: request.variant.business_type(),
    api_params: request.web_params(),
    session,
    host_override: None,
  }).await
}

impl GenerateSeedance2p6Request {
  fn web_params(&self) -> Seedance2p6WebParams<'_> {
    let mut params = Seedance2p6WebParams {
      model: self.variant.model(&self.input),
      prompt: &self.prompt,
      duration: format!("{}s", self.duration_seconds),
      output_resolution: self.output_resolution,
      content_mode: "normal",
      generate_audio: (!self.generate_audio).then_some(false),
      bitrate_mode: self.high_bitrate.then_some("high"),
      output_format: self.mov_output.then_some("mov"),
      aspect_ratio: Some(self.aspect_ratio),
      image_urls: None,
      video_urls: None,
      audio_urls: None,
    };

    match &self.input {
      Seedance2p6Input::Text => {}
      Seedance2p6Input::Keyframes { first, last } => {
        params.image_urls = Some(std::iter::once(first.as_str()).chain(last.as_deref()).collect());
        // Studio derives the aspect ratio from the first frame.
        params.aspect_ratio = None;
      }
      Seedance2p6Input::References { image_urls, video_urls, audio_urls } => {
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

  fn text_request() -> GenerateSeedance2p6Request {
    GenerateSeedance2p6Request {
      variant: Seedance2p6Variant::Standard,
      prompt: "Track the subject".to_owned(),
      aspect_ratio: "16:9",
      duration_seconds: 5,
      output_resolution: "720p",
      generate_audio: true,
      high_bitrate: false,
      mov_output: false,
      input: Seedance2p6Input::Text,
    }
  }

  #[test]
  fn text_uses_the_mode_specific_studio_alias() {
    assert_eq!(to_value(text_request().web_params()).unwrap(), json!({
      "model": "seedance2-6-text-to-video",
      "prompt": "Track the subject",
      "duration": "5s",
      "outputResolution": "720p",
      "contentMode": "normal",
      "aspectRatio": "16:9",
    }));
  }

  #[test]
  fn flash_uses_its_own_workflow_and_mode_aliases() {
    let mut request = GenerateSeedance2p6Request {
      variant: Seedance2p6Variant::Flash,
      ..text_request()
    };
    assert_eq!(request.variant.business_type(), "seedance26-flash-video-generation");

    for (input, alias) in [
      (Seedance2p6Input::Text, "seedance2-6-flash-text-to-video"),
      (Seedance2p6Input::Keyframes { first: "first.png".to_owned(), last: None }, "seedance2-6-flash-image-to-video"),
      (Seedance2p6Input::References {
        image_urls: None,
        video_urls: None,
        audio_urls: Some(vec!["track.wav".to_owned()]),
      }, "seedance2-6-flash-ref-to-video"),
    ] {
      request.input = input;
      let params = to_value(request.web_params()).unwrap();
      assert_eq!(params["model"], alias);
      assert!(params.get("mode").is_none());
    }
  }

  #[test]
  fn keyframes_follow_the_first_frame_and_keep_input_order() {
    for last in [None, Some("last.png".to_owned())] {
      let image_urls: Vec<_> = std::iter::once("first.png").chain(last.as_deref()).collect();
      let request = GenerateSeedance2p6Request {
        input: Seedance2p6Input::Keyframes { first: "first.png".to_owned(), last: last.clone() },
        ..text_request()
      };
      assert_eq!(to_value(request.web_params()).unwrap(), json!({
        "model": "seedance2-6-image-to-video",
        "prompt": "Track the subject",
        "duration": "5s",
        "outputResolution": "720p",
        "contentMode": "normal",
        "imageUrls": image_urls,
      }));
    }
  }

  #[test]
  fn omni_passes_separate_media_lists_and_requested_output_settings() {
    let request = GenerateSeedance2p6Request {
      output_resolution: "4k",
      generate_audio: false,
      high_bitrate: true,
      mov_output: true,
      input: Seedance2p6Input::References {
        image_urls: Some(vec!["first.png".to_owned(), "second.png".to_owned()]),
        video_urls: Some(vec!["motion.mp4".to_owned()]),
        audio_urls: Some(vec!["track.wav".to_owned()]),
      },
      ..text_request()
    };
    assert_eq!(to_value(request.web_params()).unwrap(), json!({
      "model": "seedance2-6-ref-to-video",
      "prompt": "Track the subject",
      "duration": "5s",
      "outputResolution": "4k",
      "contentMode": "normal",
      "aspectRatio": "16:9",
      "imageUrls": ["first.png", "second.png"],
      "videoUrls": ["motion.mp4"],
      "audioUrls": ["track.wav"],
      "generate_audio": false,
      "bitrate_mode": "high",
      "output_format": "mov",
    }));
  }
}

use serde_derive::Serialize;

use crate::creds::kinovi_web_session::KinoviWebSession;
use crate::error::kinovi_web_error::KinoviWebError;
use crate::requests::workflow_run_task::workflow_run_task::{workflow_run_task_custom, WorkflowRunTaskCustomArgs, WorkflowRunTaskResponse};

const BUSINESS_TYPE: &str = "minimax-h3-sg-generation";

#[derive(Clone, Debug)]
pub struct GenerateMinimaxH3Request {
  pub prompt: String,
  pub duration_seconds: u16,
  pub resolution: MinimaxH3Resolution,
  pub input: MinimaxH3Input,
}

#[derive(Clone, Copy, Debug, Serialize)]
pub enum MinimaxH3Resolution {
  #[serde(rename = "768p")]
  SevenSixtyEightP,
  #[serde(rename = "2k")]
  TwoK,
}

#[derive(Clone, Debug)]
pub enum MinimaxH3Input {
  Text { aspect_ratio: Option<&'static str> },
  Keyframes { first: String, last: Option<String> },
  References { aspect_ratio: Option<&'static str>, image_urls: Option<Vec<String>>, video_urls: Option<Vec<String>>, audio_urls: Option<Vec<String>> },
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct MinimaxH3WebParams<'a> {
  model: &'static str,
  prompt: &'a str,
  duration: u16,
  resolution: MinimaxH3Resolution,
  #[serde(skip_serializing_if = "Option::is_none")]
  aspect_ratio: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  image_urls: Option<Vec<&'a str>>,
  #[serde(skip_serializing_if = "Option::is_none")]
  video_urls: Option<&'a [String]>,
  #[serde(skip_serializing_if = "Option::is_none")]
  audio_urls: Option<&'a [String]>,
}

pub async fn generate_minimax_h3(request: &GenerateMinimaxH3Request, session: &KinoviWebSession) -> Result<WorkflowRunTaskResponse, KinoviWebError> {
  workflow_run_task_custom(WorkflowRunTaskCustomArgs { business_type: BUSINESS_TYPE, api_params: request.web_params(), session, host_override: None }).await
}

impl GenerateMinimaxH3Request {
  fn web_params(&self) -> MinimaxH3WebParams<'_> {
    let mut params = MinimaxH3WebParams { model: "minimax-h3-text-to-video", prompt: &self.prompt, duration: self.duration_seconds, resolution: self.resolution, aspect_ratio: None, image_urls: None, video_urls: None, audio_urls: None };
    match &self.input {
      MinimaxH3Input::Text { aspect_ratio } => {
        params.aspect_ratio = *aspect_ratio;
      },
      MinimaxH3Input::Keyframes { first, last } => {
        params.model = "minimax-h3-image-to-video";
        params.image_urls = Some(std::iter::once(first.as_str()).chain(last.as_deref()).collect());
      },
      MinimaxH3Input::References { aspect_ratio, image_urls, video_urls, audio_urls } => {
        params.model = "minimax-h3-reference-to-video";
        params.aspect_ratio = *aspect_ratio;
        params.image_urls = image_urls.as_ref().map(|urls| urls.iter().map(String::as_str).collect());
        params.video_urls = video_urls.as_deref();
        params.audio_urls = audio_urls.as_deref();
      },
    }
    params
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use serde_json::{json, to_value};

  #[test]
  fn sends_text_and_ordered_keyframes_using_the_standard_workflow_models() {
    let mut request = GenerateMinimaxH3Request { prompt: "Orbit the lighthouse".to_owned(), duration_seconds: 5, resolution: MinimaxH3Resolution::TwoK, input: MinimaxH3Input::Text { aspect_ratio: Some("21:9") } };
    assert_eq!(
      to_value(request.web_params()).unwrap(),
      json!({
        "model": "minimax-h3-text-to-video",
        "prompt": "Orbit the lighthouse",
        "duration": 5,
        "resolution": "2k",
        "aspectRatio": "21:9",
      })
    );

    for last in [None, Some("last.png".to_owned())] {
      request.input = MinimaxH3Input::Keyframes { first: "first.png".to_owned(), last: last.clone() };
      assert_eq!(
        to_value(request.web_params()).unwrap(),
        json!({
          "model": "minimax-h3-image-to-video",
          "prompt": "Orbit the lighthouse",
          "duration": 5,
          "resolution": "2k",
          "imageUrls": std::iter::once("first.png").chain(last.as_deref()).collect::<Vec<_>>(),
        })
      );
    }
  }

  #[test]
  fn sends_mixed_references_as_separate_lists() {
    let request = GenerateMinimaxH3Request { prompt: "Follow the reference".to_owned(), duration_seconds: 10, resolution: MinimaxH3Resolution::SevenSixtyEightP, input: MinimaxH3Input::References { aspect_ratio: Some("adaptive"), image_urls: Some(vec!["subject.png".to_owned()]), video_urls: Some(vec!["camera.mp4".to_owned()]), audio_urls: Some(vec!["sound.wav".to_owned()]) } };
    assert_eq!(
      to_value(request.web_params()).unwrap(),
      json!({
        "model": "minimax-h3-reference-to-video",
        "prompt": "Follow the reference",
        "duration": 10,
        "resolution": "768p",
        "aspectRatio": "adaptive",
        "imageUrls": ["subject.png"],
        "videoUrls": ["camera.mp4"],
        "audioUrls": ["sound.wav"],
      })
    );
  }

  #[tokio::test]
  #[ignore = "requires a real Kinovi session and incurs a provider charge"]
  async fn submit_standard_h3_text() -> errors::AnyhowResult<()> {
    let cookies = crate::test_utils::get_test_cookies::get_test_cookies()?;
    let session = KinoviWebSession::from_cookies_string(cookies);
    let request = GenerateMinimaxH3Request { prompt: "Clouds pass above an empty mountain trail".to_owned(), duration_seconds: 5, resolution: MinimaxH3Resolution::SevenSixtyEightP, input: MinimaxH3Input::Text { aspect_ratio: Some("16:9") } };
    let job = generate_minimax_h3(&request, &session).await?;
    assert!(!job.order_id.is_empty());
    Ok(())
  }
}

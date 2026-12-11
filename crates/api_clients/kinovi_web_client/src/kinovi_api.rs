use std::borrow::Cow;
use std::time::Duration;

use errors::AnyhowResult;
use serde_derive::{Deserialize, Serialize};
use url::Url;
use wreq::{Client, redirect::Policy};

use crate::requests::poll_orders::failure_reason::FailureReason;
use crate::requests::poll_orders::poll_orders::{MediaResult, OrderMediaType, OrderStatus, TaskStatus};

const API_ORIGIN: &str = "https://kinovi.ai";

/// Submits and polls video jobs via Kinovi’s bearer-token API.
#[derive(Clone)]
pub struct KinoviApiClient {
  http: Client,
  api_key: String,
  origin: Cow<'static, str>,
}

#[derive(Clone, Debug)]
pub enum Magi2Input<'a> {
  Text,
  Keyframes { first: &'a str, last: Option<&'a str> },
  References { images: Vec<&'a str>, videos: Vec<&'a str>, audio: Vec<&'a str> },
}

#[derive(Clone, Debug)]
pub struct Magi2Request<'a> {
  pub prompt: &'a str,
  pub aspect_ratio: &'static str,
  pub duration: u16,
  pub generate_audio: bool,
  pub input: Magi2Input<'a>,
}

#[derive(Serialize)]
struct CreateMagi2Task<'a> {
  model: &'static str,
  inputs: Magi2Inputs<'a>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Magi2Inputs<'a> {
  prompt: &'a str,
  duration: u16,
  generate_audio: bool,
  #[serde(skip_serializing_if = "Option::is_none")]
  aspect_ratio: Option<&'static str>,
  #[serde(skip_serializing_if = "Vec::is_empty")]
  image_urls: Vec<&'a str>,
  #[serde(skip_serializing_if = "Vec::is_empty")]
  video_urls: Vec<&'a str>,
  #[serde(skip_serializing_if = "Vec::is_empty")]
  audio_urls: Vec<&'a str>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct TaskCreated {
  task_id: String,
}

// Kinovi's model-specific examples also show the older response envelope.
#[derive(Deserialize)]
#[serde(untagged)]
enum ApiResponse<T> {
  Wrapped { code: u16, data: T },
  Direct(T),
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RecordInfo {
  task_id: String,
  status: Option<String>,
  state: Option<String>,
  output: Option<Vec<VideoOutput>>,
  result_json: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct LegacyVideoResult {
  result_urls: Vec<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct VideoOutput {
  url: String,
  width: Option<u32>,
  height: Option<u32>,
  media_type: String,
}

impl KinoviApiClient {
  pub fn new(api_key: String) -> AnyhowResult<Self> {
    if api_key.trim().is_empty() {
      return Err(errors::anyhow!("KINOVI_API_KEY is empty"));
    }
    let http = Client::builder().timeout(Duration::from_secs(12)).redirect(Policy::none()).build()?;
    Ok(Self { http, api_key, origin: Cow::Borrowed(API_ORIGIN) })
  }

  #[cfg(feature = "test-support")]
  pub fn for_local_test(port: u16) -> AnyhowResult<Self> {
    let mut client = Self::new("test-key".to_string())?;
    client.origin = Cow::Owned(format!("http://127.0.0.1:{port}"));
    Ok(client)
  }

  pub async fn create_magi_2_task(&self, request: Magi2Request<'_>) -> AnyhowResult<String> {
    let response: ApiResponse<TaskCreated> = self.http.post(format!("{}/api/v1/jobs/createTask", self.origin))
      .bearer_auth(&self.api_key)
      .json(&request.into_create_task())
      .send().await?.error_for_status()?.json().await?;
    let id = response.into_data()?.task_id;
    if id.is_empty() || id.len() > 64
      || !id.bytes().all(|ch| ch.is_ascii_alphanumeric() || matches!(ch, b'_' | b'-'))
    {
      return Err(errors::anyhow!("Kinovi returned an invalid task ID"));
    }
    Ok(id)
  }

  /// Adapt the terminal REST result to the existing Kinovi video finalizer.
  /// Only a reported terminal failure is eligible for the existing refund.
  pub async fn poll_task(&self, task_id: &str) -> AnyhowResult<Option<OrderStatus>> {
    let response: ApiResponse<RecordInfo> = self.http.get(format!("{}/api/v1/jobs/recordInfo", self.origin))
      .bearer_auth(&self.api_key)
      .query(&[("taskId", task_id)])
      .send().await?.error_for_status()?.json().await?;
    response.into_data()?.into_terminal_order(task_id)
  }
}

impl<T> ApiResponse<T> {
  fn into_data(self) -> AnyhowResult<T> {
    match self {
      Self::Wrapped { code: 200, data } | Self::Direct(data) => Ok(data),
      Self::Wrapped { code, .. } => Err(errors::anyhow!("Kinovi returned API code {code}")),
    }
  }
}

impl<'a> Magi2Request<'a> {
  fn into_create_task(self) -> CreateMagi2Task<'a> {
    let mut inputs = Magi2Inputs {
      prompt: self.prompt,
      duration: self.duration,
      generate_audio: self.generate_audio,
      aspect_ratio: Some(self.aspect_ratio),
      image_urls: Vec::new(),
      video_urls: Vec::new(),
      audio_urls: Vec::new(),
    };
    let model = match self.input {
      Magi2Input::Text => "magi-2/text-to-video",
      Magi2Input::Keyframes { first, last } => {
        inputs.image_urls = std::iter::once(first).chain(last).collect();
        // Kinovi follows the image's aspect ratio for single-keyframe inputs.
        inputs.aspect_ratio = last.map(|_| self.aspect_ratio);
        "magi-2/image-to-video"
      }
      Magi2Input::References { images, videos, audio } => {
        inputs.image_urls = images;
        inputs.video_urls = videos;
        inputs.audio_urls = audio;
        "magi-2/reference-to-video"
      }
    };
    CreateMagi2Task { model, inputs }
  }
}

impl RecordInfo {
  fn into_terminal_order(self, task_id: &str) -> AnyhowResult<Option<OrderStatus>> {
    if self.task_id != task_id {
      return Err(errors::anyhow!("Kinovi returned a different task ID"));
    }
    let (status, result, failure) = match self.status.as_deref().or(self.state.as_deref()) {
      Some("waiting" | "generating") => return Ok(None),
      Some("success") => {
        let video = self.video_output()?;
        (TaskStatus::Completed, Some(video), None)
      }
      Some("fail") => (
        TaskStatus::Failed,
        None,
        Some(FailureReason::from_reason("Kinovi reported that video generation failed")),
      ),
      _ => return Err(errors::anyhow!("Kinovi returned an unknown task status")),
    };
    Ok(Some(OrderStatus {
      order_id: self.task_id,
      task_status: status,
      result_url: result.as_ref().map(|video| video.url.clone()),
      results: result.into_iter().collect(),
      fail_reason: failure,
      created_at: String::new(),
      created_at_utc: None,
      media_type: Some(OrderMediaType::Video),
      total_credits: None,
    }))
  }

  fn video_output(&self) -> AnyhowResult<MediaResult> {
    let video = if let Some(outputs) = &self.output {
      outputs.iter().find(|output| {
        matches!(output.media_type.as_str(), "video/mp4" | "video/quicktime")
          && is_allowed_output_url(&output.url)
      }).map(|output| MediaResult {
        url: output.url.clone(),
        maybe_width: output.width,
        maybe_height: output.height,
      })
    } else if let Some(json) = &self.result_json {
      let result: LegacyVideoResult = serde_json::from_str(json)?;
      result.result_urls.into_iter().find(|url| is_allowed_output_url(url))
        .map(|url| MediaResult { url, maybe_width: None, maybe_height: None })
    } else {
      None
    };
    video.ok_or_else(|| errors::anyhow!("Kinovi success response has no supported video output"))
  }
}

fn is_allowed_output_url(raw: &str) -> bool {
  matches!(Url::parse(raw), Ok(url)
    if url.scheme() == "https" && url.port().is_none()
      && url.username().is_empty() && url.password().is_none()
      && matches!(url.host_str(), Some("static.kinovi.ai" | "static.seedance2-pro.com")))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn connects_each_magi_2_mode_to_its_documented_payload() {
    let request = |input| Magi2Request {
      prompt: "Pull back slowly",
      aspect_ratio: "4:3",
      duration: 12,
      generate_audio: false,
      input,
    };
    let text = serde_json::to_value(request(Magi2Input::Text).into_create_task()).unwrap();
    assert_eq!(text, serde_json::json!({
      "model": "magi-2/text-to-video",
      "inputs": {"prompt": "Pull back slowly", "aspectRatio": "4:3", "duration": 12, "generateAudio": false},
    }));
    for last in [None, Some("end.png")] {
      let keyframes = request(Magi2Input::Keyframes { first: "start.png", last });
      let keyframes = serde_json::to_value(keyframes.into_create_task()).unwrap();
      assert_eq!(keyframes["model"], "magi-2/image-to-video");
      assert_eq!(keyframes["inputs"]["imageUrls"], serde_json::json!(std::iter::once("start.png").chain(last).collect::<Vec<_>>()));
      assert_eq!(keyframes["inputs"]["aspectRatio"].as_str(), last.map(|_| "4:3"));
    }
    let omni = request(Magi2Input::References {
      images: vec!["subject.png", "location.png"],
      videos: vec!["motion.mp4"],
      audio: vec!["voice.wav"],
    });
    let omni = serde_json::to_value(omni.into_create_task()).unwrap();
    assert_eq!(omni, serde_json::json!({
      "model": "magi-2/reference-to-video",
      "inputs": {
        "prompt": "Pull back slowly", "aspectRatio": "4:3", "duration": 12, "generateAudio": false,
        "imageUrls": ["subject.png", "location.png"], "videoUrls": ["motion.mp4"], "audioUrls": ["voice.wav"],
      },
    }));
  }

  #[test]
  fn accepts_wrapped_magi_2_task_records_from_kinovis_model_examples() {
    let task: ApiResponse<TaskCreated> = serde_json::from_value(serde_json::json!({
      "code": 200, "data": {"taskId": "task_2"},
    })).unwrap();
    assert_eq!(task.into_data().unwrap().task_id, "task_2");

    let url = "https://static.kinovi.ai/cdn/magi.mp4";
    let record: ApiResponse<RecordInfo> = serde_json::from_value(serde_json::json!({
      "code": 200, "data": {
        "taskId": "task_2", "state": "success",
        "resultJson": serde_json::json!({"resultUrls": [url]}).to_string(),
      },
    })).unwrap();
    let order = record.into_data().unwrap().into_terminal_order("task_2").unwrap().unwrap();
    assert_eq!(order.result_url.as_deref(), Some(url));

    let failure = ApiResponse::Wrapped { code: 403, data: TaskCreated { task_id: "task_2".to_owned() } };
    assert!(failure.into_data().is_err());
  }

  #[test]
  fn only_matching_terminal_records_with_trusted_outputs_can_settle_a_job() {
    let waiting: RecordInfo = serde_json::from_str(r#"{"taskId":"task_1","status":"generating"}"#).unwrap();
    assert!(waiting.into_terminal_order("task_1").unwrap().is_none());
    let failure: RecordInfo = serde_json::from_str(r#"{"taskId":"task_1","status":"fail"}"#).unwrap();
    assert_eq!(failure.into_terminal_order("task_1").unwrap().unwrap().task_status, TaskStatus::Failed);
    let success = |url| -> RecordInfo {
      serde_json::from_value(serde_json::json!({
        "taskId": "task_1", "status": "success", "output": [{"url": url, "mediaType": "video/mp4"}],
      })).unwrap()
    };
    let valid = "https://static.seedance2-pro.com/cdn/video.mp4";
    assert_eq!(success(valid).into_terminal_order("task_1").unwrap().unwrap().result_url.as_deref(), Some(valid));
    assert!(success(valid).into_terminal_order("task_2").is_err());
    assert!(success("https://static.kinovi.ai.example.com/video.mp4").into_terminal_order("task_1").is_err());
  }
}

use std::borrow::Cow;
use std::time::Duration;

use errors::AnyhowResult;
use serde_derive::Deserialize;
use url::Url;
use wreq::{Client, redirect::Policy};

use crate::requests::poll_orders::failure_reason::FailureReason;
use crate::requests::poll_orders::poll_orders::{MediaResult, OrderMediaType, OrderStatus, TaskStatus};

const API_ORIGIN: &str = "https://kinovi.ai";

/// Polls HappyWan jobs submitted by older API builds.
#[derive(Clone)]
pub struct HappyWanApiClient {
  http: Client,
  api_key: String,
  origin: Cow<'static, str>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct RecordInfo {
  task_id: String,
  status: String,
  output: Option<Vec<VideoOutput>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct VideoOutput {
  url: String,
  width: Option<u32>,
  height: Option<u32>,
  media_type: String,
}

impl HappyWanApiClient {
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

  /// Adapt the terminal REST result to the existing Kinovi video finalizer.
  /// Only a reported terminal failure is eligible for the existing refund.
  pub async fn poll_task(&self, task_id: &str) -> AnyhowResult<Option<OrderStatus>> {
    let response: RecordInfo = self.http.get(format!("{}/api/v1/jobs/recordInfo", self.origin))
      .bearer_auth(&self.api_key)
      .query(&[("taskId", task_id)])
      .send().await?.error_for_status()?.json().await?;
    response.into_terminal_order(task_id)
  }
}

impl RecordInfo {
  fn into_terminal_order(self, task_id: &str) -> AnyhowResult<Option<OrderStatus>> {
    if self.task_id != task_id {
      return Err(errors::anyhow!("Kinovi returned a different task ID"));
    }
    let (status, result, failure) = match self.status.as_str() {
      "waiting" | "generating" => return Ok(None),
      "success" => {
        let video = self.output.unwrap_or_default().into_iter().find(|output| {
          matches!(output.media_type.as_str(), "video/mp4" | "video/quicktime")
            && is_allowed_output_url(&output.url)
        }).ok_or_else(|| errors::anyhow!("Kinovi success response has no supported video output"))?;
        (TaskStatus::Completed, Some(video), None)
      }
      "fail" => (
        TaskStatus::Failed,
        None,
        Some(FailureReason::from_reason("Kinovi reported that HappyWan generation failed")),
      ),
      _ => return Err(errors::anyhow!("Kinovi returned an unknown task status")),
    };
    Ok(Some(OrderStatus {
      order_id: self.task_id,
      task_status: status,
      result_url: result.as_ref().map(|video| video.url.clone()),
      results: result.into_iter().map(|video| MediaResult {
        url: video.url,
        maybe_width: video.width,
        maybe_height: video.height,
      }).collect(),
      fail_reason: failure,
      created_at: String::new(),
      created_at_utc: None,
      media_type: Some(OrderMediaType::Video),
      total_credits: None,
    }))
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

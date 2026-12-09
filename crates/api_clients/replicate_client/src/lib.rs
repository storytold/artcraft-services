use std::borrow::Cow;
use std::time::Duration;

use errors::{anyhow, AnyhowResult};
use reqwest::{redirect::Policy, Client, Url};
use serde::{Deserialize, Serialize};

const API_ORIGIN: &str = "https://api.replicate.com";

#[derive(Clone)]
pub struct ReplicateClient {
  http: Client,
  api_token: String,
  origin: Cow<'static, str>,
}

pub enum NanoBananaModel {
  V2p1,
  V3,
}

#[derive(Serialize)]
pub struct NanoBananaInput<'a> {
  pub prompt: &'a str,
  pub resolution: &'static str,
  pub aspect_ratio: &'static str,
  #[serde(skip_serializing_if = "Vec::is_empty")]
  pub image_input: Vec<&'a str>,
}

#[derive(Deserialize)]
struct Prediction {
  id: String,
  status: String,
  output: Option<String>,
}

pub enum PredictionResult {
  Pending,
  Succeeded(Url),
  Failed,
  InvalidOutput,
}

impl ReplicateClient {
  pub fn new(api_token: String) -> AnyhowResult<Self> {
    if api_token.trim().is_empty() {
      return Err(anyhow!("REPLICATE_API_TOKEN is empty"));
    }
    let http = Client::builder().timeout(Duration::from_secs(15)).redirect(Policy::none()).build()?;
    Ok(Self { http, api_token, origin: Cow::Borrowed(API_ORIGIN) })
  }

  #[cfg(feature = "test-support")]
  pub fn for_local_test(port: u16) -> AnyhowResult<Self> {
    let mut client = Self::new("test-token".to_string())?;
    client.origin = Cow::Owned(format!("http://127.0.0.1:{port}"));
    Ok(client)
  }

  pub async fn create_nano_banana(&self, model: NanoBananaModel, input: &NanoBananaInput<'_>) -> AnyhowResult<String> {
    let (endpoint, thinking_level) = match model {
      NanoBananaModel::V2p1 => ("nano-banana-2.1", None),
      NanoBananaModel::V3 => ("nano-banana-3", Some("minimal")),
    };
    let endpoint = format!("{}/v1/models/google/{endpoint}/predictions", self.origin);
    let body = ProviderRequest {
      input: ProviderInput { request: input, output_format: "png", thinking_level },
    };
    let prediction: Prediction = self.http.post(endpoint)
      .bearer_auth(&self.api_token)
      .json(&body)
      .send().await?.error_for_status()?.json().await?;
    if !valid_prediction_id(&prediction.id) {
      return Err(anyhow!("Replicate returned an invalid prediction ID"));
    }
    Ok(prediction.id)
  }

  pub async fn poll_prediction(&self, prediction_id: &str) -> AnyhowResult<PredictionResult> {
    if !valid_prediction_id(prediction_id) {
      return Err(anyhow!("Invalid Replicate prediction ID"));
    }
    let prediction: Prediction = self.http.get(format!("{}/v1/predictions/{prediction_id}", self.origin))
      .bearer_auth(&self.api_token)
      .send().await?.error_for_status()?.json().await?;
    prediction.result_for(prediction_id)
  }
}

#[derive(Serialize)]
struct ProviderInput<'a> {
  #[serde(flatten)]
  request: &'a NanoBananaInput<'a>,
  output_format: &'static str,
  #[serde(skip_serializing_if = "Option::is_none")]
  thinking_level: Option<&'static str>,
}

#[derive(Serialize)]
struct ProviderRequest<'a> {
  input: ProviderInput<'a>,
}

impl Prediction {
  fn result_for(self, prediction_id: &str) -> AnyhowResult<PredictionResult> {
    if self.id != prediction_id {
      return Err(anyhow!("Replicate returned a different prediction ID"));
    }
    match self.status.as_str() {
      "starting" | "processing" => Ok(PredictionResult::Pending),
      "failed" | "canceled" => Ok(PredictionResult::Failed),
      "succeeded" => {
        let url = self.output.as_deref().and_then(|output| Url::parse(output).ok()).filter(is_output_url);
        Ok(match url {
          Some(url) => PredictionResult::Succeeded(url),
          None => PredictionResult::InvalidOutput,
        })
      }
      _ => Err(anyhow!("Replicate returned an unknown prediction status")),
    }
  }
}

fn valid_prediction_id(id: &str) -> bool {
  !id.is_empty() && id.len() <= 64 && id.bytes().all(|ch| ch.is_ascii_alphanumeric())
}

fn is_output_url(url: &Url) -> bool {
  url.scheme() == "https" && url.port().is_none() && url.username().is_empty()
    && url.password().is_none()
    && url.host_str().is_some_and(|host| host == "replicate.delivery" || host.ends_with(".replicate.delivery"))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn classifies_prediction_lifecycle_and_missing_outputs() {
    let prediction = |status: &str| Prediction {
      id: "abcd1234".to_owned(),
      status: status.to_owned(),
      output: None,
    }.result_for("abcd1234");
    for status in ["starting", "processing"] {
      assert!(matches!(prediction(status).unwrap(), PredictionResult::Pending));
    }
    for status in ["failed", "canceled"] {
      assert!(matches!(prediction(status).unwrap(), PredictionResult::Failed));
    }
    assert!(matches!(prediction("succeeded").unwrap(), PredictionResult::InvalidOutput));
    assert!(prediction("unrecognized").is_err());
  }

  #[test]
  fn validates_configuration_and_prediction_ids() {
    assert!(ReplicateClient::new(" ".to_owned()).is_err());
    assert!(ReplicateClient::new("unit-test".to_owned()).is_ok());
    assert!(valid_prediction_id("abcd1234"));
    assert!(!valid_prediction_id(""));
    assert!(!valid_prediction_id(&"a".repeat(65)));
  }

  #[test]
  fn only_the_requested_prediction_can_supply_a_replicate_image() {
    let result = |id: &str, url: &str| Prediction {
      id: id.to_owned(),
      status: "succeeded".to_owned(),
      output: Some(url.to_owned()),
    }.result_for("abcd1234");

    assert!(matches!(
      result("abcd1234", "https://replicate.delivery/pbxt/result.png").unwrap(),
      PredictionResult::Succeeded(_)
    ));
    assert!(result("abcd5678", "https://replicate.delivery/pbxt/result.png").is_err());
    assert!(matches!(
      result("abcd1234", "https://replicate.delivery.example.org/result.png").unwrap(),
      PredictionResult::InvalidOutput
    ));
  }
}

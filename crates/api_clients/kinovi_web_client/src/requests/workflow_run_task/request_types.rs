use serde_derive::{Deserialize, Serialize};

#[derive(Serialize, Debug)]
pub (super) struct BatchRequest {
  #[serde(rename = "0")]
  pub zero: BatchRequestInner,
}

#[derive(Serialize, Debug)]
pub (super) struct BatchRequestInner {
  pub json: BatchRequestJson,
}

#[derive(Serialize, Debug)]
pub (super) struct BatchRequestJson {
  #[serde(rename = "businessType")]
  pub business_type: &'static str,
  #[serde(rename = "apiParams")]
  pub api_params: ApiParams,
}

#[derive(Serialize, Debug)]
pub (super) struct ApiParams {
  #[serde(skip_serializing_if = "Option::is_none")]
  pub draft: Option<bool>,
  pub prompt: String,
  /// Aspect ratio as pixel dimensions (e.g. "1280x720"). Most Kinovi
  /// models carry the aspect ratio here. None for models that use the
  /// `aspectRatio` field instead (Seedance 2.0 Mini).
  #[serde(skip_serializing_if = "Option::is_none")]
  pub resolution: Option<String>,
  /// Aspect ratio as a ratio string (e.g. "16:9"). Used by Seedance 2.0
  /// Mini instead of `resolution`. None for models that use `resolution`.
  #[serde(rename = "aspectRatio", skip_serializing_if = "Option::is_none")]
  pub aspect_ratio: Option<&'static str>,
  #[serde(rename = "contentMode", skip_serializing_if = "Option::is_none")]
  pub content_mode: Option<&'static str>,
  pub model: &'static str,
  pub duration: WorkflowDuration,
  /// Generation mode ("keyframe" / "reference"). Omitted for models that use
  /// `happyhorseMode` instead (Happy Horse).
  #[serde(skip_serializing_if = "Option::is_none")]
  pub mode: Option<&'static str>,
  /// Happy Horse generation mode ("t2v" / "i2v"). Used instead of `mode` by
  /// Happy Horse; None for every other model.
  #[serde(rename = "happyhorseMode", skip_serializing_if = "Option::is_none")]
  pub happyhorse_mode: Option<&'static str>,
  #[serde(rename = "outputResolution", skip_serializing_if = "Option::is_none")]
  pub output_resolution: Option<&'static str>,
  #[serde(rename = "faceBlurMode", skip_serializing_if = "Option::is_none")]
  pub face_blur_mode: Option<&'static str>,
  #[serde(rename = "characterIds", skip_serializing_if = "Option::is_none")]
  pub character_ids: Option<Vec<String>>,
  /// Reference image URLs, for models that send references in split
  /// `imageUrls` / `videoUrls` fields (Seedance 2.5 Preview). Those models
  /// also mirror the image URLs into `uploadedUrls`. None for models that
  /// send a single combined `uploadedUrls` list.
  #[serde(rename = "imageUrls", skip_serializing_if = "Option::is_none")]
  pub image_urls: Option<Vec<String>>,
  /// Reference video URLs, for models that send references in split
  /// `imageUrls` / `videoUrls` fields (Seedance 2.5 Preview). None for
  /// models that send videos in the combined `uploadedUrls` list.
  #[serde(rename = "videoUrls", skip_serializing_if = "Option::is_none")]
  pub video_urls: Option<Vec<String>>,
  #[serde(rename = "uploadedUrls", skip_serializing_if = "Option::is_none")]
  pub uploaded_urls: Option<Vec<String>>,
  #[serde(rename = "audioUrls", skip_serializing_if = "Option::is_none")]
  pub audio_urls: Option<Vec<String>>,
  #[serde(rename = "batchCount", skip_serializing_if = "Option::is_none")]
  pub batch_count: Option<u8>,
  #[serde(rename = "bitrate_mode", skip_serializing_if = "Option::is_none")]
  pub bitrate_mode: Option<&'static str>,
  #[serde(rename = "output_format", skip_serializing_if = "Option::is_none")]
  pub maybe_output_format: Option<&'static str>,
  #[serde(rename = "generate_audio", skip_serializing_if = "Option::is_none")]
  pub maybe_generate_audio: Option<bool>,
}

#[derive(Serialize, Debug)]
#[serde(untagged)]
pub(super) enum WorkflowDuration {
  Formatted(String),
  Seconds(u8),
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
pub(super) struct SeedanceFlashParams {
  pub model: &'static str,
  pub prompt: String,
  pub mode: &'static str,
  pub duration: u8,
  pub output_resolution: &'static str,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub aspect_ratio: Option<&'static str>,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub image_urls: Option<Vec<String>>,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub video_urls: Option<Vec<String>>,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub audio_urls: Option<Vec<String>>,
  #[serde(rename = "generate_audio")]
  pub generate_audio: bool,
  #[serde(rename = "omni_reference_task_type", skip_serializing_if = "Option::is_none")]
  pub omni_reference_task_type: Option<&'static str>,
}

#[derive(Deserialize, Debug)]
pub (super) struct BatchResponseItem {
  pub result: BatchResponseResult,
}

#[derive(Deserialize, Debug)]
pub (super) struct BatchResponseResult {
  pub data: BatchResponseData,
}

#[derive(Deserialize, Debug)]
pub (super) struct BatchResponseData {
  pub json: TaskResponseJson,
}

#[derive(Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub (super) struct TaskResponseJson {
  pub task_id: String,
  pub order_id: String,
  pub task_ids: Option<Vec<String>>,
  pub order_ids: Option<Vec<String>>,
  pub violation_warning: bool,
}

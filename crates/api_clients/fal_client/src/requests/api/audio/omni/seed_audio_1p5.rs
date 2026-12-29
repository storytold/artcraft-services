use serde::Serialize;

/// Wire shapes for the four Seed Audio 1.5 endpoints on fal.
#[derive(Clone, Debug, Serialize)]
#[serde(untagged)]
pub enum SeedAudio15Input {
  TextToAudio {
    prompt: String,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    audio_urls: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    image_url: Option<String>,
    #[serde(flatten)]
    tuning: SeedAudio15Tuning,
  },
  VideoDubbing {
    video_url: String,
    prompt: String,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    audio_urls: Vec<String>,
    #[serde(flatten)]
    tuning: SeedAudio15Tuning,
  },
  VideoTranslation {
    video_url: String,
    target_language: String,
  },
  StemSeparation {
    audio_url: String,
  },
}

#[derive(Clone, Debug, Serialize)]
pub struct SeedAudio15Tuning {
  #[serde(skip_serializing_if = "Option::is_none")]
  pub sample_rate: Option<u32>,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub speed: Option<f64>,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub volume: Option<f64>,
  #[serde(skip_serializing_if = "Option::is_none")]
  pub pitch: Option<i8>,
}

impl SeedAudio15Input {
  pub fn endpoint(&self) -> &'static str {
    match self {
      Self::TextToAudio { .. } => "bytedance/seed-audio-1.5/text-to-audio",
      Self::VideoDubbing { .. } => "bytedance/seed-audio-1.5/video-dubbing",
      Self::VideoTranslation { .. } => "bytedance/seed-audio-1.5/video-translation",
      Self::StemSeparation { .. } => "bytedance/seed-audio-1.5/stem-separation",
    }
  }
}

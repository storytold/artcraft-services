use std::sync::Arc;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_audio_cost_and_generate_request::{
  OmniGenAudioCostAndGenerateRequest, SeedAudio15Mode,
};
use enums::common::generation::common_audio_model::CommonAudioModel;
use fal_client::error::fal_error_plus::FalErrorPlus;
use fal_client::requests::api::audio::omni::seed_audio_1p5::{SeedAudio15Input, SeedAudio15Tuning};
use fal_client::requests::core_api::fal_request::FalRequest;

use crate::api::audio_list_ref::AudioListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::router_provider::RouterProvider;
use crate::api::video_ref::VideoRef;
use crate::client::router_client::RouterClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::client_error::ClientError;
use crate::generate::generate_audio::audio_generation_cost_estimate::AudioGenerationCostEstimate;
use crate::generate::generate_audio::audio_generation_draft_or_request::AudioGenerationDraftOrRequest;
use crate::generate::generate_audio::audio_generation_request::AudioGenerationRequest;
use crate::generate::generate_audio::generate_audio_request_builder::GenerateAudioRequestBuilder;
use crate::generate::generate_audio::generate_audio_response::{
  FalAudioResponsePayload, GenerateAudioResponse,
};
use crate::generate::generate_audio::providers::artcraft::build_common::build_artcraft_omni_audio_request;
use crate::generate::generate_audio::providers::artcraft::request_common::send_artcraft_omni_audio_request;

const ARTCRAFT_PRICE_MULTIPLIER: f64 = 1.2;

pub const TARGET_LANGUAGES: &[&str] = &[
  "zh", "en", "ja", "ko", "de", "fr", "pt-BR", "th", "id", "vi", "ms", "fil",
  "it", "ru", "nl", "pl", "tr", "sv", "es-ES", "es-MX", "ar", "pt-PT", "fi",
  "da", "no", "cs", "hu", "el", "ro", "hi",
];

#[derive(Clone, Debug)]
pub enum SeedAudio15Request {
  Artcraft(OmniGenAudioCostAndGenerateRequest),
  Fal {
    input: SeedAudio15Input,
    cost_in_cents: Option<u64>,
  },
}

impl SeedAudio15Request {
  pub fn provider(&self) -> RouterProvider {
    match self {
      Self::Artcraft(_) => RouterProvider::Artcraft,
      Self::Fal { .. } => RouterProvider::Fal,
    }
  }

  pub fn estimate_cost(&self) -> AudioGenerationCostEstimate {
    let (cents, credits) = match self {
      Self::Artcraft(request) => {
        let cents = estimate_cost_in_cents(
          request.seed_audio_mode.unwrap_or_default(),
          request.source_duration_millis,
          request.speed,
          ARTCRAFT_PRICE_MULTIPLIER,
        );
        (cents, cents)
      }
      Self::Fal { cost_in_cents, .. } => (*cost_in_cents, *cost_in_cents),
    };

    AudioGenerationCostEstimate {
      cost_in_credits: credits,
      cost_in_usd_cents: cents,
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
      failures_are_refunded: None,
    }
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateAudioResponse, ArtcraftRouterError> {
    let input = match self {
      Self::Artcraft(request) => return send_artcraft_omni_audio_request(request, client.get_artcraft_client_ref()?).await,
      Self::Fal { input, .. } => input,
    };

    let client = client.get_fal_client_ref()?;
    let request = FalRequest::<_, serde_json::Value>::new(input.endpoint(), input)
      .with_api_key(&client.api_key.0);
    let outbound: Arc<dyn std::fmt::Debug + Send + Sync> = Arc::new(input.clone());

    let payload = if let Some(webhook_url) = &client.webhook_url {
      let response = request.queue_webhook(webhook_url).await.map_err(FalErrorPlus::from)?;
      FalAudioResponsePayload {
        request_id: response.request_id,
        gateway_request_id: response.gateway_request_id,
        maybe_status_url: None,
        maybe_response_url: None,
        maybe_outbound_request: Some(outbound),
      }
    } else {
      let response = request.queue_request().await.map_err(FalErrorPlus::from)?;
      FalAudioResponsePayload {
        request_id: Some(response.request_id),
        gateway_request_id: None,
        maybe_status_url: Some(response.status_url),
        maybe_response_url: Some(response.response_url),
        maybe_outbound_request: Some(outbound),
      }
    };

    Ok(GenerateAudioResponse::Fal(payload))
  }
}

pub fn build_seed_audio_1p5(builder: GenerateAudioRequestBuilder) -> Result<AudioGenerationDraftOrRequest, ArtcraftRouterError> {
  let request = if matches!(builder.provider, RouterProvider::Artcraft) {
    SeedAudio15Request::Artcraft(build_artcraft_omni_audio_request(builder, CommonAudioModel::SeedAudio1p5)?)
  } else {
    let mode = builder.seed_audio_mode.unwrap_or_default();
    let cost_in_cents = estimate_cost_in_cents(mode, builder.source_duration_millis, builder.speed, 1.0);
    SeedAudio15Request::Fal {
      input: build_fal_input(mode, builder)?,
      cost_in_cents,
    }
  };

  Ok(AudioGenerationDraftOrRequest::Request(AudioGenerationRequest::SeedAudio1p5(request)))
}

fn build_fal_input(mode: SeedAudio15Mode, builder: GenerateAudioRequestBuilder) -> Result<SeedAudio15Input, ArtcraftRouterError> {
  let audio_urls = match builder.audio_references {
    Some(AudioListRef::Urls(urls)) => urls,
    Some(AudioListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
    _ => Vec::new(),
  };
  let required_prompt = || builder.prompt.filter(|prompt| !prompt.trim().is_empty())
    .ok_or_else(|| invalid("Enter the text you want Seed Audio to perform."));
  let required_video = || match builder.video_reference {
    Some(VideoRef::Url(url)) => Ok(url),
    Some(VideoRef::MediaFileToken(_)) => Err(ClientError::FalOnlySupportsUrls.into()),
    None => Err(invalid("Select a source video.")),
  };
  let tuning = SeedAudio15Tuning {
    sample_rate: builder.sample_rate_hz,
    speed: builder.speed,
    volume: builder.volume,
    pitch: builder.pitch.map(|pitch| pitch.round() as i8),
  };

  Ok(match mode {
    SeedAudio15Mode::TextToAudio => {
      let image_url = match builder.image_references {
        Some(ImageListRef::Urls(urls)) if urls.len() <= 1 => urls.into_iter().next(),
        Some(ImageListRef::Urls(_)) => return Err(invalid("Select at most one image reference.")),
        Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => return Err(ClientError::FalOnlySupportsUrls.into()),
        _ => None,
      };
      if audio_urls.len() > 6 || (image_url.is_some() && !audio_urls.is_empty()) {
        return Err(invalid("Select up to six audio references or one image reference."));
      }
      SeedAudio15Input::TextToAudio { prompt: required_prompt()?, audio_urls, image_url, tuning }
    }
    SeedAudio15Mode::VideoDubbing => {
      if audio_urls.len() > 6 {
        return Err(invalid("Select up to six audio references."));
      }
      SeedAudio15Input::VideoDubbing { video_url: required_video()?, prompt: required_prompt()?, audio_urls, tuning }
    }
    SeedAudio15Mode::VideoTranslation => {
      let target_language = builder.target_language
        .filter(|language| TARGET_LANGUAGES.contains(&language.as_str()))
        .ok_or_else(|| invalid("Select a supported target language."))?;
      SeedAudio15Input::VideoTranslation { video_url: required_video()?, target_language }
    }
    SeedAudio15Mode::StemSeparation => {
      let [audio_url] = audio_urls.try_into().map_err(|_| invalid("Select one audio file to separate."))?;
      SeedAudio15Input::StemSeparation { audio_url }
    }
  })
}

fn estimate_cost_in_cents(
  mode: SeedAudio15Mode,
  duration_millis: Option<u64>,
  speed: Option<f64>,
  multiplier: f64,
) -> Option<u64> {
  // Quote text-to-audio at one minute, like Seed Audio 1.0. Stem separation
  // uses fal's default vocal/effects/music split and estimates three tracks.
  let minutes = || duration_millis.map(|ms| ms.min(360_000) as f64 / 60_000.0);
  let cents = match mode {
    SeedAudio15Mode::TextToAudio => 15.0,
    SeedAudio15Mode::VideoDubbing => 60.0 * minutes()? / speed.unwrap_or(1.0).clamp(0.5, 1.0),
    SeedAudio15Mode::VideoTranslation => 90.0 * minutes()?,
    SeedAudio15Mode::StemSeparation => 3.0 * 5.0 * minutes()?,
  };
  Some((cents * multiplier).ceil() as u64)
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_string())
}

#[cfg(test)]
mod tests {
  use tokens::tokens::media_files::MediaFileToken;

  use crate::api::router_audio_model::RouterAudioModel;

  use super::*;

  #[test]
  fn seed_audio_15_quotes_separate_artcraft_credits_from_fal_costs() {
    use SeedAudio15Mode::*;

    // Include fractional minutes, missing source lengths and both sides of the speed cap.
    for (mode, millis, speed, credits, cents) in [
      (TextToAudio, None, None, Some(18), Some(15)),
      (VideoDubbing, Some(10_000), Some(0.5), Some(24), Some(20)),
      (VideoDubbing, Some(10_000), Some(2.0), Some(12), Some(10)),
      (VideoTranslation, Some(4_100), None, Some(8), Some(7)),
      (StemSeparation, Some(60_001), None, Some(19), Some(16)),
      (VideoTranslation, None, None, None, None),
      (StemSeparation, None, None, None, None),
    ] {
      let mut builder = GenerateAudioRequestBuilder {
        provider: RouterProvider::Artcraft,
        model: RouterAudioModel::SeedAudio1p5,
        prompt: Some("Hello".into()),
        seed_audio_mode: Some(mode),
        source_duration_millis: millis,
        speed,
        ..Default::default()
      };
      match mode {
        VideoTranslation | VideoDubbing => {
          builder.video_reference = Some(VideoRef::MediaFileToken(MediaFileToken::new_from_str("mf_clip")));
          if mode == VideoTranslation {
            builder.target_language = Some("es-MX".into());
          }
        }
        StemSeparation => {
          builder.audio_references = Some(AudioListRef::MediaFileTokens(vec![MediaFileToken::new_from_str("mf_mix")]));
        }
        TextToAudio => {}
      }
      let artcraft = builder.clone().build2().unwrap();
      assert!(matches!(artcraft.get_provider(), RouterProvider::Artcraft));
      let quote = artcraft.estimate_cost().unwrap();
      assert_eq!(quote.cost_in_credits, credits, "{mode:?}");
      assert!(!quote.is_free);

      builder.provider = RouterProvider::Fal;
      if builder.video_reference.is_some() {
        builder.video_reference = Some(VideoRef::Url("https://cdn.example/clip.mp4".into()));
      }
      if builder.audio_references.is_some() {
        builder.audio_references = Some(AudioListRef::Urls(vec!["https://cdn.example/mix.wav".into()]));
      }
      let fal = builder.build2().unwrap();
      assert!(matches!(fal.get_provider(), RouterProvider::Fal));
      assert_eq!(fal.estimate_cost().unwrap().cost_in_usd_cents, cents, "{mode:?}");
    }
  }

  #[test]
  fn seed_audio_15_never_forwards_unresolved_media_tokens_to_fal() {
    let token = MediaFileToken::new_from_str("mf_private");
    let base = GenerateAudioRequestBuilder {
      provider: RouterProvider::Fal,
      model: RouterAudioModel::SeedAudio1p5,
      prompt: Some("Hello".into()),
      ..Default::default()
    };
    for request in [
      GenerateAudioRequestBuilder {
        audio_references: Some(AudioListRef::MediaFileTokens(vec![token.clone()])),
        ..base.clone()
      },
      GenerateAudioRequestBuilder {
        image_references: Some(ImageListRef::MediaFileTokens(vec![token.clone()])),
        ..base.clone()
      },
      GenerateAudioRequestBuilder {
        seed_audio_mode: Some(SeedAudio15Mode::VideoDubbing),
        video_reference: Some(VideoRef::MediaFileToken(token)),
        ..base
      },
    ] {
      assert!(matches!(request.build2(), Err(ArtcraftRouterError::Client(ClientError::FalOnlySupportsUrls))));
    }
  }

  #[test]
  fn seed_audio_15_rejects_ambiguous_fal_references() {
    let base = GenerateAudioRequestBuilder {
      model: RouterAudioModel::SeedAudio1p5,
      provider: RouterProvider::Fal,
      prompt: Some("Hello".into()),
      ..Default::default()
    };
    let image = "https://cdn.example/image.png".to_string();
    let voice = "https://cdn.example/voice.wav".to_string();
    for request in [
      GenerateAudioRequestBuilder {
        image_references: Some(ImageListRef::Urls(vec![image.clone(), image.clone()])),
        ..base.clone()
      },
      GenerateAudioRequestBuilder {
        image_references: Some(ImageListRef::Urls(vec![image])),
        audio_references: Some(AudioListRef::Urls(vec![voice.clone()])),
        ..base.clone()
      },
      GenerateAudioRequestBuilder {
        seed_audio_mode: Some(SeedAudio15Mode::VideoDubbing),
        audio_references: Some(AudioListRef::Urls(vec![voice; 7])),
        video_reference: Some(VideoRef::Url("https://cdn.example/clip.mp4".into())),
        ..base
      },
    ] {
      assert!(matches!(request.build2(), Err(ArtcraftRouterError::InvalidInput(_))));
    }
  }

  #[test]
  fn seed_audio_15_routes_each_mode_to_its_own_payload() {
    use SeedAudio15Mode::*;

    let cases = [
      (TextToAudio, "text-to-audio", serde_json::json!({"prompt":"hello", "audio_urls":["voice"]})),
      (VideoDubbing, "video-dubbing", serde_json::json!({"video_url":"video", "prompt":"hello", "audio_urls":["voice"]})),
      (VideoTranslation, "video-translation", serde_json::json!({"video_url":"video", "target_language":"es-MX"})),
      (StemSeparation, "stem-separation", serde_json::json!({"audio_url":"voice"})),
    ];
    for (mode, suffix, expected) in cases {
      let input = build_fal_input(mode, GenerateAudioRequestBuilder {
        seed_audio_mode: Some(mode),
        prompt: Some("hello".into()),
        video_reference: Some(VideoRef::Url("video".into())),
        audio_references: Some(AudioListRef::Urls(vec!["voice".into()])),
        target_language: Some("es-MX".into()),
        ..Default::default()
      }).unwrap();
      assert_eq!(input.endpoint(), format!("bytedance/seed-audio-1.5/{suffix}"));
      assert_eq!(serde_json::to_value(input).unwrap(), expected);
    }
  }

  #[test]
  fn seed_audio_15_estimates_source_length_and_slow_dubbing() {
    use SeedAudio15Mode::*;

    assert_eq!(estimate_cost_in_cents(TextToAudio, None, None, 1.2), Some(18));
    assert_eq!(estimate_cost_in_cents(StemSeparation, Some(60_000), None, 1.0), Some(15));
    assert_eq!(estimate_cost_in_cents(VideoTranslation, Some(10_000), None, 1.2), Some(18));
    assert_eq!(estimate_cost_in_cents(VideoDubbing, Some(60_000), Some(0.5), 1.0), Some(120));
    assert_eq!(estimate_cost_in_cents(VideoDubbing, Some(60_000), Some(2.0), 1.0), Some(60));
    assert_eq!(estimate_cost_in_cents(VideoDubbing, None, None, 1.0), None);
  }
}

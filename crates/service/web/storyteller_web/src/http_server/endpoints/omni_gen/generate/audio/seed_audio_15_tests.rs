use std::collections::HashMap;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_audio_cost_and_generate_request::{
  OmniGenAudioCostAndGenerateRequest, SeedAudio15Mode,
};
use artcraft_router::api::router_provider::RouterProvider;
use artcraft_router::generate::generate_audio::audio_generation_draft_or_request::AudioGenerationDraftOrRequest;
use artcraft_router::generate::generate_audio::audio_generation_request::AudioGenerationRequest;
use artcraft_router::generate::generate_audio::providers::seed_audio_1p5::SeedAudio15Request;
use enums::by_table::media_files::media_file_type::MediaFileType;
use enums::common::generation::common_audio_model::CommonAudioModel;
use serde_json::json;
use tokens::tokens::media_files::MediaFileToken;

use crate::configs::omni_gen::audio_models::OMNI_GEN_AUDIO_MODELS_AND_PROVIDERS;
use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::omni_gen::shared_utils::audio::validate_audio_request::{
  validate_audio_request, validate_seed_audio_15_media,
};
use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::ReferenceMediaMetadata;

use super::helpers::hydrate_router_request::hydrate_to_router_request;
use super::helpers::resolve_media_tokens_to_urls::resolve_media_tokens_to_urls;

#[test]
fn advertised_limits_match_default_text_mode_and_exclude_mixed_references() {
  let catalog = &*OMNI_GEN_AUDIO_MODELS_AND_PROVIDERS;
  let model = catalog.models.iter().find(|m| m.model == CommonAudioModel::SeedAudio1p5).unwrap();
  assert_eq!(model.audio_references_max, Some(6));
  assert_eq!(model.image_references_max, Some(1));
  assert_eq!(model.sample_rate_hz_default, Some(44100));
  assert!(catalog.providers.iter().any(|p| p.models.iter().any(|m| m.model == model.model)));

  let mut request = text_request();
  request.audio_media_tokens = Some((0..6).map(|n| MediaFileToken::new(format!("mf_voice_{n}"))).collect());
  let rates = model.sample_rate_hz_options.as_ref().unwrap();
  assert!(rates.contains(&44100));
  for &rate in rates {
    request.sample_rate_hz = Some(rate);
    validate_audio_request(&request).unwrap();
  }
  request.audio_media_tokens.as_mut().unwrap().push(token("extra"));
  assert_invalid(&request);
  request.audio_media_tokens = Some(vec![token("voice")]);
  request.image_media_tokens = Some(vec![token("image")]);
  assert_invalid(&request);
  request.audio_media_tokens = None;
  validate_audio_request(&request).unwrap();
  request.image_media_tokens = Some(vec![token("image"), token("extra")]);
  assert_invalid(&request);
}

#[test]
fn mode_requirements_are_checked_before_submission() {
  let mut dubbing = text_request();
  dubbing.seed_audio_mode = Some(SeedAudio15Mode::VideoDubbing);
  assert_invalid(&dubbing);
  dubbing.video_media_token = Some(token("clip"));
  validate_audio_request(&dubbing).unwrap();
  dubbing.prompt = Some("  ".into());
  assert_invalid(&dubbing);

  let mut translation = text_request();
  translation.prompt = None;
  translation.seed_audio_mode = Some(SeedAudio15Mode::VideoTranslation);
  translation.video_media_token = Some(token("clip"));
  translation.target_language = Some("es".into());
  assert_invalid(&translation);
  translation.target_language = Some("es-MX".into());
  validate_audio_request(&translation).unwrap();
  translation.audio_media_tokens = Some(vec![token("voice")]);
  assert_invalid(&translation);

  let mut stems = text_request();
  stems.prompt = None;
  stems.seed_audio_mode = Some(SeedAudio15Mode::StemSeparation);
  assert_invalid(&stems);
  stems.audio_media_tokens = Some(vec![token("track")]);
  validate_audio_request(&stems).unwrap();
  stems.video_media_token = Some(token("clip"));
  assert_invalid(&stems);
  stems.video_media_token = None;
  stems.model = Some(CommonAudioModel::SeedAudio1p0);
  assert_invalid(&stems);
}

#[test]
fn voice_and_image_references_require_matching_stored_media() {
  let mut request = text_request();
  request.audio_media_tokens = Some(vec![token("voice")]);
  assert!(validate_seed_audio_15_media(&request, &HashMap::new()).is_err());
  for duration in [2_000, 30_000] {
    let media = metadata("voice", MediaFileType::Wav, Some(duration));
    assert_eq!(validate_seed_audio_15_media(&request, &media).unwrap(), None);
  }
  for duration in [1_999, 30_001] {
    let media = metadata("voice", MediaFileType::Mp3, Some(duration));
    assert!(validate_seed_audio_15_media(&request, &media).is_err());
  }
  let image = metadata("voice", MediaFileType::Png, None);
  assert!(validate_seed_audio_15_media(&request, &image).is_err());
  request.image_media_tokens = request.audio_media_tokens.take();
  assert_eq!(validate_seed_audio_15_media(&request, &image).unwrap(), None);
  let audio = metadata("voice", MediaFileType::Wav, Some(5_000));
  assert!(validate_seed_audio_15_media(&request, &audio).is_err());
}

#[test]
fn billed_sources_need_known_durations_and_use_stored_lengths() {
  let mut request = text_request();
  request.source_duration_millis = Some(1);
  request.video_media_token = Some(token("source"));
  request.seed_audio_mode = Some(SeedAudio15Mode::VideoDubbing);
  assert_source_limits(&request, MediaFileType::Mp4, 4_000);
  request.seed_audio_mode = Some(SeedAudio15Mode::VideoTranslation);
  request.target_language = Some("pt-BR".into());
  assert_source_limits(&request, MediaFileType::Mov, 4_000);
  let audio = metadata("source", MediaFileType::Wav, Some(5_000));
  assert!(validate_seed_audio_15_media(&request, &audio).is_err());

  request.seed_audio_mode = Some(SeedAudio15Mode::StemSeparation);
  request.audio_media_tokens = Some(vec![request.video_media_token.take().unwrap()]);
  request.target_language = None;
  assert_source_limits(&request, MediaFileType::Mp3, 2_000);
  assert_source_limits(&request, MediaFileType::Wav, 2_000);
  let video = metadata("source", MediaFileType::Mp4, Some(5_000));
  assert!(validate_seed_audio_15_media(&request, &video).is_err());
}

#[test]
fn dubbing_resolves_media_tokens_in_voice_order_and_preserves_tuning() {
  let request = serde_json::from_value(json!({
    "model": "seed_audio_1p5", "seed_audio_mode": "video_dubbing", "prompt": "Hello!",
    "video_media_token": "mf_clip", "audio_media_tokens": ["mf_second", "mf_first"],
    "sample_rate_hz": 48000, "speed": 0.75, "pitch": -1.7, "volume": 1.2
  })).unwrap();
  validate_audio_request(&request).unwrap();
  let mut builder = hydrate_to_router_request(&request).unwrap();
  builder.provider = RouterProvider::Fal;
  let urls = HashMap::from([
    (token("first"), "https://cdn.example/first.wav".into()),
    (token("second"), "https://cdn.example/second.wav".into()),
    (token("clip"), "https://cdn.example/clip.mov".into()),
  ]);
  resolve_media_tokens_to_urls(&mut builder, Some(&urls));
  let AudioGenerationDraftOrRequest::Request(AudioGenerationRequest::SeedAudio1p5(
    SeedAudio15Request::Fal { input, .. }
  )) = builder.build2().unwrap() else { panic!("expected a fal Seed Audio request") };
  assert_eq!(serde_json::to_value(input).unwrap(), json!({
    "video_url": "https://cdn.example/clip.mov", "prompt": "Hello!",
    "audio_urls": ["https://cdn.example/second.wav", "https://cdn.example/first.wav"],
    "sample_rate": 48000, "speed": 0.75, "pitch": -2, "volume": 1.2
  }));
}

fn assert_source_limits(request: &OmniGenAudioCostAndGenerateRequest, kind: MediaFileType, min: u64) {
  validate_audio_request(request).unwrap();
  for duration in [min, 360_000] {
    let media = metadata("source", kind, Some(duration));
    assert_eq!(validate_seed_audio_15_media(request, &media).unwrap(), Some(duration));
  }
  for duration in [None, Some(min - 1), Some(360_001)] {
    let media = metadata("source", kind, duration);
    assert!(validate_seed_audio_15_media(request, &media).is_err());
  }
}

fn assert_invalid(request: &OmniGenAudioCostAndGenerateRequest) {
  assert!(matches!(validate_audio_request(request), Err(CommonWebError::BadInputWithSimpleMessage(_))),
    "expected bad input for {:?}", request);
}

fn text_request() -> OmniGenAudioCostAndGenerateRequest {
  serde_json::from_value(json!({"model": "seed_audio_1p5", "prompt": "Hello!"})).unwrap()
}

fn token(name: &str) -> MediaFileToken {
  MediaFileToken::new(format!("mf_{name}"))
}

fn metadata(name: &str, media_type: MediaFileType, maybe_duration_millis: Option<u64>)
  -> HashMap<MediaFileToken, ReferenceMediaMetadata> {
  HashMap::from([(token(name), ReferenceMediaMetadata {
    media_type, maybe_duration_millis, maybe_file_size_bytes: None,
  })])
}

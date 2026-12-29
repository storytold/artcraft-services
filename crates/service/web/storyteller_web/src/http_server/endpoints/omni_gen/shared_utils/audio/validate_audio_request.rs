use std::collections::HashMap;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_audio_cost_and_generate_request::{OmniGenAudioCostAndGenerateRequest, SeedAudio15Mode};
use artcraft_router::generate::generate_audio::providers::seed_audio_1p5::TARGET_LANGUAGES;
use enums::by_table::media_files::media_file_class::MediaFileClass;
use enums::by_table::media_files::media_file_type::MediaFileType;
use tokens::tokens::media_files::MediaFileToken;

use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::ReferenceMediaMetadata;
use enums::common::generation::common_audio_model::CommonAudioModel;

use crate::http_server::common_responses::common_web_error::CommonWebError;

const SEED_AUDIO_SAMPLE_RATES_HZ: [u32; 6] = [8000, 16000, 24000, 32000, 44100, 48000];
const SEED_AUDIO_MAX_AUDIO_REFERENCES: usize = 3;
const SEED_AUDIO_MAX_IMAGE_REFERENCES: usize = 1;

/// Validate generation requests before they incur user costs or send API
/// requests.
///
/// NB: The cost endpoint deliberately does NOT call this — the UI polls for
/// a price while the user is still composing the request.
pub fn validate_audio_request(
  request: &OmniGenAudioCostAndGenerateRequest,
) -> Result<(), CommonWebError> {
  // Model presence is enforced later during hydration; nothing to validate without it.
  let model = match request.model {
    Some(model) => model,
    None => return Ok(()),
  };

  let audio_reference_count = request.audio_media_tokens.as_ref().map_or(0, |t| t.len());
  let image_reference_count = request.image_media_tokens.as_ref().map_or(0, |t| t.len());

  if model != CommonAudioModel::SeedAudio1p5
      && (request.seed_audio_mode.is_some() || request.video_media_token.is_some() || request.target_language.is_some()) {
    return Err(bad_input("Seed Audio modes require Seed Audio 1.5.".to_string()));
  }

  match model {
    CommonAudioModel::SunoMusic | CommonAudioModel::SunoSounds => {
      if audio_reference_count > 0 {
        return Err(bad_input(format!(
          "model {:?} does not accept audio references", model,
        )));
      }
      if image_reference_count > 0 {
        return Err(bad_input(format!(
          "model {:?} does not accept image references", model,
        )));
      }
    }
    CommonAudioModel::SunoRemix | CommonAudioModel::SunoSample => {
      if audio_reference_count != 1 {
        return Err(bad_input(format!(
          "model {:?} requires exactly one audio reference", model,
        )));
      }
      if image_reference_count > 0 {
        return Err(bad_input(format!(
          "model {:?} does not accept image references", model,
        )));
      }
    }
    CommonAudioModel::SeedAudio1p5 => {
      validate_seed_audio_15_request(request, audio_reference_count, image_reference_count)?;
      validate_seed_audio_output_controls(request)?;
    }
    CommonAudioModel::SeedAudio1p0 => {
      if audio_reference_count > SEED_AUDIO_MAX_AUDIO_REFERENCES {
        return Err(bad_input(format!(
          "model seed_audio_1p0 accepts at most {} audio references", SEED_AUDIO_MAX_AUDIO_REFERENCES,
        )));
      }
      if image_reference_count > SEED_AUDIO_MAX_IMAGE_REFERENCES {
        return Err(bad_input(format!(
          "model seed_audio_1p0 accepts at most {} image reference", SEED_AUDIO_MAX_IMAGE_REFERENCES,
        )));
      }
      if audio_reference_count > 0 && image_reference_count > 0 {
        return Err(bad_input(
          "model seed_audio_1p0 cannot combine audio and image references".to_string(),
        ));
      }
      validate_seed_audio_output_controls(request)?;
    }
  }

  Ok(())
}

fn validate_seed_audio_15_request(
  request: &OmniGenAudioCostAndGenerateRequest,
  audio_count: usize,
  image_count: usize,
) -> Result<(), CommonWebError> {
  use SeedAudio15Mode::*;

  let mode = request.seed_audio_mode.unwrap_or_default();
  let needs_video = matches!(mode, VideoDubbing | VideoTranslation);
  if request.video_media_token.is_some() != needs_video {
    return Err(bad_input(if needs_video {
      "Select a source video."
    } else {
      "This mode does not accept a video."
    }.to_string()));
  }
  if matches!(mode, TextToAudio | VideoDubbing) && request.prompt.as_deref().is_none_or(|p| p.trim().is_empty()) {
    return Err(bad_input("Enter the text you want Seed Audio to perform.".to_string()));
  }
  if mode == VideoTranslation && !request.target_language.as_deref().is_some_and(|language| TARGET_LANGUAGES.contains(&language)) {
    return Err(bad_input("Select a supported target language.".to_string()));
  }
  let valid_references = match mode {
    TextToAudio => audio_count <= 6 && image_count <= 1 && (audio_count == 0 || image_count == 0),
    VideoDubbing => audio_count <= 6 && image_count == 0,
    VideoTranslation => audio_count == 0 && image_count == 0,
    StemSeparation => audio_count == 1 && image_count == 0,
  };
  if !valid_references {
    return Err(bad_input("The audio or image references do not match the selected Seed Audio mode.".to_string()));
  }
  Ok(())
}

/// Validate media types and lengths from server-side upload or generation metadata.
pub fn validate_seed_audio_15_media(
  request: &OmniGenAudioCostAndGenerateRequest,
  media: &HashMap<MediaFileToken, ReferenceMediaMetadata>,
) -> Result<Option<u64>, CommonWebError> {
  if request.seed_audio_mode != Some(SeedAudio15Mode::StemSeparation)
      && request.audio_media_tokens.iter().flatten().any(|token| {
        media.get(token).is_none_or(|entry| {
          !matches!(entry.media_type, MediaFileType::Mp3 | MediaFileType::Wav)
            || entry.maybe_duration_millis.is_some_and(|ms| !(2_000..=30_000).contains(&ms))
        })
      }) {
    return Err(bad_input("Select WAV or MP3 voice references between 2 and 30 seconds each.".to_string()));
  }
  if let Some(video_token) = &request.video_media_token {
    let duration = media.get(video_token)
      .filter(|entry| matches!(entry.media_type, MediaFileType::Mp4 | MediaFileType::Mov))
      .and_then(|entry| entry.maybe_duration_millis)
      .filter(|ms| (4_000..=360_000).contains(ms))
      .ok_or_else(|| bad_input("Select an MP4 or MOV video between 4 seconds and 6 minutes.".to_string()))?;
    return Ok(Some(duration));
  }
  if request.seed_audio_mode == Some(SeedAudio15Mode::StemSeparation) {
    let duration = request.audio_media_tokens.as_ref()
      .and_then(|tokens| tokens.first())
      .and_then(|token| media.get(token))
      .filter(|entry| matches!(entry.media_type, MediaFileType::Mp3 | MediaFileType::Wav))
      .and_then(|entry| entry.maybe_duration_millis)
      .filter(|ms| (2_000..=360_000).contains(ms))
      .ok_or_else(|| bad_input("Select a WAV or MP3 file between 2 seconds and 6 minutes.".to_string()))?;
    return Ok(Some(duration));
  }
  if request.image_media_tokens.iter().flatten().any(|token| {
    media.get(token).is_none_or(|entry| entry.media_type.to_media_class() != MediaFileClass::Image)
  }) {
    return Err(bad_input("Select an image file for the reference.".to_string()));
  }
  Ok(None)
}

fn validate_seed_audio_output_controls(
  request: &OmniGenAudioCostAndGenerateRequest,
) -> Result<(), CommonWebError> {
  if let Some(sample_rate_hz) = request.sample_rate_hz {
    if !SEED_AUDIO_SAMPLE_RATES_HZ.contains(&sample_rate_hz) {
      return Err(bad_input(format!(
        "sample_rate_hz must be one of {:?}", SEED_AUDIO_SAMPLE_RATES_HZ,
      )));
    }
  }

  if let Some(speed) = request.speed {
    if !(0.5..=2.0).contains(&speed) {
      return Err(bad_input("speed must be between 0.5 and 2.0".to_string()));
    }
  }

  if let Some(volume) = request.volume {
    if !(0.5..=2.0).contains(&volume) {
      return Err(bad_input("volume must be between 0.5 and 2.0".to_string()));
    }
  }

  if let Some(pitch) = request.pitch {
    if !(-12.0..=12.0).contains(&pitch) {
      return Err(bad_input("pitch must be between -12 and 12 semitones".to_string()));
    }
  }

  Ok(())
}

fn bad_input(message: String) -> CommonWebError {
  CommonWebError::BadInputWithSimpleMessage(message)
}

#[cfg(test)]
mod tests {
  use tokens::tokens::media_files::MediaFileToken;

  use super::*;

  mod reference_count_tests {
    use super::*;

    #[test]
    fn suno_music_rejects_audio_references() {
      let request = OmniGenAudioCostAndGenerateRequest {
        audio_media_tokens: Some(vec![media_token()]),
        ..base_request(CommonAudioModel::SunoMusic)
      };
      assert!(validate_audio_request(&request).is_err());
    }

    #[test]
    fn suno_remix_requires_an_audio_reference() {
      let request = base_request(CommonAudioModel::SunoRemix);
      assert!(validate_audio_request(&request).is_err());
    }

    #[test]
    fn suno_remix_accepts_exactly_one_audio_reference() {
      let request = OmniGenAudioCostAndGenerateRequest {
        audio_media_tokens: Some(vec![media_token()]),
        ..base_request(CommonAudioModel::SunoRemix)
      };
      assert!(validate_audio_request(&request).is_ok());
    }

    #[test]
    fn seed_audio_rejects_too_many_audio_references() {
      let request = OmniGenAudioCostAndGenerateRequest {
        audio_media_tokens: Some(vec![media_token(), media_token(), media_token(), media_token()]),
        ..base_request(CommonAudioModel::SeedAudio1p0)
      };
      assert!(validate_audio_request(&request).is_err());
    }

    #[test]
    fn seed_audio_rejects_combined_audio_and_image_references() {
      let request = OmniGenAudioCostAndGenerateRequest {
        audio_media_tokens: Some(vec![media_token()]),
        image_media_tokens: Some(vec![media_token()]),
        ..base_request(CommonAudioModel::SeedAudio1p0)
      };
      assert!(validate_audio_request(&request).is_err());
    }
  }

  mod output_control_tests {
    use super::*;

    #[test]
    fn seed_audio_rejects_unsupported_sample_rate() {
      let request = OmniGenAudioCostAndGenerateRequest {
        sample_rate_hz: Some(11025),
        ..base_request(CommonAudioModel::SeedAudio1p0)
      };
      assert!(validate_audio_request(&request).is_err());
    }

    #[test]
    fn seed_audio_accepts_supported_controls() {
      let request = OmniGenAudioCostAndGenerateRequest {
        sample_rate_hz: Some(24000),
        speed: Some(1.5),
        volume: Some(0.75),
        pitch: Some(-3.0),
        ..base_request(CommonAudioModel::SeedAudio1p0)
      };
      assert!(validate_audio_request(&request).is_ok());
    }

    #[test]
    fn seed_audio_rejects_out_of_range_speed() {
      let request = OmniGenAudioCostAndGenerateRequest {
        speed: Some(3.0),
        ..base_request(CommonAudioModel::SeedAudio1p0)
      };
      assert!(validate_audio_request(&request).is_err());
    }

    #[test]
    fn seed_audio_rejects_out_of_range_pitch() {
      let request = OmniGenAudioCostAndGenerateRequest {
        pitch: Some(13.0),
        ..base_request(CommonAudioModel::SeedAudio1p0)
      };
      assert!(validate_audio_request(&request).is_err());
    }
  }

  fn base_request(model: CommonAudioModel) -> OmniGenAudioCostAndGenerateRequest {
    OmniGenAudioCostAndGenerateRequest {
      idempotency_token: None,
      model: Some(model),
      prompt: Some("a corgi barking in the rain".to_string()),
      style_prompt: None,
      audio_media_tokens: None,
      image_media_tokens: None,
      seed_audio_mode: None,
      video_media_token: None,
      target_language: None,
      source_duration_millis: None,
      keep_lyrics: None,
      is_instrumental: None,
      is_loopable: None,
      bpm: None,
      musical_key: None,
      sample_rate_hz: None,
      speed: None,
      volume: None,
      pitch: None,
    }
  }

  fn media_token() -> MediaFileToken {
    MediaFileToken::new("mf_test123".to_string())
  }
}

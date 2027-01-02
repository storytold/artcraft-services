use crate::api::character_list_ref::CharacterListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_video_model::RouterVideoModel;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::providers::fal::minimax_h3::build::{check_reference_counts, plan_aspect_ratio};
use crate::generate::generate_video::video_generation_draft::VideoGenerationDraftRequest;
use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;

use super::cost::KinoviMinimaxH3Cost;
use super::draft::KinoviMinimaxH3Draft;

pub const MIN_DURATION_SECONDS: u16 = 4;
const MAX_DURATION_SECONDS: u16 = 15;
const DEFAULT_DURATION_SECONDS: u16 = 5;
pub const MAX_PROMPT_UTF16_UNITS: u16 = 10_000;
pub(super) const MIN_REFERENCE_DURATION_MILLIS: u64 = 2_000;
pub(super) const MAX_REFERENCE_DURATION_MILLIS: u64 = 15_000;

pub fn build_kinovi_minimax_h3(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  validate_kinovi_minimax_h3_inputs(&builder)?;
  let prompt = builder.prompt.as_deref().unwrap_or_default().trim().to_owned();
  let aspect_ratio = plan_aspect_ratio(builder.aspect_ratio, builder.request_mismatch_mitigation_strategy)?.map(|ratio| ratio.as_str());
  let cost = KinoviMinimaxH3Cost::from_builder(&builder)?;
  Ok(VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviMinimaxH3(KinoviMinimaxH3Draft { prompt, aspect_ratio, start_frame: builder.start_frame, end_frame: builder.end_frame, images: builder.reference_images, videos: builder.reference_videos, audio: builder.reference_audio, cost })))
}

pub fn validate_kinovi_minimax_h3_inputs(builder: &GenerateVideoRequestBuilder) -> Result<(), ArtcraftRouterError> {
  let prompt = builder.prompt.as_deref().unwrap_or_default().trim();
  if prompt.is_empty() || prompt.encode_utf16().count() > usize::from(MAX_PROMPT_UTF16_UNITS) {
    return Err(invalid("MiniMax H3 requires a prompt of up to 10,000 characters"));
  }

  validate_kinovi_minimax_h3_media(builder)
}

pub fn validate_kinovi_minimax_h3_media(builder: &GenerateVideoRequestBuilder) -> Result<(), ArtcraftRouterError> {
  let (images, videos, audio) = builder.reference_counts();
  if matches!(builder.model, RouterVideoModel::MinimaxH3Max) {
    if images > 9 || videos > 3 || audio > 3 {
      return Err(invalid("MiniMax H3 Max accepts up to 9 images, 3 videos and 3 audio clips"));
    }
    if builder.video_batch_count.unwrap_or(1) != 1 {
      return Err(invalid("MiniMax H3 Max generates one video per job"));
    }
    if matches!(&builder.reference_character_tokens, Some(CharacterListRef::CharacterTokens(tokens)) if !tokens.is_empty()) {
      return Err(invalid("MiniMax H3 Max does not support character tokens"));
    }
    if builder.start_frame.is_none() {
      match builder.aspect_ratio {
        None | Some(RouterAspectRatio::WideSixteenByNine | RouterAspectRatio::TallNineBySixteen
          | RouterAspectRatio::WideTwentyOneByNine | RouterAspectRatio::WideFourByThree
          | RouterAspectRatio::TallThreeByFour | RouterAspectRatio::Square) => {},
        Some(RouterAspectRatio::Auto) if images + videos + audio > 0 => {},
        _ => return Err(invalid("Unsupported aspect ratio for this MiniMax H3 Max mode")),
      }
    }
  } else {
    check_reference_counts(images, videos, audio)?;
  }
  plan_minimax_h3_duration(builder)?;
  if (builder.start_frame.is_some() || builder.end_frame.is_some()) && images + videos + audio > 0 {
    return Err(invalid("MiniMax H3 accepts keyframes or Omni references in separate modes"));
  }
  if builder.end_frame.is_some() && builder.start_frame.is_none() {
    return Err(invalid("MiniMax H3 needs a first frame when a last frame is provided"));
  }
  Ok(())
}

pub fn validate_kinovi_minimax_h3_reference_durations(durations_millis: &[Option<u64>]) -> Result<u64, ArtcraftRouterError> {
  let mut total = 0;
  for duration in durations_millis {
    let duration = duration.ok_or_else(|| invalid("Could not measure the MiniMax H3 reference duration"))?;
    if !(MIN_REFERENCE_DURATION_MILLIS..=MAX_REFERENCE_DURATION_MILLIS).contains(&duration) {
      return Err(invalid("Each MiniMax H3 video or audio reference must be 2–15 seconds"));
    }
    total += duration;
    if total > MAX_REFERENCE_DURATION_MILLIS {
      return Err(invalid("MiniMax H3 supports up to 15 seconds of video references and 15 seconds of audio references"));
    }
  }
  Ok(total)
}

pub(super) fn plan_minimax_h3_duration(builder: &GenerateVideoRequestBuilder) -> Result<u16, ArtcraftRouterError> {
  let duration = builder.duration_seconds.unwrap_or(DEFAULT_DURATION_SECONDS);
  if matches!(builder.model, RouterVideoModel::MinimaxH3Max) && !(5..=MAX_DURATION_SECONDS).contains(&duration) {
    return Err(invalid("MiniMax H3 Max duration must be 5–15 seconds"));
  }
  if !(MIN_DURATION_SECONDS..=MAX_DURATION_SECONDS).contains(&duration) {
    return Err(invalid("MiniMax H3 duration must be 4–15 seconds"));
  }
  Ok(duration)
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::{image_list_ref::ImageListRef, image_ref::ImageRef};

  #[test]
  fn max_rejects_unsupported_tiers_and_mixed_modes() {
    use crate::api::router_provider::RouterProvider;
    use crate::api::router_resolution::RouterResolution;
    use crate::api::video_list_ref::VideoListRef;

    let base = GenerateVideoRequestBuilder {
      model: RouterVideoModel::MinimaxH3Max, provider: RouterProvider::KinoviWeb,
      prompt: Some("Track the runner".into()), ..Default::default()
    };
    for (resolution, credits) in [(None, 39), (Some(RouterResolution::FourEightyP), 26),
      (Some(RouterResolution::SevenTwentyP), 39)]
    {
      let request = GenerateVideoRequestBuilder { resolution, ..base.clone() };
      let VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviMinimaxH3(draft)) =
        request.build2().unwrap() else { panic!("expected Kinovi H3 draft") };
      assert_eq!(draft.estimate_retail_cost().unwrap().cost_in_credits, Some(credits));
    }
    for invalid in [
      GenerateVideoRequestBuilder { duration_seconds: Some(4), ..base.clone() },
      GenerateVideoRequestBuilder { duration_seconds: Some(16), ..base.clone() },
      GenerateVideoRequestBuilder { video_batch_count: Some(2), ..base.clone() },
      GenerateVideoRequestBuilder { resolution: Some(RouterResolution::TwoK), ..base.clone() },
      GenerateVideoRequestBuilder { aspect_ratio: Some(RouterAspectRatio::Auto), ..base.clone() },
      GenerateVideoRequestBuilder { reference_images: Some(ImageListRef::Urls(vec!["a".into(); 10])), ..base.clone() },
      GenerateVideoRequestBuilder { reference_videos: Some(VideoListRef::Urls(vec!["v".into(); 4])), ..base.clone() },
      GenerateVideoRequestBuilder {
        reference_images: Some(ImageListRef::Urls(vec!["a".into()])),
        start_frame: Some(ImageRef::Url("b".into())), ..base
      },
    ] {
      assert!(invalid.build2().is_err());
    }
  }

  #[test]
  fn rejects_invalid_inputs_before_media_upload() {
    let base = GenerateVideoRequestBuilder { prompt: Some("A landscape".to_owned()), ..Default::default() };
    let start_frame = Some(ImageRef::Url("https://example.test/first.png".to_owned()));
    assert!(validate_kinovi_minimax_h3_inputs(&base).is_ok());
    for invalid in [GenerateVideoRequestBuilder { duration_seconds: Some(16), ..base.clone() }, GenerateVideoRequestBuilder { prompt: Some(" ".to_owned()), ..base.clone() }, GenerateVideoRequestBuilder { end_frame: start_frame.clone(), ..base.clone() }, GenerateVideoRequestBuilder { start_frame, reference_images: Some(ImageListRef::Urls(vec!["https://example.test/reference.png".to_owned()])), ..base }] {
      assert!(validate_kinovi_minimax_h3_inputs(&invalid).is_err());
    }
  }

  #[test]
  fn checks_each_measured_clip_and_the_combined_duration() {
    assert_eq!(validate_kinovi_minimax_h3_reference_durations(&[Some(2_000), Some(13_000)]).unwrap(), 15_000);
    for invalid in [[Some(1_999), Some(2_000)], [Some(8_000), Some(7_001)], [Some(2_000), None]] {
      assert!(validate_kinovi_minimax_h3_reference_durations(&invalid).is_err());
    }
  }
}

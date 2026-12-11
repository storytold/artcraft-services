use crate::{
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::{
    generate_video_request_builder::GenerateVideoRequestBuilder,
    providers::magi_2::Magi2Settings,
    video_generation_draft::VideoGenerationDraftRequest,
    video_generation_draft_or_request::VideoGenerationDraftOrRequest,
  },
};

use super::draft::KinoviMagi2Draft;

pub fn build_kinovi_magi_2(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = Magi2Settings::from_builder(&builder)?;
  let prompt = builder.prompt.filter(|value| !value.trim().is_empty())
    .ok_or_else(|| ArtcraftRouterError::InvalidInput("MAGI-2 requires a prompt".to_owned()))?;
  Ok(VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviMagi2(
    KinoviMagi2Draft {
      prompt,
      settings,
      start_frame: builder.start_frame,
      end_frame: builder.end_frame,
      images: builder.reference_images,
      videos: builder.reference_videos,
      audio: builder.reference_audio,
    },
  )))
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::{audio_list_ref::AudioListRef, router_provider::RouterProvider, router_video_model::RouterVideoModel};

  #[test]
  fn accepts_an_audio_only_omni_draft_at_the_output_only_rate() {
    let builder = GenerateVideoRequestBuilder {
      model: RouterVideoModel::Magi2,
      provider: RouterProvider::KinoviWeb,
      prompt: Some("Follow the rhythm from Audio 1".to_owned()),
      reference_audio: Some(AudioListRef::Urls(vec!["https://example.com/audio.wav".to_owned()])),
      ..Default::default()
    };
    let draft = builder.build2().unwrap();
    assert!(matches!(draft, VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviMagi2(_))));
    assert_eq!(draft.estimate_cost().unwrap().cost_in_usd_cents, Some(40));
  }

  #[test]
  fn requires_a_generation_prompt() {
    assert!(build_kinovi_magi_2(GenerateVideoRequestBuilder {
      prompt: Some("  ".to_owned()),
      ..Default::default()
    }).is_err());
  }
}

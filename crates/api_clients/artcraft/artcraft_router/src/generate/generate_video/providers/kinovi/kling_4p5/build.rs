use crate::{
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::{generate_video_request_builder::GenerateVideoRequestBuilder, providers::kling_4p5::Kling4p5Settings, video_generation_draft::VideoGenerationDraftRequest, video_generation_draft_or_request::VideoGenerationDraftOrRequest},
};

use super::draft::KinoviKling4p5Draft;

pub fn build_kinovi_kling_4p5(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = Kling4p5Settings::from_builder(&builder)?;
  let prompt = builder.prompt.map(|prompt| prompt.trim().to_owned()).filter(|prompt| !prompt.is_empty()).ok_or_else(|| ArtcraftRouterError::InvalidInput("Kling 4.5 requires a prompt".to_owned()))?;

  Ok(VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviKling4p5(KinoviKling4p5Draft { prompt, settings, start_frame: builder.start_frame, end_frame: builder.end_frame, images: builder.reference_images })))
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::api::{audio_list_ref::AudioListRef, image_list_ref::ImageListRef, image_ref::ImageRef, router_aspect_ratio::RouterAspectRatio, router_provider::RouterProvider, router_resolution::RouterResolution, router_video_model::RouterVideoModel, video_list_ref::VideoListRef};

  #[test]
  fn routes_the_preview_to_kinovi_web_with_the_supplier_rate() {
    let draft = builder().build2().unwrap();
    assert!(matches!(draft, VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviKling4p5(_))));
    assert_eq!(draft.estimate_cost().unwrap().cost_in_usd_cents, Some(192));
  }

  #[test]
  fn rejects_input_combinations_the_provider_does_not_accept() {
    for invalid in [
      GenerateVideoRequestBuilder { duration_seconds: Some(2), ..builder() },
      GenerateVideoRequestBuilder { duration_seconds: Some(46), ..builder() },
      GenerateVideoRequestBuilder { resolution: Some(RouterResolution::SevenTwentyP), ..builder() },
      GenerateVideoRequestBuilder { aspect_ratio: Some(RouterAspectRatio::TallFourByFive), ..builder() },
      GenerateVideoRequestBuilder { video_batch_count: Some(2), ..builder() },
      GenerateVideoRequestBuilder { prompt: Some("  ".into()), ..builder() },
      GenerateVideoRequestBuilder { end_frame: Some(frame()), ..builder() },
      GenerateVideoRequestBuilder { reference_images: Some(images(10)), ..builder() },
      GenerateVideoRequestBuilder { reference_images: Some(images(1)), start_frame: Some(frame()), ..builder() },
      GenerateVideoRequestBuilder { reference_videos: Some(VideoListRef::Urls(vec!["video.mp4".into()])), ..builder() },
      GenerateVideoRequestBuilder { reference_audio: Some(AudioListRef::Urls(vec!["audio.wav".into()])), ..builder() },
    ] {
      assert!(invalid.build2().is_err());
    }
  }

  #[test]
  fn accepts_keyframes_and_nine_image_references_in_separate_modes() {
    let keyframes = GenerateVideoRequestBuilder { start_frame: Some(frame()), end_frame: Some(frame()), ..builder() };
    assert!(keyframes.build2().is_ok());
    for count in [1, 9] {
      let references = GenerateVideoRequestBuilder {
        reference_images: Some(images(count)),
        aspect_ratio: Some(RouterAspectRatio::Auto),
        duration_seconds: Some(3),
        ..builder()
      };
      let settings = Kling4p5Settings::from_builder(&references).unwrap();
      assert_eq!(settings.aspect_ratio.1, "adaptive");
      assert_eq!(references.build2().unwrap().estimate_cost().unwrap().cost_in_usd_cents, Some(58));
    }
  }

  fn builder() -> GenerateVideoRequestBuilder {
    GenerateVideoRequestBuilder { model: RouterVideoModel::Kling4p5, provider: RouterProvider::KinoviWeb, prompt: Some("Fly away from the lighthouse".into()), ..Default::default() }
  }

  fn frame() -> ImageRef {
    ImageRef::Url("https://example.com/frame.png".into())
  }

  fn images(count: usize) -> ImageListRef {
    ImageListRef::Urls(vec!["https://example.com/reference.png".into(); count])
  }
}

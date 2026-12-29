use crate::{
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::{
    generate_video_request_builder::GenerateVideoRequestBuilder,
    providers::seedance_2p6::Seedance2p6Settings,
    video_generation_draft::VideoGenerationDraftRequest,
    video_generation_draft_or_request::VideoGenerationDraftOrRequest,
  },
};

use super::draft::KinoviSeedance2p6Draft;

pub fn build_kinovi_seedance_2p6(builder: GenerateVideoRequestBuilder) -> Result<VideoGenerationDraftOrRequest, ArtcraftRouterError> {
  let settings = Seedance2p6Settings::from_builder(&builder)?;
  let prompt = builder.prompt.unwrap_or_default();
  if builder.start_frame.is_none() && !settings.has_references && prompt.trim().is_empty() {
    return Err(ArtcraftRouterError::InvalidInput("Seedance 2.6 text-to-video requires a prompt".to_owned()));
  }
  Ok(VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviSeedance2p6(
    KinoviSeedance2p6Draft {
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
  use crate::api::{
    audio_list_ref::AudioListRef, image_list_ref::ImageListRef, router_provider::RouterProvider,
    router_resolution::RouterResolution, router_video_model::RouterVideoModel, video_list_ref::VideoListRef,
  };

  #[test]
  fn text_generation_requires_a_prompt_and_one_output() {
    let builder = GenerateVideoRequestBuilder {
      provider: RouterProvider::KinoviWeb,
      model: RouterVideoModel::Seedance2p6,
      prompt: Some("Track the subject".to_owned()),
      ..Default::default()
    };
    assert!(matches!(
      builder.clone().build2().unwrap(),
      VideoGenerationDraftOrRequest::Draft(VideoGenerationDraftRequest::KinoviSeedance2p6(_)),
    ));
    assert!(GenerateVideoRequestBuilder {
      prompt: Some(" ".to_owned()),
      ..builder.clone()
    }.build2().is_err());
    assert!(GenerateVideoRequestBuilder {
      video_batch_count: Some(2),
      ..builder
    }.build2().is_err());
  }

  #[test]
  fn flash_enforces_its_resolution_and_reference_limits() {
    let flash = GenerateVideoRequestBuilder {
      model: RouterVideoModel::Seedance2p6Flash,
      provider: RouterProvider::KinoviWeb,
      reference_images: Some(ImageListRef::Urls(vec!["https://example.com/image.png".to_owned(); 10])),
      reference_videos: Some(VideoListRef::Urls(vec!["https://example.com/video.mp4".to_owned(); 5])),
      reference_audio: Some(AudioListRef::Urls(vec!["https://example.com/track.wav".to_owned(); 5])),
      ..Default::default()
    };
    assert!(flash.clone().build2().is_ok());
    for builder in [
      GenerateVideoRequestBuilder {
        resolution: Some(RouterResolution::FourK),
        ..flash.clone()
      },
      GenerateVideoRequestBuilder {
        reference_images: Some(ImageListRef::Urls(vec!["https://example.com/image.png".to_owned(); 11])),
        ..flash.clone()
      },
      GenerateVideoRequestBuilder {
        reference_videos: Some(VideoListRef::Urls(vec!["https://example.com/video.mp4".to_owned(); 6])),
        ..flash.clone()
      },
      GenerateVideoRequestBuilder {
        reference_audio: Some(AudioListRef::Urls(vec!["https://example.com/track.wav".to_owned(); 6])),
        ..flash
      },
    ] {
      assert!(builder.clone().build2().is_err());
      assert!(GenerateVideoRequestBuilder {
        model: RouterVideoModel::Seedance2p6,
        ..builder
      }.build2().is_ok());
    }
  }

  #[test]
  fn standalone_audio_reference_uses_output_only_rate() {
    let builder = GenerateVideoRequestBuilder {
      provider: RouterProvider::KinoviWeb,
      model: RouterVideoModel::Seedance2p6,
      reference_audio: Some(AudioListRef::Urls(vec!["https://example.com/track.wav".to_owned()])),
      ..Default::default()
    };
    let draft = builder.build2().unwrap();
    assert_eq!(draft.estimate_cost().unwrap().cost_in_usd_cents, Some(134));
  }
}

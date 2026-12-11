use kinovi_web_client::generate::video::generate_magi_2::{GenerateMagi2Request, Magi2Input};

use crate::api::{
  audio_list_ref::AudioListRef, image_list_ref::ImageListRef, image_ref::ImageRef, video_list_ref::VideoListRef,
};
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::{
  providers::{artcraft::magi_2::cost::estimate_magi_2_supplier_cost, magi_2::Magi2Settings},
  video_generation_cost_estimate::VideoGenerationCostEstimate,
  video_generation_draft_context::VideoGenerationDraftContext,
};

use super::super::resolve::{
  audio_list_ref_into_urls_or_tokens, image_list_ref_into_urls_or_tokens, resolve_and_upload_list,
  resolve_and_upload_single, video_list_ref_into_urls_or_tokens,
};
use super::request::KinoviMagi2Request;

#[derive(Clone, Debug)]
pub struct KinoviMagi2Draft {
  pub(super) prompt: String,
  pub(super) settings: Magi2Settings,
  pub(super) start_frame: Option<ImageRef>,
  pub(super) end_frame: Option<ImageRef>,
  pub(super) images: Option<ImageListRef>,
  pub(super) videos: Option<VideoListRef>,
  pub(super) audio: Option<AudioListRef>,
}

impl KinoviMagi2Draft {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_magi_2_supplier_cost(self.settings.duration)
  }

  pub async fn to_request(self, context: &VideoGenerationDraftContext<'_>) -> Result<KinoviMagi2Request, ArtcraftRouterError> {
    let session = &context.get_kinovi_web_client_ref()?.session;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let input = if let Some(first) = resolve_and_upload_single(session, self.start_frame, map, paths).await? {
      let last = resolve_and_upload_single(session, self.end_frame, map, paths).await?;
      Magi2Input::Keyframes { first, last }
    } else {
      let image_urls = resolve_and_upload_list(
        session, self.images.map(image_list_ref_into_urls_or_tokens), map, paths,
      ).await?;
      let video_urls = resolve_and_upload_list(
        session, self.videos.map(video_list_ref_into_urls_or_tokens), map, paths,
      ).await?;
      let audio_urls = resolve_and_upload_list(
        session, self.audio.map(audio_list_ref_into_urls_or_tokens), map, paths,
      ).await?;
      if image_urls.is_none() && video_urls.is_none() && audio_urls.is_none() {
        Magi2Input::Text
      } else {
        Magi2Input::References { image_urls, video_urls, audio_urls }
      }
    };

    Ok(KinoviMagi2Request {
      request: GenerateMagi2Request {
        prompt: self.prompt,
        aspect_ratio: self.settings.provider_aspect_ratio(),
        duration_seconds: self.settings.duration,
        generate_audio: self.settings.generate_audio,
        input,
      },
    })
  }
}

use enums::common::generation::{
  common_bitrate::CommonBitrate, common_resolution::CommonResolution,
  common_video_output_format::CommonVideoOutputFormat,
};
use kinovi_web_client::generate::video::generate_seedance_2p6::{GenerateSeedance2p6Request, Seedance2p6Input};

use crate::api::{
  audio_list_ref::AudioListRef, image_list_ref::ImageListRef, image_ref::ImageRef, video_list_ref::VideoListRef,
};
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::{
  providers::{artcraft::seedance_2p6::cost::estimate_seedance_2p6_supplier_cost, seedance_2p6::Seedance2p6Settings},
  video_generation_cost_estimate::VideoGenerationCostEstimate,
  video_generation_draft_context::VideoGenerationDraftContext,
};

use super::super::resolve::{
  audio_list_ref_into_urls_or_tokens, image_list_ref_into_urls_or_tokens, resolve_and_upload_list,
  resolve_and_upload_single, video_list_ref_into_urls_or_tokens,
};
use super::request::KinoviSeedance2p6Request;

#[derive(Clone, Debug)]
pub struct KinoviSeedance2p6Draft {
  pub(super) prompt: String,
  pub(super) settings: Seedance2p6Settings,
  pub(super) start_frame: Option<ImageRef>,
  pub(super) end_frame: Option<ImageRef>,
  pub(super) images: Option<ImageListRef>,
  pub(super) videos: Option<VideoListRef>,
  pub(super) audio: Option<AudioListRef>,
}

impl KinoviSeedance2p6Draft {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_seedance_2p6_supplier_cost(&self.settings)
  }

  pub async fn to_request(self, context: &VideoGenerationDraftContext<'_>) -> Result<KinoviSeedance2p6Request, ArtcraftRouterError> {
    let session = &context.get_kinovi_web_client_ref()?.session;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let input = if let Some(first) = resolve_and_upload_single(session, self.start_frame, map, paths).await? {
      let last = resolve_and_upload_single(session, self.end_frame, map, paths).await?;
      Seedance2p6Input::Keyframes { first, last }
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
        Seedance2p6Input::Text
      } else {
        Seedance2p6Input::References { image_urls, video_urls, audio_urls }
      }
    };

    Ok(KinoviSeedance2p6Request {
      request: GenerateSeedance2p6Request {
        variant: self.settings.variant,
        prompt: self.prompt,
        aspect_ratio: self.settings.provider_aspect_ratio(),
        duration_seconds: self.settings.duration,
        generate_audio: self.settings.generate_audio,
        output_resolution: match self.settings.resolution {
          CommonResolution::FourK => "4k",
          CommonResolution::TenEightyP => "1080p",
          _ => "720p",
        },
        high_bitrate: self.settings.bitrate == CommonBitrate::High,
        mov_output: self.settings.output_format == CommonVideoOutputFormat::Mov,
        input,
      },
      settings: self.settings,
    })
  }
}

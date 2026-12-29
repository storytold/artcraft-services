use kinovi_web_client::generate::video::generate_minimax_h3::{GenerateMinimaxH3Request, MinimaxH3Input};

use crate::api::{audio_list_ref::AudioListRef, image_list_ref::ImageListRef, image_ref::ImageRef, video_list_ref::VideoListRef};
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::video_generation_draft_context::VideoGenerationDraftContext;

use super::super::resolve::{audio_list_ref_into_urls_or_tokens, image_list_ref_into_urls_or_tokens, resolve_and_upload_list, resolve_and_upload_single, video_list_ref_into_urls_or_tokens};
use super::cost::KinoviMinimaxH3Cost;
use super::request::KinoviMinimaxH3Request;

#[derive(Clone, Debug)]
pub struct KinoviMinimaxH3Draft {
  pub(super) prompt: String,
  pub(super) aspect_ratio: Option<&'static str>,
  pub(super) start_frame: Option<ImageRef>,
  pub(super) end_frame: Option<ImageRef>,
  pub(super) images: Option<ImageListRef>,
  pub(super) videos: Option<VideoListRef>,
  pub(super) audio: Option<AudioListRef>,
  pub(super) cost: KinoviMinimaxH3Cost,
}

impl KinoviMinimaxH3Draft {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    self.cost.estimate_supplier()
  }

  pub fn estimate_retail_cost(&self) -> Result<VideoGenerationCostEstimate, ArtcraftRouterError> {
    self.cost.estimate_retail()
  }

  pub async fn to_request(self, context: &VideoGenerationDraftContext<'_>) -> Result<KinoviMinimaxH3Request, ArtcraftRouterError> {
    let session = &context.get_kinovi_web_client_ref()?.session;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let input = if let Some(first) = resolve_and_upload_single(session, self.start_frame, map, paths).await? {
      let last = resolve_and_upload_single(session, self.end_frame, map, paths).await?;
      MinimaxH3Input::Keyframes { first, last }
    } else {
      let image_urls = resolve_and_upload_list(session, self.images.map(image_list_ref_into_urls_or_tokens), map, paths).await?;
      let video_urls = resolve_and_upload_list(session, self.videos.map(video_list_ref_into_urls_or_tokens), map, paths).await?;
      let audio_urls = resolve_and_upload_list(session, self.audio.map(audio_list_ref_into_urls_or_tokens), map, paths).await?;
      if image_urls.is_none() && video_urls.is_none() && audio_urls.is_none() {
        MinimaxH3Input::Text { aspect_ratio: self.aspect_ratio }
      } else {
        MinimaxH3Input::References { aspect_ratio: self.aspect_ratio, image_urls, video_urls, audio_urls }
      }
    };
    Ok(KinoviMinimaxH3Request { request: GenerateMinimaxH3Request { prompt: self.prompt, duration_seconds: self.cost.duration_seconds, resolution: self.cost.resolution, input }, cost: self.cost })
  }
}

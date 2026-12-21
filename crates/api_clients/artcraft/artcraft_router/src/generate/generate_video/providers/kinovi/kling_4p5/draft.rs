use kinovi_web_client::generate::video::generate_kling_4p5::{GenerateKling4p5Request, Kling4p5Input};

use crate::{
  api::{image_list_ref::ImageListRef, image_ref::ImageRef},
  errors::artcraft_router_error::ArtcraftRouterError,
  generate::generate_video::{
    providers::{artcraft::kling_4p5::cost::estimate_kling_4p5_cost, kling_4p5::Kling4p5Settings},
    video_generation_cost_estimate::VideoGenerationCostEstimate,
    video_generation_draft_context::VideoGenerationDraftContext,
  },
};

use super::super::resolve::{image_list_ref_into_urls_or_tokens, resolve_and_upload_list, resolve_and_upload_single};
use super::request::KinoviKling4p5Request;

#[derive(Clone, Debug)]
pub struct KinoviKling4p5Draft {
  pub(super) prompt: String,
  pub(super) settings: Kling4p5Settings,
  pub(super) start_frame: Option<ImageRef>,
  pub(super) end_frame: Option<ImageRef>,
  pub(super) images: Option<ImageListRef>,
}

impl KinoviKling4p5Draft {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_kling_4p5_cost(self.settings.resolution, self.settings.duration, false)
  }

  pub async fn to_request(self, context: &VideoGenerationDraftContext<'_>) -> Result<KinoviKling4p5Request, ArtcraftRouterError> {
    let session = &context.get_kinovi_web_client_ref()?.session;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let aspect_ratio = self.settings.aspect_ratio.1;
    let input = if let Some(first) = resolve_and_upload_single(session, self.start_frame, map, paths).await? {
      let last = resolve_and_upload_single(session, self.end_frame, map, paths).await?;
      Kling4p5Input::Keyframes { first, last }
    } else if let Some(image_urls) = resolve_and_upload_list(session, self.images.map(image_list_ref_into_urls_or_tokens), map, paths).await? {
      Kling4p5Input::References { image_urls, aspect_ratio }
    } else {
      Kling4p5Input::Text { aspect_ratio }
    };

    Ok(KinoviKling4p5Request { request: GenerateKling4p5Request { prompt: self.prompt, duration_seconds: self.settings.duration, resolution: self.settings.resolution, input } })
  }
}

use kinovi_web_client::generate::video::generate_happy_wan_1p0::GenerateHappyWan1p0Request;

use crate::api::image_ref::ImageRef;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::providers::happy_wan_1p0::HappyWanSettings;
use crate::generate::generate_video::providers::kinovi::resolve::resolve_and_upload_single;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::video_generation_draft_context::VideoGenerationDraftContext;

use super::request::KinoviHappyWan1p0Request;

#[derive(Clone, Debug)]
pub struct KinoviHappyWan1p0Draft {
  pub(crate) prompt: String,
  pub(crate) settings: HappyWanSettings,
  pub(crate) start_frame: Option<ImageRef>,
  pub(crate) end_frame: Option<ImageRef>,
}

impl KinoviHappyWan1p0Draft {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    self.settings.estimate_supplier_cost()
  }

  pub async fn to_request(self, context: &VideoGenerationDraftContext<'_>) -> Result<KinoviHappyWan1p0Request, ArtcraftRouterError> {
    let client = context.get_kinovi_web_client_ref()?;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let start = resolve_and_upload_single(&client.session, self.start_frame, map, paths).await?;
    let end = resolve_and_upload_single(&client.session, self.end_frame, map, paths).await?;
    let request = GenerateHappyWan1p0Request {
      prompt: self.prompt,
      aspect_ratio: self.settings.provider_aspect_ratio,
      output_resolution: self.settings.provider_resolution,
      duration_seconds: self.settings.duration_seconds,
      generate_audio: self.settings.generate_audio,
      uploaded_keyframes: start.into_iter().chain(end).collect(),
    };
    Ok(KinoviHappyWan1p0Request { request, settings: self.settings })
  }
}

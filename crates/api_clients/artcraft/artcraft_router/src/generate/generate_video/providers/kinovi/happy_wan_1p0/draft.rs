use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::HappyWanOperation;
use enums::common::generation::common_video_output_format::CommonVideoOutputFormat;
use kinovi_web_client::generate::video::generate_happy_wan_1p0::{GenerateHappyWan1p0Request, HappyWanInput};

use crate::api::audio_list_ref::AudioListRef;
use crate::api::image_list_ref::ImageListRef;
use crate::api::image_ref::ImageRef;
use crate::api::video_list_ref::VideoListRef;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::providers::happy_wan_1p0::HappyWanSettings;
use crate::generate::generate_video::providers::kinovi::resolve::{
  audio_list_ref_into_urls_or_tokens, image_list_ref_into_urls_or_tokens, resolve_and_upload_list,
  resolve_and_upload_single, video_list_ref_into_urls_or_tokens,
};
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::video_generation_draft_context::VideoGenerationDraftContext;

use super::request::KinoviHappyWan1p0Request;

#[derive(Clone, Debug)]
pub struct KinoviHappyWan1p0Draft {
  pub(crate) prompt: String,
  pub(crate) settings: HappyWanSettings,
  pub(crate) start_frame: Option<ImageRef>,
  pub(crate) end_frame: Option<ImageRef>,
  pub(crate) reference_images: Option<ImageListRef>,
  pub(crate) reference_videos: Option<VideoListRef>,
  pub(crate) reference_audio: Option<AudioListRef>,
}

impl KinoviHappyWan1p0Draft {
  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    self.settings.estimate_supplier_cost()
  }

  pub async fn to_request(self, context: &VideoGenerationDraftContext<'_>) -> Result<KinoviHappyWan1p0Request, ArtcraftRouterError> {
    let client = context.get_kinovi_web_client_ref()?;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let session = &client.session;
    let input = if self.start_frame.is_some() {
      let start = resolve_and_upload_single(session, self.start_frame, map, paths).await?;
      let end = resolve_and_upload_single(session, self.end_frame, map, paths).await?;
      HappyWanInput::Keyframes(start.into_iter().chain(end).collect())
    } else {
      let image_urls = resolve_and_upload_list(
        session, self.reference_images.map(image_list_ref_into_urls_or_tokens), map, paths,
      ).await?;
      let video_urls = resolve_and_upload_list(
        session, self.reference_videos.map(video_list_ref_into_urls_or_tokens), map, paths,
      ).await?;
      let audio_urls = resolve_and_upload_list(
        session, self.reference_audio.map(audio_list_ref_into_urls_or_tokens), map, paths,
      ).await?;
      match self.settings.operation {
        Some(HappyWanOperation::Edit) => HappyWanInput::Edit {
          video_urls: video_urls.unwrap_or_default(), image_urls, audio_urls,
        },
        Some(HappyWanOperation::Extend) => HappyWanInput::Extend(video_urls.unwrap_or_default()),
        None if image_urls.is_some() || video_urls.is_some() || audio_urls.is_some() =>
          HappyWanInput::References { image_urls, video_urls, audio_urls },
        None => HappyWanInput::Text,
      }
    };
    let request = GenerateHappyWan1p0Request {
      prompt: self.prompt,
      aspect_ratio: self.settings.provider_aspect_ratio,
      output_resolution: self.settings.provider_resolution,
      duration_seconds: self.settings.duration_seconds,
      generate_audio: self.settings.generate_audio,
      output_format: self.settings.output_format.map(|format| match format {
        CommonVideoOutputFormat::Mp4 => "mp4",
        CommonVideoOutputFormat::Mov => "mov",
      }),
      input,
    };
    Ok(KinoviHappyWan1p0Request { request, settings: self.settings })
  }
}

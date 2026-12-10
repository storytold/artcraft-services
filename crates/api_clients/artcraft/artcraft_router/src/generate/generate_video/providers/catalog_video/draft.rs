use enums::common::generation::common_video_model::CommonVideoModel;
use serde_json::{json, Value};

use crate::api::image_list_ref::ImageListRef;
use crate::api::image_ref::ImageRef;
use crate::api::router_provider::RouterProvider;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::generate_video_request_builder::GenerateVideoRequestBuilder;
use crate::generate::generate_video::providers::kinovi::resolve::{
  image_list_ref_into_urls_or_tokens, resolve_and_upload_list, resolve_and_upload_single,
};
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::video_generation_draft_context::VideoGenerationDraftContext;

use super::build::{invalid, InputMode, Settings};
use super::request::{estimate_cost, CatalogVideoRequest, Submission};

#[derive(Clone, Debug)]
pub struct CatalogVideoDraft {
  settings: Settings,
  prompt: Option<String>,
  start_frame: Option<ImageRef>,
  end_frame: Option<ImageRef>,
  reference_images: Option<ImageListRef>,
}

impl CatalogVideoDraft {
  pub(crate) fn new(builder: GenerateVideoRequestBuilder, settings: Settings) -> Result<Self, ArtcraftRouterError> {
    let prompt = builder.prompt.filter(|prompt| !prompt.trim().is_empty());
    match (settings.model, settings.mode) {
      (CommonVideoModel::ViduQ4, InputMode::Text) => {
        return Err(invalid("Vidu Q4 requires a first frame or reference images"));
      },
      (CommonVideoModel::ViduQ4, InputMode::References) if prompt.is_none() => {
        return Err(invalid("Vidu Q4 reference-to-video requires a prompt"));
      },
      (CommonVideoModel::Seedance2p5Flash, InputMode::Text) if prompt.is_none() => {
        return Err(invalid("Seedance 2.5 Flash requires a prompt or images"));
      },
      _ => {},
    }
    Ok(Self {
      settings,
      prompt,
      start_frame: builder.start_frame,
      end_frame: builder.end_frame,
      reference_images: builder.reference_images,
    })
  }

  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_cost(self.settings, RouterProvider::KinoviWeb)
  }

  pub async fn to_request(
    self,
    context: &VideoGenerationDraftContext<'_>,
  ) -> Result<CatalogVideoRequest, ArtcraftRouterError> {
    let client = context.get_kinovi_web_client_ref()?;
    let map = context.media_file_to_artcraft_url_map;
    let paths = context.predownloaded_media_paths;
    let session = &client.session;
    let image_urls = match self.settings.mode {
      InputMode::References => {
        let references = self.reference_images.map(image_list_ref_into_urls_or_tokens);
        resolve_and_upload_list(session, references, map, paths).await?.unwrap_or_default()
      },
      InputMode::Keyframes => {
        let start = resolve_and_upload_single(session, self.start_frame, map, paths).await?;
        let end = resolve_and_upload_single(session, self.end_frame, map, paths).await?;
        start.into_iter().chain(end).collect()
      },
      InputMode::Text => vec![],
    };
    let (business_type, payload) = kinovi_payload(self.settings, self.prompt, image_urls);
    Ok(CatalogVideoRequest { settings: self.settings, submission: Submission::Kinovi { business_type, payload } })
  }
}

fn kinovi_payload(settings: Settings, prompt: Option<String>, image_urls: Vec<String>) -> (&'static str, Value) {
  let mut payload = json!({ "duration": settings.duration });
  if let Some(prompt) = prompt {
    payload["prompt"] = json!(prompt);
  }
  if !image_urls.is_empty() {
    payload["imageUrls"] = json!(image_urls);
  }
  if settings.model == CommonVideoModel::ViduQ4 {
    payload["resolution"] = json!(settings.resolution_wire);
    payload["generateAudio"] = json!(settings.audio);
    let model = if settings.mode == InputMode::References {
      payload["aspectRatio"] = json!(settings.aspect_ratio_wire);
      "q4/reference-to-video"
    } else {
      "q4/image-to-video"
    };
    payload["model"] = json!(model);
    ("vidu-q4-generation", payload)
  } else {
    payload["model"] = json!("seedance2-5-flash");
    payload["outputResolution"] = json!(settings.resolution_wire);
    payload["generate_audio"] = json!(settings.audio);
    payload["aspectRatio"] = json!(settings.aspect_ratio_wire);
    payload["mode"] = json!(match settings.mode {
      InputMode::Text => "normal",
      InputMode::Keyframes => "keyframe",
      InputMode::References => "reference",
    });
    ("seedance25-flash-video-generation", payload)
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use enums::common::generation::common_aspect_ratio::CommonAspectRatio;
  use enums::common::generation::common_resolution::CommonResolution;

  #[test]
  fn vidu_and_seedance_use_their_web_contracts() {
    let settings = Settings {
      model: CommonVideoModel::ViduQ4,
      resolution: CommonResolution::SevenTwentyP,
      resolution_wire: "720p",
      aspect_ratio: CommonAspectRatio::WideSixteenByNine,
      aspect_ratio_wire: "16:9",
      duration: 5,
      audio: false,
      mode: InputMode::Keyframes,
      supplier_hundredths: 0,
    };
    let first = "https://example.com/first.png".to_string();
    let last = "https://example.com/last.png".to_string();
    let (business_type, payload) = kinovi_payload(settings, None, vec![first.clone()]);
    assert_eq!(business_type, "vidu-q4-generation");
    assert_eq!(payload["model"], "q4/image-to-video");
    assert_eq!(payload["imageUrls"], json!([first]));
    assert!(payload.get("aspectRatio").is_none());
    assert_eq!(payload["generateAudio"], false);
    let refs = Settings { mode: InputMode::References, ..settings };
    let (_, payload) = kinovi_payload(refs, Some("Animate the subject".into()), vec![first.clone()]);
    assert_eq!(payload["model"], "q4/reference-to-video");
    assert_eq!(payload["aspectRatio"], "16:9");


    let flash = Settings { model: CommonVideoModel::Seedance2p5Flash, ..settings };
    let (business_type, payload) = kinovi_payload(flash, None, vec![first.clone(), last.clone()]);
    assert_eq!(business_type, "seedance25-flash-video-generation");
    assert_eq!(payload["mode"], "keyframe");
    assert_eq!(payload["imageUrls"], json!([first, last]));
    assert!(payload.get("uploadedUrls").is_none());
  }

  #[tokio::test]
  async fn flash_text_finalizes_without_media_and_keeps_its_price() {
    use kinovi_web_client::creds::kinovi_web_session::KinoviWebSession;

    use crate::api::router_resolution::RouterResolution;
    use crate::api::router_video_model::RouterVideoModel;
    use crate::client::router_client::RouterClient;
    use crate::client::router_kinovi_web_client::RouterKinoviWebClient;
    use crate::generate::generate_video::video_generation_draft_or_request::VideoGenerationDraftOrRequest;
    use crate::generate::generate_video::video_generation_request::VideoGenerationRequest;

    let builder = GenerateVideoRequestBuilder {
      provider: RouterProvider::KinoviWeb,
      model: RouterVideoModel::Seedance2p5Flash,
      prompt: Some("A flying kite".into()),
      resolution: Some(RouterResolution::FourEightyP),
      ..Default::default()
    };
    let VideoGenerationDraftOrRequest::Draft(draft) = builder.build2().unwrap() else {
      panic!("expected a Kinovi draft");
    };
    let client = RouterClient::KinoviWeb(RouterKinoviWebClient::new(
      KinoviWebSession::from_cookies_string("test-cookie".into()),
    ));
    let context = VideoGenerationDraftContext { client: Some(&client), ..Default::default() };
    assert_eq!(draft.estimate_cost().unwrap().cost_in_usd_cents, Some(41));
    let request = draft.finalize(context).await.unwrap();
    assert!(matches!(request.get_provider(), RouterProvider::KinoviWeb));
    assert_eq!(request.estimate_cost().unwrap().cost_in_usd_cents, Some(41));
    let VideoGenerationRequest::CatalogVideo(request) = request else { panic!("expected catalog video"); };
    let Submission::Kinovi { payload, .. } = request.submission else { panic!("expected Kinovi"); };
    assert_eq!(payload["mode"], "normal");
    assert_eq!(payload["outputResolution"], "480p");
    assert!(payload.get("imageUrls").is_none());
  }

  #[test]
  fn vidu_requires_media_and_a_prompt_for_references() {
    use crate::api::router_video_model::RouterVideoModel;

    let builder = GenerateVideoRequestBuilder {
      provider: RouterProvider::KinoviWeb,
      model: RouterVideoModel::ViduQ4,
      ..Default::default()
    };
    assert!(builder.clone().build2().is_err());
    let with_references = GenerateVideoRequestBuilder {
      reference_images: Some(ImageListRef::Urls(vec!["https://example.com/image.png".into()])),
      ..builder
    };
    assert!(with_references.clone().build2().is_err());
    let prompted = GenerateVideoRequestBuilder { prompt: Some("Animate the subject".into()), ..with_references };
    let draft = prompted.build2().unwrap();
    assert!(matches!(draft.get_provider(), RouterProvider::KinoviWeb));
    assert_eq!(draft.estimate_cost().unwrap().cost_in_usd_cents, Some(45));
  }

}

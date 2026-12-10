use std::sync::Arc;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_image_cost_and_generate_request::OmniGenImageCostAndGenerateRequest;
use serde_json::{json, Value};

use crate::api::image_list_ref::ImageListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_image_model::RouterImageModel;
use crate::api::router_provider::RouterProvider;
use crate::api::router_resolution::RouterResolution;
use crate::client::router_client::RouterClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::client_error::ClientError;
use crate::generate::generate_image::generate_image_request_builder::GenerateImageRequestBuilder;
use crate::generate::generate_image::generate_image_response::{FalImageResponsePayload, GenerateImageResponse};
use crate::generate::generate_image::image_generation_cost_estimate::ImageGenerationCostEstimate;
use crate::generate::generate_image::image_generation_draft_or_request::ImageGenerationDraftOrRequest;
use crate::generate::generate_image::image_generation_request::ImageGenerationRequest;
use crate::generate::generate_image::providers::artcraft::build_common::build_artcraft_omni_image_request;
use crate::generate::generate_image::providers::artcraft::request_common::send_artcraft_omni_image_request;

pub const MAX_REFERENCE_IMAGES: u8 = 10;

const TEXT_ENDPOINT: &str = "blackforestlabs/flux-3.1/text-to-image";
const EDIT_ENDPOINT: &str = "blackforestlabs/flux-3.1/edit-image";
const RETAIL_PERCENT: u64 = 115;

#[derive(Clone, Debug)]
pub struct Flux3p1ImageRequest {
  cost_cents: u64,
  request: Request,
}

#[derive(Clone, Debug)]
enum Request {
  Artcraft(OmniGenImageCostAndGenerateRequest),
  Fal { endpoint: &'static str, payload: Value },
}

pub fn build_flux_3p1_image(builder: GenerateImageRequestBuilder) -> Result<ImageGenerationDraftOrRequest, ArtcraftRouterError> {
  // Fal charges the same per output for text generation and reference edits.
  let (resolution, supplier_cents) = match builder.resolution {
    None | Some(RouterResolution::OneK) => ("1k", 3_u64),
    Some(RouterResolution::TwoK) => ("2k", 6),
    Some(RouterResolution::FourK) => ("4k", 28),
    _ => return Err(invalid("FLUX 3.1 supports 1K, 2K, and 4K")),
  };
  if builder.image_batch_count.unwrap_or(1) != 1 {
    return Err(invalid("FLUX 3.1 generates one image per request"));
  }
  let image_count = match &builder.image_inputs {
    Some(ImageListRef::Urls(urls)) => urls.len(),
    Some(ImageListRef::MediaFileTokens(tokens)) => tokens.len(),
    None => 0,
  };
  if image_count > usize::from(MAX_REFERENCE_IMAGES) {
    return Err(invalid("FLUX 3.1 supports up to 10 reference images"));
  }
  let ratio = aspect_ratio(builder.aspect_ratio)?;

  let (request, cost_cents) = match builder.provider {
    RouterProvider::Artcraft => {
      if matches!(&builder.image_inputs, Some(ImageListRef::Urls(urls)) if !urls.is_empty()) {
        return Err(ClientError::ArtcraftOnlySupportsMediaTokens.into());
      }
      let omni = build_artcraft_omni_image_request(builder, RouterImageModel::Flux3p1Image)?;
      (Request::Artcraft(omni), (supplier_cents * RETAIL_PERCENT).div_ceil(100))
    },
    RouterProvider::Fal => {
      let prompt = builder.prompt.as_deref().filter(|prompt| !prompt.trim().is_empty()).ok_or_else(|| invalid("FLUX 3.1 requires a prompt"))?;
      let mut payload = json!({
        "prompt": prompt,
        "resolution": resolution,
        "aspect_ratio": ratio,
        "output_format": "png",
      });
      let endpoint = match builder.image_inputs {
        Some(ImageListRef::Urls(urls)) if !urls.is_empty() => {
          payload["image_urls"] = json!(urls);
          EDIT_ENDPOINT
        },
        Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => {
          return Err(ClientError::FalOnlySupportsUrls.into());
        },
        _ => TEXT_ENDPOINT,
      };
      (Request::Fal { endpoint, payload }, supplier_cents)
    },
    provider => return Err(ArtcraftRouterError::UnsupportedModel(format!("{:?} on {provider:?}", builder.model))),
  };

  Ok(ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::Flux3p1Image(Flux3p1ImageRequest { cost_cents, request })))
}

impl Flux3p1ImageRequest {
  pub fn provider(&self) -> RouterProvider {
    match self.request {
      Request::Artcraft(_) => RouterProvider::Artcraft,
      Request::Fal { .. } => RouterProvider::Fal,
    }
  }

  pub fn estimate_cost(&self) -> ImageGenerationCostEstimate {
    ImageGenerationCostEstimate { cost_in_credits: Some(self.cost_cents), cost_in_usd_cents: Some(self.cost_cents), is_free: false, is_unlimited: false, is_rate_limited: false, has_watermark: false, failures_are_refunded: None }
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateImageResponse, ArtcraftRouterError> {
    match &self.request {
      Request::Artcraft(request) => send_artcraft_omni_image_request(request, client.get_artcraft_client_ref()?).await,
      Request::Fal { endpoint, payload } => {
        let response = client.get_fal_client_ref()?.submit(endpoint, payload).await?;
        Ok(GenerateImageResponse::Fal(FalImageResponsePayload { request_id: response.request_id, gateway_request_id: response.gateway_request_id, maybe_status_url: response.status_url, maybe_response_url: response.response_url, maybe_outbound_request: Some(Arc::new(payload.clone())) }))
      },
    }
  }
}

fn aspect_ratio(ratio: Option<RouterAspectRatio>) -> Result<&'static str, ArtcraftRouterError> {
  use RouterAspectRatio::*;
  match ratio {
    None | Some(Auto) => Ok("auto"),
    Some(Square | SquareHd) => Ok("1:1"),
    Some(WideThreeByTwo) => Ok("3:2"),
    Some(WideFourByThree) => Ok("4:3"),
    Some(WideFiveByFour) => Ok("5:4"),
    Some(Wide | WideSixteenByNine) => Ok("16:9"),
    Some(WideTwentyOneByNine) => Ok("21:9"),
    Some(TallTwoByThree) => Ok("2:3"),
    Some(TallThreeByFour) => Ok("3:4"),
    Some(TallFourByFive) => Ok("4:5"),
    Some(Tall | TallNineBySixteen) => Ok("9:16"),
    _ => Err(invalid("Unsupported FLUX 3.1 aspect ratio")),
  }
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::test_helpers::base_nano_banana_2_image_request;

  const REFERENCE_URL: &str = "https://example.com/reference.png";

  #[test]
  fn estimates_retail_credits_for_each_resolution() {
    for (resolution, credits) in [(None, 4), (Some(RouterResolution::OneK), 4), (Some(RouterResolution::TwoK), 7), (Some(RouterResolution::FourK), 33)] {
      let request = GenerateImageRequestBuilder { provider: RouterProvider::Artcraft, resolution, prompt: None, ..builder() }.build2().unwrap();
      assert_eq!(request.estimate_cost().unwrap().cost_in_credits, Some(credits));
    }
  }

  #[test]
  fn routes_text_and_edits_to_fal_with_the_same_supplier_rate() {
    for (image_inputs, expected_endpoint) in [(None, TEXT_ENDPOINT), (Some(ImageListRef::Urls(vec![REFERENCE_URL.into()])), EDIT_ENDPOINT)] {
      let has_reference = image_inputs.is_some();
      let request = GenerateImageRequestBuilder { image_inputs, aspect_ratio: Some(RouterAspectRatio::WideFiveByFour), resolution: Some(RouterResolution::TwoK), ..builder() }.build2().unwrap();
      assert_eq!(request.estimate_cost().unwrap().cost_in_usd_cents, Some(6));
      let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::Flux3p1Image(request)) = request else {
        panic!("expected FLUX 3.1");
      };
      let Request::Fal { endpoint, payload } = request.request else {
        panic!("expected fal");
      };
      assert_eq!(endpoint, expected_endpoint);
      assert_eq!(payload["resolution"], "2k");
      assert_eq!(payload["aspect_ratio"], "5:4");
      if has_reference {
        assert_eq!(payload["image_urls"], json!([REFERENCE_URL]));
      } else {
        assert!(payload.get("image_urls").is_none());
      }
    }
  }

  fn builder() -> GenerateImageRequestBuilder {
    GenerateImageRequestBuilder { model: RouterImageModel::Flux3p1Image, provider: RouterProvider::Fal, image_batch_count: Some(1), image_inputs: None, ..base_nano_banana_2_image_request() }
  }
}

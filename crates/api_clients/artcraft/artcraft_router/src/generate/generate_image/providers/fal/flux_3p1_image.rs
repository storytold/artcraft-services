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

pub fn build_flux_3p1_image(
  builder: GenerateImageRequestBuilder,
) -> Result<ImageGenerationDraftOrRequest, ArtcraftRouterError> {
  let (text_endpoint, edit_endpoint, rates) = match builder.model {
    RouterImageModel::Flux3p1Image => {
      ("blackforestlabs/flux-3.1/text-to-image", "blackforestlabs/flux-3.1/edit-image", [300, 600, 2800])
    },
    RouterImageModel::Flux3p1ImageFast => {
      ("blackforestlabs/flux-3.1/fast/text-to-image", "blackforestlabs/flux-3.1/fast/edit-image", [150, 400, 1100])
    },
    model => return Err(ArtcraftRouterError::UnsupportedModel(format!("{model:?}"))),
  };
  let (resolution, rate) = match builder.resolution {
    None | Some(RouterResolution::OneK) => ("1k", rates[0]),
    Some(RouterResolution::TwoK) => ("2k", rates[1]),
    Some(RouterResolution::FourK) => ("4k", rates[2]),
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
      let model = builder.model;
      let omni = build_artcraft_omni_image_request(builder, model)?;
      (Request::Artcraft(omni), (rate * RETAIL_PERCENT).div_ceil(10_000))
    },
    RouterProvider::Fal => {
      let prompt = builder
        .prompt
        .as_deref()
        .filter(|prompt| !prompt.trim().is_empty())
        .ok_or_else(|| invalid("FLUX 3.1 requires a prompt"))?;
      let mut payload = json!({
        "prompt": prompt,
        "resolution": resolution,
        "aspect_ratio": ratio,
        "output_format": "png",
      });
      let endpoint = match builder.image_inputs {
        Some(ImageListRef::Urls(urls)) if !urls.is_empty() => {
          payload["image_urls"] = json!(urls);
          edit_endpoint
        },
        Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => {
          return Err(ClientError::FalOnlySupportsUrls.into());
        },
        _ => text_endpoint,
      };
      (Request::Fal { endpoint, payload }, rate.div_ceil(100))
    },
    provider => return Err(ArtcraftRouterError::UnsupportedModel(format!("{:?} on {provider:?}", builder.model))),
  };
  Ok(ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::Flux3p1Image(Flux3p1ImageRequest {
    cost_cents,
    request,
  })))
}

impl Flux3p1ImageRequest {
  pub fn provider(&self) -> RouterProvider {
    match self.request {
      Request::Artcraft(_) => RouterProvider::Artcraft,
      Request::Fal { .. } => RouterProvider::Fal,
    }
  }

  pub fn estimate_cost(&self) -> ImageGenerationCostEstimate {
    ImageGenerationCostEstimate {
      cost_in_credits: Some(self.cost_cents),
      cost_in_usd_cents: Some(self.cost_cents),
      is_free: false,
      is_unlimited: false,
      is_rate_limited: false,
      has_watermark: false,
      failures_are_refunded: None,
    }
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateImageResponse, ArtcraftRouterError> {
    match &self.request {
      Request::Artcraft(request) => send_artcraft_omni_image_request(request, client.get_artcraft_client_ref()?).await,
      Request::Fal { endpoint, payload } => {
        let response = client.get_fal_client_ref()?.submit(endpoint, payload).await?;
        Ok(GenerateImageResponse::Fal(FalImageResponsePayload {
          request_id: response.request_id,
          gateway_request_id: response.gateway_request_id,
          maybe_status_url: response.status_url,
          maybe_response_url: response.response_url,
          maybe_outbound_request: Some(Arc::new(payload.clone())),
        }))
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

  #[test]
  fn generation_and_edit_use_the_same_rate_at_each_resolution() {
    use RouterResolution::*;
    for (model, family, prices) in [
      (RouterImageModel::Flux3p1Image, "blackforestlabs/flux-3.1", [4, 7, 33]),
      (RouterImageModel::Flux3p1ImageFast, "blackforestlabs/flux-3.1/fast", [2, 5, 13]),
    ] {
      for (resolution, credits) in [OneK, TwoK, FourK].into_iter().zip(prices) {
        let builder = GenerateImageRequestBuilder {
          model,
          provider: RouterProvider::Artcraft,
          resolution: Some(resolution),
          image_batch_count: Some(1),
          image_inputs: None,
          ..base_nano_banana_2_image_request()
        };
        assert_eq!(builder.clone().build2().unwrap().estimate_cost().unwrap().cost_in_credits, Some(credits));
        let edits = GenerateImageRequestBuilder {
          provider: RouterProvider::Fal,
          image_inputs: Some(ImageListRef::Urls(vec!["https://example.com/input.png".into()])),
          ..builder
        };
        let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::Flux3p1Image(state)) =
          edits.build2().unwrap()
        else {
          panic!("expected a FLUX request");
        };
        let Request::Fal { endpoint, payload } = state.request else {
          panic!("expected Fal");
        };
        assert_eq!(endpoint, format!("{family}/edit-image"));
        assert_eq!(payload["image_urls"][0], "https://example.com/input.png");
      }
    }
  }
}

use std::sync::Arc;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_image_cost_and_generate_request::OmniGenImageCostAndGenerateRequest;
use enums::common::generation::common_image_model::CommonImageModel;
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

pub const MAX_REFERENCE_IMAGES: usize = 14;

#[derive(Clone, Debug)]
pub struct NanoBanana2p1Or3Request {
  cost_cents: u64,
  request: Request,
}

#[derive(Clone, Debug)]
enum Request {
  Artcraft(OmniGenImageCostAndGenerateRequest),
  Fal { endpoint: &'static str, payload: Value },
}

pub fn build_nano_banana_2p1_or_3(builder: GenerateImageRequestBuilder) -> Result<ImageGenerationDraftOrRequest, ArtcraftRouterError> {
  let (model, text_endpoint, edit_endpoint, retail_percent) = match builder.model {
    RouterImageModel::NanoBanana2p1 => (CommonImageModel::NanoBanana2p1, "google/nano-banana-2.1", "google/nano-banana-2.1/edit", 115),
    RouterImageModel::NanoBanana3 => (CommonImageModel::NanoBanana3, "google/nano-banana-3", "google/nano-banana-3/edit", 105),
    model => return Err(ArtcraftRouterError::UnsupportedModel(format!("{model:?}"))),
  };
  if builder.image_batch_count.unwrap_or(1) != 1 {
    return Err(invalid("These Nano Banana models produce one image per request"));
  }
  let input_count = match &builder.image_inputs {
    Some(ImageListRef::MediaFileTokens(tokens)) => tokens.len(),
    Some(ImageListRef::Urls(urls)) => urls.len(),
    None => 0,
  };
  if input_count > MAX_REFERENCE_IMAGES {
    return Err(invalid("These Nano Banana models accept up to 14 reference images"));
  }
  // Estimates in hundredths of a cent from fal's image token rates.
  let (resolution, output_price) = match builder.resolution {
    None | Some(RouterResolution::OneK) => ("1K", 400),
    Some(RouterResolution::TwoK) => ("2K", 600),
    Some(RouterResolution::FourK) => ("4K", 1340),
    _ => return Err(invalid("These Nano Banana models support 1K, 2K, and 4K")),
  };
  let aspect_ratio = match builder.aspect_ratio {
    None | Some(RouterAspectRatio::Auto) if input_count > 0 => "auto",
    None | Some(RouterAspectRatio::Auto | RouterAspectRatio::Square | RouterAspectRatio::SquareHd) => "1:1",
    Some(RouterAspectRatio::WideThreeByTwo) => "3:2",
    Some(RouterAspectRatio::TallTwoByThree) => "2:3",
    Some(RouterAspectRatio::WideFourByThree) => "4:3",
    Some(RouterAspectRatio::TallThreeByFour) => "3:4",
    Some(RouterAspectRatio::WideFiveByFour) => "5:4",
    Some(RouterAspectRatio::TallFourByFive) => "4:5",
    Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) => "16:9",
    Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) => "9:16",
    Some(RouterAspectRatio::WideTwentyOneByNine) => "21:9",
    _ => return Err(invalid("Unsupported aspect ratio for this Nano Banana model")),
  };
  let supplier_hundredths_of_cent: u64 = output_price + 20 * input_count as u64;
  let (request, cost_cents) = match builder.provider {
    RouterProvider::Artcraft => {
      if matches!(&builder.image_inputs, Some(ImageListRef::Urls(urls)) if !urls.is_empty()) {
        return Err(ClientError::ArtcraftOnlySupportsMediaTokens.into());
      }
      let request = build_artcraft_omni_image_request(builder, model)?;
      (Request::Artcraft(request), (supplier_hundredths_of_cent * retail_percent).div_ceil(10_000))
    }
    RouterProvider::Fal => {
      let prompt = builder.prompt.as_deref().filter(|prompt| !prompt.trim().is_empty())
        .ok_or_else(|| invalid("Nano Banana requires a prompt"))?;
      let mut payload = json!({
        "prompt": prompt,
        "num_images": 1,
        "resolution": resolution,
        "aspect_ratio": aspect_ratio,
        "output_format": "png",
        "thinking_level": "minimal",
        "limit_generations": true,
      });
      let endpoint = match builder.image_inputs {
        Some(ImageListRef::Urls(urls)) if !urls.is_empty() => {
          payload["image_urls"] = json!(urls);
          edit_endpoint
        }
        Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => {
          return Err(ClientError::FalOnlySupportsUrls.into());
        }
        _ => text_endpoint,
      };
      (Request::Fal { endpoint, payload }, supplier_hundredths_of_cent.div_ceil(100))
    }
    provider => return Err(ArtcraftRouterError::UnsupportedModel(format!("{model:?} on {provider:?}"))),
  };
  Ok(ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::NanoBanana2p1Or3(
    NanoBanana2p1Or3Request { cost_cents, request },
  )))
}

impl NanoBanana2p1Or3Request {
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
      }
    }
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
  fn nano_banana_quotes_use_the_configured_markup_and_reference_estimate() {
    for (model, four_k_price) in [(RouterImageModel::NanoBanana2p1, 16), (RouterImageModel::NanoBanana3, 15)] {
      for (resolution, price) in [(RouterResolution::OneK, 5), (RouterResolution::TwoK, 7), (RouterResolution::FourK, four_k_price)] {
        let builder = GenerateImageRequestBuilder {
          provider: RouterProvider::Artcraft,
          model,
          resolution: Some(resolution),
          ..base_nano_banana_2_image_request()
        };
        assert_eq!(builder.build2().unwrap().estimate_cost().unwrap().cost_in_credits, Some(price));
      }
    }
    let builder = GenerateImageRequestBuilder {
      provider: RouterProvider::Artcraft,
      model: RouterImageModel::NanoBanana3,
      image_inputs: Some(ImageListRef::MediaFileTokens(
        (0..5).map(|_| tokens::tokens::media_files::MediaFileToken::generate()).collect(),
      )),
      ..base_nano_banana_2_image_request()
    };
    assert_eq!(builder.build2().unwrap().estimate_cost().unwrap().cost_in_credits, Some(6));
  }

  #[test]
  fn nano_banana_routes_to_the_matching_fal_generation_and_edit_endpoints() {
    for (model, text, edit) in [
      (RouterImageModel::NanoBanana2p1, "google/nano-banana-2.1", "google/nano-banana-2.1/edit"),
      (RouterImageModel::NanoBanana3, "google/nano-banana-3", "google/nano-banana-3/edit"),
    ] {
      let mut builder = GenerateImageRequestBuilder {
        provider: RouterProvider::Fal,
        model,
        prompt: Some("A foggy pier".into()),
        ..base_nano_banana_2_image_request()
      };
      let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::NanoBanana2p1Or3(request)) =
        builder.clone().build2().unwrap() else { panic!("expected a Nano Banana request"); };
      let Request::Fal { endpoint, payload } = request.request else { panic!("expected fal"); };
      assert_eq!(endpoint, text);
      assert!(payload.get("image_urls").is_none());

      builder.image_inputs = Some(ImageListRef::Urls(vec!["https://example.com/boat.png".into()]));
      let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::NanoBanana2p1Or3(request)) =
        builder.clone().build2().unwrap() else { panic!("expected a Nano Banana request"); };
      let Request::Fal { endpoint, payload } = request.request else { panic!("expected fal"); };
      assert_eq!(endpoint, edit);
      assert_eq!(payload["image_urls"], json!(["https://example.com/boat.png"]));
      assert_eq!(payload["aspect_ratio"], "auto");
      builder.image_batch_count = Some(2);
      assert!(builder.build2().is_err());
    }
  }
}

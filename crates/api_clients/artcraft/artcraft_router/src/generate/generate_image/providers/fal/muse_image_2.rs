use enums::common::generation::common_image_model::CommonImageModel;
use serde_json::json;

use crate::api::image_list_ref::ImageListRef;
use crate::api::router_aspect_ratio::RouterAspectRatio;
use crate::api::router_provider::RouterProvider;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::client_error::ClientError;
use crate::generate::generate_image::generate_image_request_builder::GenerateImageRequestBuilder;
use crate::generate::generate_image::image_generation_draft_or_request::ImageGenerationDraftOrRequest;
use crate::generate::generate_image::image_generation_request::ImageGenerationRequest;
use crate::generate::generate_image::providers::artcraft::build_common::{
  build_artcraft_omni_image_request, plan_batch_count_with_max,
};
use super::request_common::{FalImageRequest, Request};

pub const MAX_REFERENCE_IMAGES: u16 = 10;
pub const MAX_BATCH_COUNT: u16 = 10;
const TEXT_ENDPOINT: &str = "meta/muse-image-2";
const EDIT_ENDPOINT: &str = "meta/muse-image-2/edit";
const FAL_CENTS_PER_IMAGE: u64 = 1;
const ARTCRAFT_CENTS_PER_IMAGE: u64 = 2;

pub type MuseImage2Request = FalImageRequest;

pub fn build_muse_image_2(mut builder: GenerateImageRequestBuilder) -> Result<ImageGenerationDraftOrRequest, ArtcraftRouterError> {
  let batch = plan_batch_count_with_max(
    builder.image_batch_count, builder.request_mismatch_mitigation_strategy, MAX_BATCH_COUNT,
  )?;
  builder.image_batch_count = Some(batch);
  let references = match &builder.image_inputs {
    Some(ImageListRef::Urls(urls)) => urls.len(),
    Some(ImageListRef::MediaFileTokens(tokens)) => tokens.len(),
    None => 0,
  };
  if references > usize::from(MAX_REFERENCE_IMAGES) {
    return Err(invalid("Muse Image 2 supports up to 10 reference images"));
  }
  if builder.resolution.is_some() {
    return Err(invalid("Muse Image 2 uses automatic resolution with the selected aspect ratio"));
  }
  let ratio = match builder.aspect_ratio {
    None | Some(RouterAspectRatio::Auto) => None,
    Some(RouterAspectRatio::Square | RouterAspectRatio::SquareHd) => Some("1:1"),
    Some(RouterAspectRatio::Wide | RouterAspectRatio::WideSixteenByNine) => Some("16:9"),
    Some(RouterAspectRatio::Tall | RouterAspectRatio::TallNineBySixteen) => Some("9:16"),
    Some(RouterAspectRatio::WideThreeByTwo) => Some("3:2"),
    Some(RouterAspectRatio::WideFourByThree) => Some("4:3"),
    Some(RouterAspectRatio::WideFiveByFour) => Some("5:4"),
    Some(RouterAspectRatio::WideTwentyOneByNine) => Some("21:9"),
    Some(RouterAspectRatio::TallTwoByThree) => Some("2:3"),
    Some(RouterAspectRatio::TallThreeByFour) => Some("3:4"),
    Some(RouterAspectRatio::TallFourByFive) => Some("4:5"),
    Some(RouterAspectRatio::TallNineByTwentyOne) => Some("9:21"),
    _ => return Err(invalid("Unsupported aspect ratio for Muse Image 2")),
  };
  let (request, cents_per_image) = match builder.provider {
    RouterProvider::Artcraft => {
      if matches!(&builder.image_inputs, Some(ImageListRef::Urls(urls)) if !urls.is_empty()) {
        return Err(ClientError::ArtcraftOnlySupportsMediaTokens.into());
      }
      let request = build_artcraft_omni_image_request(builder, CommonImageModel::MuseImage2)?;
      (Request::Artcraft(request), ARTCRAFT_CENTS_PER_IMAGE)
    }
    RouterProvider::Fal => {
      let prompt = builder.prompt.as_deref().filter(|prompt| !prompt.trim().is_empty())
        .ok_or_else(|| invalid("Muse Image 2 requires a prompt"))?;
      let mut payload = json!({ "prompt": prompt, "num_images": batch, "output_format": "png" });
      if let Some(ratio) = ratio {
        payload["aspect_ratio"] = json!(ratio);
      }
      let endpoint = match builder.image_inputs {
        Some(ImageListRef::Urls(urls)) if !urls.is_empty() => {
          payload["image_urls"] = json!(urls);
          EDIT_ENDPOINT
        }
        Some(ImageListRef::MediaFileTokens(tokens)) if !tokens.is_empty() => {
          return Err(ClientError::FalOnlySupportsUrls.into());
        }
        _ => TEXT_ENDPOINT,
      };
      (Request::Fal { endpoint, payload }, FAL_CENTS_PER_IMAGE)
    }
    _ => return Err(invalid("Muse Image 2 is served by fal")),
  };
  Ok(ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::MuseImage2(FalImageRequest {
    cost_cents: u64::from(batch) * cents_per_image,
    request,
  })))
}

fn invalid(message: &str) -> ArtcraftRouterError {
  ArtcraftRouterError::InvalidInput(message.to_owned())
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::client::request_mismatch_mitigation_strategy::RequestMismatchMitigationStrategy;
  use crate::test_helpers::base_nano_banana_2_image_request;

  #[test]
  fn muse_image_2_routes_edits_and_text_to_the_documented_endpoints() {
    let mut builder = builder(RouterProvider::Fal);
    let request = build_muse_image_2(builder.clone()).unwrap();
    let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::MuseImage2(request)) = request
      else { panic!("expected Muse Image 2"); };
    let Request::Fal { endpoint, payload } = request.request else { panic!("expected fal"); };
    assert_eq!(endpoint, TEXT_ENDPOINT);
    assert_eq!(payload["num_images"], 1);
    assert!(payload.get("aspect_ratio").is_none());
    assert!(payload.get("image_urls").is_none());

    builder.image_inputs = Some(ImageListRef::Urls(vec!["https://example.com/reference.png".into(); 10]));
    builder.aspect_ratio = Some(RouterAspectRatio::WideFiveByFour);
    builder.image_batch_count = Some(10);
    let request = builder.build2().unwrap();
    assert_eq!(request.estimate_cost().unwrap().cost_in_usd_cents, Some(10));
    let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::MuseImage2(request)) = request
      else { panic!("expected Muse Image 2"); };
    let Request::Fal { endpoint, payload } = request.request else { panic!("expected fal"); };
    assert_eq!(endpoint, EDIT_ENDPOINT);
    assert_eq!(payload["num_images"], 10);
    assert_eq!(payload["aspect_ratio"], "5:4");
    assert_eq!(payload["image_urls"].as_array().unwrap().len(), 10);
  }

  #[test]
  fn muse_image_2_quotes_and_validates_batch_and_reference_boundaries() {
    let mut builder = builder(RouterProvider::Artcraft);
    builder.prompt = None;
    builder.image_batch_count = Some(10);
    let quote = builder.clone().build2().unwrap().estimate_cost().unwrap();
    assert_eq!(quote.cost_in_credits, Some(20));

    for count in [0, 11] {
      builder.image_batch_count = Some(count);
      assert!(builder.clone().build2().is_err());
    }
    builder.image_batch_count = Some(1);
    builder.image_inputs = Some(ImageListRef::MediaFileTokens(
      (0..11).map(|_| tokens::tokens::media_files::MediaFileToken::generate()).collect(),
    ));
    assert!(builder.build2().is_err());
  }

  #[test]
  fn muse_image_2_uses_the_adjusted_batch_for_pricing_and_submission() {
    for (provider, expected_credits) in [(RouterProvider::Artcraft, 20), (RouterProvider::Fal, 10)] {
      let mut builder = builder(provider);
      builder.image_batch_count = Some(11);
      builder.request_mismatch_mitigation_strategy = RequestMismatchMitigationStrategy::PayLessDowngrade;
      let request = builder.build2().unwrap();
      assert_eq!(request.estimate_cost().unwrap().cost_in_credits, Some(expected_credits));
      let ImageGenerationDraftOrRequest::Request(ImageGenerationRequest::MuseImage2(request)) = request
        else { panic!("expected Muse Image 2"); };
      match request.request {
        Request::Artcraft(request) => assert_eq!(request.image_batch_count, Some(10)),
        Request::Fal { payload, .. } => assert_eq!(payload["num_images"], 10),
      }
    }
  }

  fn builder(provider: RouterProvider) -> GenerateImageRequestBuilder {
    GenerateImageRequestBuilder {
      provider,
      model: CommonImageModel::MuseImage2,
      prompt: Some("A poster of a mountain".into()),
      image_batch_count: None,
      resolution: None,
      aspect_ratio: None,
      request_mismatch_mitigation_strategy: RequestMismatchMitigationStrategy::ErrorOut,
      ..base_nano_banana_2_image_request()
    }
  }
}

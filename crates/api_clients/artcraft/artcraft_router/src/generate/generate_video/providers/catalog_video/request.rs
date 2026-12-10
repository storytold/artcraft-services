use std::sync::Arc;

use artcraft_api_defs::omni_gen::cost_and_generate_requests::omni_gen_video_cost_and_generate_request::OmniGenVideoCostAndGenerateRequest;
use kinovi_web_client::requests::workflow_run_task::workflow_run_task::{
  workflow_run_task_custom, WorkflowRunTaskCustomArgs,
};
use serde_json::Value;

use crate::api::router_provider::RouterProvider;
use crate::client::router_client::RouterClient;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::errors::provider_error::ProviderError;
use crate::generate::generate_video::generate_video_response::{
  FalVideoResponsePayload, GenerateVideoResponse, KinoviWebVideoResponsePayload,
};
use crate::generate::generate_video::providers::artcraft::request_common::send_artcraft_omni_video_request;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;

use super::build::Settings;

#[derive(Clone, Debug)]
pub struct CatalogVideoRequest {
  pub(crate) settings: Settings,
  pub(crate) submission: Submission,
}

#[derive(Clone, Debug)]
pub(crate) enum Submission {
  Artcraft(OmniGenVideoCostAndGenerateRequest),
  Fal { endpoint: &'static str, payload: Value },
  Kinovi { business_type: &'static str, payload: Value },
}

impl CatalogVideoRequest {
  pub fn provider(&self) -> RouterProvider {
    match self.submission {
      Submission::Artcraft(_) => RouterProvider::Artcraft,
      Submission::Fal { .. } => RouterProvider::Fal,
      Submission::Kinovi { .. } => RouterProvider::KinoviWeb,
    }
  }

  pub fn estimate_cost(&self) -> VideoGenerationCostEstimate {
    estimate_cost(self.settings, self.provider())
  }

  pub async fn send(&self, client: &RouterClient) -> Result<GenerateVideoResponse, ArtcraftRouterError> {
    match &self.submission {
      Submission::Artcraft(request) => {
        send_artcraft_omni_video_request(request, client.get_artcraft_client_ref()?).await
      },
      Submission::Fal { endpoint, payload } => {
        let response = client.get_fal_client_ref()?.submit(endpoint, payload).await?;
        Ok(GenerateVideoResponse::Fal(FalVideoResponsePayload {
          request_id: response.request_id,
          gateway_request_id: response.gateway_request_id,
          maybe_status_url: response.status_url,
          maybe_response_url: response.response_url,
          maybe_outbound_request: Some(Arc::new(payload.clone())),
        }))
      },
      Submission::Kinovi { business_type, payload } => {
        let kinovi = client.get_kinovi_web_client_ref()?;
        let response = workflow_run_task_custom(WorkflowRunTaskCustomArgs {
          business_type,
          api_params: payload,
          session: &kinovi.session,
          host_override: None,
        })
        .await
        .map_err(|err| ArtcraftRouterError::Provider(ProviderError::KinoviWeb(err)))?;
        Ok(GenerateVideoResponse::KinoviWeb(KinoviWebVideoResponsePayload {
          order_id: response.order_id,
          task_id: response.task_id,
          maybe_order_ids: response.order_ids,
          maybe_task_ids: response.task_ids,
        }))
      },
    }
  }
}

pub(super) fn estimate_cost(settings: Settings, provider: RouterProvider) -> VideoGenerationCostEstimate {
  let cents = settings.cost_cents(provider);
  VideoGenerationCostEstimate {
    cost_in_credits: (!matches!(provider, RouterProvider::KinoviWeb)).then_some(cents),
    cost_in_usd_cents: Some(cents),
    is_free: false,
    is_unlimited: false,
    is_rate_limited: false,
    has_watermark: false,
    failures_are_refunded: None,
  }
}

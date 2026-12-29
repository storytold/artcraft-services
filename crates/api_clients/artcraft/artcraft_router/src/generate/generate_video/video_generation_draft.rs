use crate::generate::generate_video::providers::kinovi::happy_wan_1p0::draft::KinoviHappyWan1p0Draft;
use crate::generate::generate_video::providers::kinovi::magi_2::draft::KinoviMagi2Draft;
use crate::generate::generate_video::providers::kinovi::kling_4p5::draft::KinoviKling4p5Draft;
use crate::generate::generate_video::providers::kinovi::minimax_h3::draft::KinoviMinimaxH3Draft;
use crate::generate::generate_video::providers::kinovi::seedance_2p6::draft::KinoviSeedance2p6Draft;
use crate::generate::generate_video::providers::kinovi::wan_3p0::cost::KinoviWan3p0CostState;
use crate::generate::generate_video::providers::kinovi::wan_3p0::draft::KinoviWan3p0DraftState;
use crate::api::router_provider::RouterProvider;
use crate::errors::artcraft_router_error::ArtcraftRouterError;
use crate::generate::generate_video::video_generation_cost_estimate::VideoGenerationCostEstimate;
use crate::generate::generate_video::providers::kinovi::happy_horse_1p0::cost::KinoviHappyHorse1p0CostState;
use crate::generate::generate_video::providers::kinovi::happy_horse_1p0::draft::KinoviHappyHorse1p0DraftState;
use crate::generate::generate_video::providers::kinovi::seedance_2p0::cost::KinoviSeedance2p0CostState;
use crate::generate::generate_video::providers::kinovi::seedance_2p0::draft::KinoviSeedance2p0DraftState;
use crate::generate::generate_video::providers::kinovi::seedance_2p0_fast::cost::KinoviSeedance2p0FastCostState;
use crate::generate::generate_video::providers::kinovi::seedance_2p0_fast::draft::KinoviSeedance2p0FastDraftState;
use crate::generate::generate_video::providers::kinovi::seedance_2p0_mini::cost::KinoviSeedance2p0MiniCostState;
use crate::generate::generate_video::providers::kinovi::seedance_2p0_mini::draft::KinoviSeedance2p0MiniDraftState;
use crate::generate::generate_video::providers::kinovi::seedance_2p5::cost::KinoviSeedance2p5CostState;
use crate::generate::generate_video::providers::kinovi::seedance_2p5::draft::KinoviSeedance2p5DraftState;
use crate::generate::generate_video::providers::kinovi::seedance_2p5_preview::cost::KinoviSeedance2p5PreviewCostState;
use crate::generate::generate_video::providers::kinovi::seedance_2p5_preview::draft::KinoviSeedance2p5PreviewDraftState;
use crate::generate::generate_video::video_generation_draft_context::VideoGenerationDraftContext;
use crate::generate::generate_video::video_generation_request::VideoGenerationRequest;

/**
 * Wrapper for all video generation draft requests.
 */
#[derive(Clone, Debug)]
pub enum VideoGenerationDraftRequest {
  KinoviWan3p0(KinoviWan3p0DraftState),
  KinoviWan3p0Prime(KinoviWan3p0DraftState),
  KinoviHappyHorse1p0(KinoviHappyHorse1p0DraftState),
  KinoviHappyWan1p0(KinoviHappyWan1p0Draft),
  KinoviMagi2(KinoviMagi2Draft),
  KinoviKling4p5(KinoviKling4p5Draft),
  KinoviMinimaxH3(KinoviMinimaxH3Draft),
  KinoviSeedance2p6(KinoviSeedance2p6Draft),
  KinoviSeedance2p0(KinoviSeedance2p0DraftState),
  KinoviSeedance2p0Fast(KinoviSeedance2p0FastDraftState),
  KinoviSeedance2p0Mini(KinoviSeedance2p0MiniDraftState),
  KinoviSeedance2p5Preview(KinoviSeedance2p5PreviewDraftState),
  KinoviSeedance2p5(KinoviSeedance2p5DraftState),
}

impl VideoGenerationDraftRequest {

  pub fn get_provider(&self) -> RouterProvider {
    match self {
      Self::KinoviWan3p0(_) => RouterProvider::KinoviWeb,
      Self::KinoviWan3p0Prime(_) => RouterProvider::KinoviWeb,
      Self::KinoviHappyHorse1p0(_) | Self::KinoviHappyWan1p0(_) => RouterProvider::KinoviWeb,
      Self::KinoviMagi2(_) => RouterProvider::KinoviWeb,
      Self::KinoviKling4p5(_) => RouterProvider::KinoviWeb,
      Self::KinoviMinimaxH3(_) => RouterProvider::KinoviWeb,
      Self::KinoviSeedance2p6(_) => RouterProvider::KinoviWeb,
      Self::KinoviSeedance2p0(_) => RouterProvider::KinoviWeb,
      Self::KinoviSeedance2p0Fast(_) => RouterProvider::KinoviWeb,
      Self::KinoviSeedance2p0Mini(_) => RouterProvider::KinoviWeb,
      Self::KinoviSeedance2p5Preview(_) => RouterProvider::KinoviWeb,
      Self::KinoviSeedance2p5(_) => RouterProvider::KinoviWeb,
    }
  }

  /// Return a cost estimate to fulfill the request.
  pub fn estimate_cost(&self) -> Result<VideoGenerationCostEstimate, ArtcraftRouterError> {
    match self {
      VideoGenerationDraftRequest::KinoviWan3p0(state) => Ok(KinoviWan3p0CostState::from_draft(state).estimate_cost()),
      VideoGenerationDraftRequest::KinoviWan3p0Prime(state) => Ok(KinoviWan3p0CostState::from_draft(state).estimate_cost()),
      VideoGenerationDraftRequest::KinoviHappyWan1p0(draft) => Ok(draft.estimate_cost()),
      VideoGenerationDraftRequest::KinoviMagi2(draft) => Ok(draft.estimate_cost()),
      VideoGenerationDraftRequest::KinoviKling4p5(draft) => Ok(draft.estimate_cost()),
      VideoGenerationDraftRequest::KinoviMinimaxH3(draft) => Ok(draft.estimate_cost()),
      VideoGenerationDraftRequest::KinoviSeedance2p6(draft) => Ok(draft.estimate_cost()),
      VideoGenerationDraftRequest::KinoviHappyHorse1p0(draft) => Ok(KinoviHappyHorse1p0CostState::from_draft(draft).estimate_cost()),
      VideoGenerationDraftRequest::KinoviSeedance2p0(draft) => Ok(KinoviSeedance2p0CostState::from_draft(draft).estimate_cost()),
      VideoGenerationDraftRequest::KinoviSeedance2p0Fast(draft) => Ok(KinoviSeedance2p0FastCostState::from_draft(draft).estimate_cost()),
      VideoGenerationDraftRequest::KinoviSeedance2p0Mini(draft) => Ok(KinoviSeedance2p0MiniCostState::from_draft(draft).estimate_cost()),
      VideoGenerationDraftRequest::KinoviSeedance2p5Preview(draft) => Ok(KinoviSeedance2p5PreviewCostState::from_draft(draft).estimate_cost()),
      VideoGenerationDraftRequest::KinoviSeedance2p5(draft) => Ok(KinoviSeedance2p5CostState::from_draft(draft).estimate_cost()),
    }
  }

  /// Finalize the draft request before generation
  /// This may involve uploading media to the provider.
  pub async fn finalize(self, draft_context: VideoGenerationDraftContext<'_>) -> Result<VideoGenerationRequest, ArtcraftRouterError> {
    match self {
      VideoGenerationDraftRequest::KinoviWan3p0(draft) => {
        Ok(VideoGenerationRequest::KinoviWan3p0(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviWan3p0Prime(draft) => {
        Ok(VideoGenerationRequest::KinoviWan3p0Prime(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviHappyWan1p0(draft) => {
        Ok(VideoGenerationRequest::KinoviHappyWan1p0(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviMagi2(draft) => {
        Ok(VideoGenerationRequest::KinoviMagi2(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviKling4p5(draft) => {
        Ok(VideoGenerationRequest::KinoviKling4p5(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviMinimaxH3(draft) => {
        Ok(VideoGenerationRequest::KinoviMinimaxH3(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviSeedance2p6(draft) => {
        Ok(VideoGenerationRequest::KinoviSeedance2p6(draft.to_request(&draft_context).await?))
      },
      VideoGenerationDraftRequest::KinoviHappyHorse1p0(mut draft) => {
        let result = draft.to_request(&draft_context).await?;
        Ok(VideoGenerationRequest::KinoviHappyHorse1p0(result))
      },
      VideoGenerationDraftRequest::KinoviSeedance2p0(mut draft) => {
        let result = draft.to_request(&draft_context).await?;
        Ok(VideoGenerationRequest::KinoviSeedance2p0(result))
      },
      VideoGenerationDraftRequest::KinoviSeedance2p0Fast(mut draft) => {
        let result = draft.to_request(&draft_context).await?;
        Ok(VideoGenerationRequest::KinoviSeedance2p0Fast(result))
      },
      VideoGenerationDraftRequest::KinoviSeedance2p0Mini(mut draft) => {
        let result = draft.to_request(&draft_context).await?;
        Ok(VideoGenerationRequest::KinoviSeedance2p0Mini(result))
      },
      VideoGenerationDraftRequest::KinoviSeedance2p5Preview(mut draft) => {
        let result = draft.to_request(&draft_context).await?;
        Ok(VideoGenerationRequest::KinoviSeedance2p5Preview(result))
      },
      VideoGenerationDraftRequest::KinoviSeedance2p5(mut draft) => {
        let result = draft.to_request(&draft_context).await?;
        Ok(VideoGenerationRequest::KinoviSeedance2p5(result))
      },
    }
  }
}

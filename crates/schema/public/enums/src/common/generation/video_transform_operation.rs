use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

/// A video-to-video operation using the supplied videos as source clips.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum VideoTransformOperation {
  Edit,
  Continue,
}

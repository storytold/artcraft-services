use std::fmt;
use std::sync::Arc;

use actix_web::error::ResponseError;
use actix_web::http::StatusCode;
use actix_web::web::Path;
use actix_web::{web, HttpRequest, HttpResponse};
use chrono::{DateTime, Utc};
use log::warn;

use http_server_common::response::serialize_as_json_error::serialize_as_json_error;
use mysql_queries::queries::model_categories::get_category_by_token::get_category_by_token;

use crate::state::server_state::ServerState;
use crate::http_server::common_responses::common_web_error::CommonWebError;

// =============== Request ===============

/// For the URL PathInfo
#[derive(Deserialize)]
pub struct GetCategoryPathInfo {
  /// TTS model token
  token: String,
}

// =============== Success Response ===============

#[derive(Serialize)]
pub struct GetCategoryResponse {
  pub success: bool,
  pub category: DisplayCategory,
}

/// Public-facing and optimized (non-irrelevant fields) category list
/// Used for the main TTS dropdown as well as the TTS edit/tagging UI
#[derive(Serialize)]
pub struct DisplayCategory {
  pub category_token: String,

  pub model_type: String, // TODO: ENUM

  pub maybe_super_category_token: Option<String>,

  pub can_directly_have_models: bool,
  pub can_have_subcategories: bool,
  pub can_only_mods_apply: bool,

  pub name: String,
  pub maybe_dropdown_name: Option<String>,

  pub creator_user_token: String,
  pub creator_username: String,
  pub creator_display_name: String,
  pub creator_gravatar_hash: String,

  pub is_mod_approved: Option<bool>,

  /// Absent for non-mods
  pub maybe_mod_comments: Option<String>,

  pub created_at: DateTime<Utc>,
  pub updated_at: DateTime<Utc>,
  pub deleted_at: Option<DateTime<Utc>>,
}

// =============== Error Response ===============
// NB: Not using derive_more::Display since Clion doesn't understand it.
// =============== Handler ===============

pub async fn get_category_handler(
  http_request: HttpRequest,
  path: Path<GetCategoryPathInfo>,
  server_state: web::Data<Arc<ServerState>>) -> Result<HttpResponse, CommonWebError>
{
  let maybe_user_session = server_state
      .session_checker
      .maybe_get_user_session(&http_request, &server_state.mysql_pool)
      .await
      .map_err(|e| {
        warn!("Session checker error: {:?}", e);
        CommonWebError::from_error(e)
      })?;

  // TODO: We don't have any permissions for categories. This is a proxy.
  let is_mod = maybe_user_session
      .as_ref()
      .map(|session| session.can_ban_users)
      .unwrap_or(false);

  let maybe_viewer_user_token = maybe_user_session
      .as_ref()
      .map(|session| session.user_token.as_str().to_string());

  let category_lookup_result
      = get_category_by_token(&path.token, &server_state.mysql_pool).await;

  let category = match category_lookup_result {
    Ok(Some(result)) => {
      result
    },
    Ok(None) => {
      warn!("could not find category");
      return Err(CommonWebError::NotFound);
    },
    Err(err) => {
      warn!("error looking up category: {:?}", err);
      return Err(CommonWebError::from_anyhow_error(err));
    },
  };

  // Unapproved and deleted categories are visible only to moderators and their creators. Report
  // them as missing so that a token cannot be used to probe for them.
  let is_creator = maybe_viewer_user_token.as_deref() == Some(category.creator_user_token.as_str());
  if !is_visible_category(category.is_mod_approved, category.deleted_at.is_some(), is_mod || is_creator) {
    warn!("category is not visible to the requester");
    return Err(CommonWebError::NotFound);
  }

  let category_for_response = DisplayCategory {
    category_token: category.category_token.clone(),
    model_type: category.model_type.clone(),
    maybe_super_category_token: category.maybe_super_category_token.clone(),
    can_directly_have_models: category.can_directly_have_models,
    can_have_subcategories: category.can_have_subcategories,
    can_only_mods_apply: category.can_only_mods_apply,
    name: category.name.clone(),
    maybe_dropdown_name: category.maybe_dropdown_name.clone(),
    creator_user_token: category.creator_user_token.clone(),
    creator_username: category.creator_username.clone(),
    creator_display_name: category.creator_display_name.clone(),
    creator_gravatar_hash: category.creator_gravatar_hash.clone(),
    is_mod_approved: category.is_mod_approved,
    created_at: category.created_at,
    updated_at: category.updated_at,
    deleted_at: category.deleted_at,
    // Moderator fields
    // Clear out fields for non-mods
    maybe_mod_comments: if is_mod { category.maybe_mod_comments.clone() } else { None },
  };

  let response = GetCategoryResponse {
    success: true,
    category: category_for_response,
  };

  let body = serde_json::to_string(&response)
      .map_err(CommonWebError::from_error)?;

  Ok(HttpResponse::Ok()
      .content_type("application/json")
      .body(body))
}

/// A category is public once a moderator has approved it and it has not been deleted.
fn is_visible_category(is_mod_approved: Option<bool>, is_deleted: bool, is_privileged: bool) -> bool {
  is_privileged || (is_mod_approved == Some(true) && !is_deleted)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn only_approved_undeleted_categories_are_public() {
    assert!(is_visible_category(Some(true), false, false));
    assert!(!is_visible_category(Some(true), true, false));
    assert!(!is_visible_category(Some(false), false, false));
    assert!(!is_visible_category(None, false, false));
  }

  #[test]
  fn moderators_and_creators_see_everything() {
    assert!(is_visible_category(None, true, true));
  }
}

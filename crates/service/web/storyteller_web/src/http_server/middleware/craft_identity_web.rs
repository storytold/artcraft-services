use std::env;
use std::marker::PhantomData;

use actix_artcraft::sessions::user_sessions::http_user_session_manager::HttpUserSessionManager;
use actix_web::body::MessageBody;
use actix_web::dev::{ServiceRequest, ServiceResponse};
use actix_web::http::{header, Method};
use actix_web::middleware::Next;
use actix_web::web::Data;
use actix_web::{Error, HttpMessage, HttpRequest};
use anyhow::{bail, ensure};
use mysql_queries::queries::users::api_or_web_sessions::get_api_or_web_session_user_by_session_token::{
  get_api_or_web_session_user_by_session_token, GetApiOrWebSessionUserBySessionTokenArgs,
};
use mysql_queries::queries::users::user_sessions::create_bridge_session::CRAFT_DESKTOP_SESSION_PREFIX;
use mysql_queries::queries::users::user_sessions::get_user_session_by_token::{
  get_user_session, GetUserSessionArgs, SessionUserRecord, UserSessionLookup,
};
use sqlx::MySqlPool;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::endpoints::login_challenges::craft_identity::{browser_handle, browser_handle_digest, trusted_url, CraftIdentityClient};

pub struct CraftIdentityWebConfig {
  origin: String,
  pub identity: CraftIdentityClient,
}

pub struct CraftIdentityWebUser(pub SessionUserRecord);

impl CraftIdentityWebConfig {
  pub fn from_env() -> anyhow::Result<Option<Self>> {
    let origin = match env::var("ARTCRAFT_IDENTITY_WEB_ORIGIN") {
      Ok(origin) => origin,
      Err(env::VarError::NotPresent) => return Ok(None),
      Err(env::VarError::NotUnicode(_)) => bail!("invalid ARTCRAFT_IDENTITY_WEB_ORIGIN"),
    };
    Self::new(&origin, CraftIdentityClient::from_env()?).map(Some)
  }

  pub fn new(origin: &str, identity: CraftIdentityClient) -> anyhow::Result<Self> {
    let url = trusted_url(origin)?;
    ensure!(url.path() == "/", "ArtCraft ID web URL must be an origin");
    Ok(Self { origin: url.origin().ascii_serialization(), identity })
  }

  pub fn origin(&self) -> &str {
    &self.origin
  }

  pub fn verify_origin(&self, request: &HttpRequest) -> Result<(), CommonWebError> {
    let mut origins = request.headers().get_all(header::ORIGIN);
    if origins.next().is_some_and(|origin| origin.as_bytes() == self.origin.as_bytes())
      && origins.next().is_none()
    {
      return Ok(());
    }
    Err(CommonWebError::Forbidden)
  }
}

pub fn legacy_credentials_managed() -> CommonWebError {
  CommonWebError::BadInputWithSimpleMessage("Manage your login credentials in ArtCraft ID.".to_string())
}

pub async fn require_legacy_account(request: &HttpRequest, user_token: &str) -> Result<(), CommonWebError> {
  if let Some(config) = request.app_data::<Data<CraftIdentityWebConfig>>() {
    config.identity.require_unlinked(user_token).await?;
  }
  Ok(())
}

pub async fn require_live_web_session(
  request: ServiceRequest,
  next: Next<impl MessageBody>,
) -> Result<ServiceResponse<impl MessageBody>, Error> {
  let Some(config) = request.app_data::<Data<CraftIdentityWebConfig>>() else {
    return next.call(request).await;
  };

  // These handlers authenticate using their own proofs. Logout also accepts expired app cookies.
  if request.path().starts_with("/v1/internal/")
    || matches!(request.path(), "/v1/internal" | "/liveness" | "/readiness"
      | "/v1/login_challenges/create" | "/v1/login_challenges/poll"
      | "/v1/login_challenges/review" | "/v1/login_challenges/decide" | "/v1/logout" | "/logout")
  {
    return next.call(request).await;
  }

  if let Some(handle) = browser_handle(request.request())? {
    if request.headers().get_all("sec-fetch-site").any(|site| !matches!(site.as_bytes(), b"same-origin" | b"none")) {
      return Err(CommonWebError::Forbidden.into());
    }
    let safe_method = matches!(*request.method(), Method::GET | Method::HEAD | Method::OPTIONS);
    if !safe_method || request.headers().contains_key(header::ORIGIN) {
      config.verify_origin(request.request())?;
    }
    let digest = browser_handle_digest(&handle)?;
    let session = config.identity.check_reference(&digest).await?;
    let pool = request.app_data::<Data<MySqlPool>>().ok_or(CommonWebError::ServiceUnavailable)?;
    let user = get_user_session(GetUserSessionArgs {
      lookup: UserSessionLookup::VerifiedCraftIdentity(&session.local_account_id),
      mysql_executor: pool.get_ref(),
    }).await.map_err(CommonWebError::from)?.ok_or(CommonWebError::NotAuthorized)?;
    session.record_log_identity(request.request());
    request.extensions_mut().insert(CraftIdentityWebUser(user));
  } else if let Some(payload) = request.app_data::<Data<HttpUserSessionManager>>()
      .and_then(|signer| signer.decode_session_payload_from_request(request.request()).ok().flatten()) {
    // Approved desktop sessions are validated by the desktop middleware.
    if !payload.session_token.starts_with(CRAFT_DESKTOP_SESSION_PREFIX) {
      let pool = request.app_data::<Data<MySqlPool>>().ok_or(CommonWebError::ServiceUnavailable)?;
      let user = get_api_or_web_session_user_by_session_token(GetApiOrWebSessionUserBySessionTokenArgs {
        session_token: &payload.session_token,
        mysql_executor: pool.get_ref(),
        phantom: PhantomData,
      }).await.map_err(CommonWebError::from)?.ok_or(CommonWebError::NotAuthorized)?;
      config.identity.require_unlinked(user.user_token.as_str()).await?;
    }
  }

  next.call(request).await
}

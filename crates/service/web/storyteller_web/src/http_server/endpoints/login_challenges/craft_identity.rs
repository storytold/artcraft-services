use std::env;
use std::fs::File;
use std::io::Read;
use std::path::{Path, PathBuf};
use std::time::Duration;

use actix_artcraft::sessions::user_sessions::http_user_session_manager::HttpUserSessionManager;
use actix_web::body::MessageBody;
use actix_web::dev::{ServiceRequest, ServiceResponse};
use actix_web::middleware::Next;
use actix_web::web::Data;
use actix_web::{Error, HttpMessage, HttpRequest};
use anyhow::{bail, ensure, Context};
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use base64::Engine;
use chrono::{DateTime, Utc};
use mysql_queries::queries::users::user_sessions::create_bridge_session::CRAFT_DESKTOP_SESSION_PREFIX;
use mysql_queries::queries::users::user_sessions::find_craft_desktop_session::{find_craft_desktop_session, FindCraftDesktopSessionArgs};
use reqwest::{redirect, Certificate, Client, StatusCode};
use serde::de::DeserializeOwned;
use sqlx::MySqlPool;
use tokens::tokens::users::UserToken;
use url::Url;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::http_server::middleware::craft_identity_web::CraftIdentityWebUser;
use super::security::secret_hash;

pub const APPROVER_COOKIE: &str = "__Host-craft-session";
const MAX_REPLY_BYTES: usize = 4096;

pub struct CraftIdentityDesktopConfig {
  pub verification_page: Url,
  pub identity: CraftIdentityClient,
}

pub struct CraftIdentityClient {
  api: Url,
  secret: String,
  client: Client,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActiveCraftSession {
  pub local_account_id: UserToken,
  pub expires_at: DateTime<Utc>,
  craft_user_id: Option<String>,
}

pub struct CraftLogIdentity(pub String);

impl ActiveCraftSession {
  pub fn record_log_identity(&self, request: &HttpRequest) {
    if let Some(craft_user_id) = &self.craft_user_id {
      request.extensions_mut().insert(CraftLogIdentity(craft_user_id.clone()));
    }
  }
}

fn valid_craft_user_id(id: &str) -> bool {
  let Some(suffix) = id.strip_prefix("usr_") else { return false };
  const CROCKFORD: &[u8] = b"0123456789abcdefghjkmnpqrstvwxyz";
  suffix.len() == 26
    && suffix.starts_with(|digit| ('0'..='7').contains(&digit))
    && suffix.bytes().all(|digit| CROCKFORD.contains(&digit))
}

impl CraftIdentityDesktopConfig {
  pub fn from_env() -> anyhow::Result<Option<Self>> {
    let page = match env::var("ARTCRAFT_CRAFT_IDENTITY_DESKTOP_URL") {
      Ok(page) => page,
      Err(env::VarError::NotPresent) => return Ok(None),
      Err(env::VarError::NotUnicode(_)) => bail!("invalid ARTCRAFT_CRAFT_IDENTITY_DESKTOP_URL"),
    };
    Self::new(&page, CraftIdentityClient::from_env()?).map(Some)
  }

  pub fn new(page: &str, identity: CraftIdentityClient) -> anyhow::Result<Self> {
    let verification_page = trusted_url(page)?;
    ensure!(verification_page.path() == "/login/desktop", "invalid desktop approval path");
    Ok(Self { verification_page, identity })
  }
}

impl CraftIdentityClient {
  pub fn from_env() -> anyhow::Result<Self> {
    let ca_file = env::var_os("ARTCRAFT_IDENTITY_API_CA_FILE").map(PathBuf::from);
    Self::new(&env::var("ARTCRAFT_IDENTITY_API_ORIGIN")?, &env::var("ARTCRAFT_IDENTITY_PRODUCT_SECRET")?, ca_file.as_deref())
  }

  pub fn new(api: &str, secret: &str, ca_file: Option<&Path>) -> anyhow::Result<Self> {
    let api = trusted_url(api)?;
    ensure!(api.path() == "/", "ArtCraft ID API URL must be an origin");
    ensure!(secret_hash(secret).is_ok(), "invalid ArtCraft product credential");
    let mut client = Client::builder().no_proxy().timeout(Duration::from_secs(3)).redirect(redirect::Policy::none());
    if let Some(ca_file) = ca_file {
      ensure!(api.scheme() == "https", "ArtCraft ID API CA requires an HTTPS origin");
      let mut pem = Vec::new();
      File::open(ca_file).context("open ARTCRAFT_IDENTITY_API_CA_FILE")?
        .take(65_537).read_to_end(&mut pem)?;
      ensure!(pem.len() <= 65_536, "ArtCraft ID API trust bundle exceeds 64 KiB");
      let roots = Certificate::from_pem_bundle(&pem).context("parse ArtCraft ID API trust roots")?;
      ensure!(!roots.is_empty(), "ArtCraft ID API trust bundle is empty");
      client = client.tls_built_in_root_certs(false);
      for root in roots {
        client = client.add_root_certificate(root);
      }
    }
    Ok(Self { api, secret: secret.to_owned(), client: client.build()? })
  }

  pub async fn revoke_browser_session(&self, handle: &str) -> Result<(), CommonWebError> {
    secret_hash(handle)?;
    let _: serde_json::Value = self.post("sessions/revoke", serde_json::json!({ "session": handle })).await?;
    Ok(())
  }

  pub async fn check_reference(&self, digest: &[u8]) -> Result<ActiveCraftSession, CommonWebError> {
    if digest.len() != 32 {
      return Err(CommonWebError::NotAuthorized);
    }
    let mut session: ActiveCraftSession = self.post("sessions/check-reference", serde_json::json!({ "reference": URL_SAFE_NO_PAD.encode(digest) })).await?;
    if session.local_account_id.as_str().is_empty() || session.local_account_id.as_str().len() > 32 || session.expires_at <= Utc::now() {
      return Err(CommonWebError::NotAuthorized);
    }
    session.craft_user_id = session.craft_user_id.filter(|id| valid_craft_user_id(id));
    Ok(session)
  }

  pub async fn require_unlinked(&self, user_token: &str) -> Result<(), CommonWebError> {
    #[derive(Deserialize)]
    struct LinkStatus { linked: bool }
    let link: LinkStatus = self.post("account-links/status", serde_json::json!({ "localAccountId": user_token })).await?;
    if link.linked {
      return Err(CommonWebError::NotAuthorized);
    }
    Ok(())
  }

  async fn post<T: DeserializeOwned>(&self, action: &str, body: serde_json::Value) -> Result<T, CommonWebError> {
    let unavailable = |_| CommonWebError::ServiceUnavailable;
    let endpoint = self.api.join(&format!("/v1/products/artcraft/{action}"))
      .map_err(|_| CommonWebError::ServiceUnavailable)?;
    let mut response = self.client.post(endpoint).bearer_auth(&self.secret).json(&body).send().await.map_err(unavailable)?;
    match response.status() {
      StatusCode::OK => (),
      StatusCode::UNAUTHORIZED => return Err(CommonWebError::NotAuthorized),
      _ => return Err(CommonWebError::ServiceUnavailable),
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(unavailable)? {
      if bytes.len() + chunk.len() > MAX_REPLY_BYTES {
        return Err(CommonWebError::ServiceUnavailable);
      }
      bytes.extend_from_slice(&chunk);
    }
    serde_json::from_slice(&bytes).map_err(|_| CommonWebError::ServiceUnavailable)
  }
}

pub fn browser_handle_digest(handle: &str) -> Result<[u8; 32], CommonWebError> {
  secret_hash(handle)
}

pub fn browser_handle(request: &HttpRequest) -> Result<Option<String>, CommonWebError> {
  let cookies = request.cookies().map_err(|_| CommonWebError::NotAuthorized)?;
  let mut handles = cookies.iter().filter(|cookie| cookie.name() == APPROVER_COOKIE);
  let maybe_handle = handles.next().map(|cookie| cookie.value().to_owned());
  if handles.next().is_some() {
    return Err(CommonWebError::NotAuthorized);
  }
  Ok(maybe_handle)
}

pub async fn require_live_desktop_session(
  request: ServiceRequest,
  next: Next<impl MessageBody>,
) -> Result<ServiceResponse<impl MessageBody>, Error> {
  // These operations authenticate their own device or browser proof.
  if request.extensions().contains::<CraftIdentityWebUser>()
    || matches!(request.path(), "/v1/login_challenges/create" | "/v1/login_challenges/poll"
      | "/v1/login_challenges/review" | "/v1/login_challenges/decide") {
    return next.call(request).await;
  }
  let maybe_payload = request.app_data::<Data<HttpUserSessionManager>>()
    .and_then(|signer| signer.decode_session_payload_from_request(request.request()).ok().flatten());
  if let Some(payload) = maybe_payload.filter(|payload| payload.session_token.starts_with(CRAFT_DESKTOP_SESSION_PREFIX)) {
    let config = request.app_data::<Data<CraftIdentityDesktopConfig>>().ok_or(CommonWebError::ServiceUnavailable)?;
    let pool = request.app_data::<Data<MySqlPool>>().ok_or(CommonWebError::ServiceUnavailable)?;
    let desktop = find_craft_desktop_session(FindCraftDesktopSessionArgs {
      session_token: &payload.session_token, mysql_executor: pool.get_ref(),
    }).await.map_err(CommonWebError::from)?
      .ok_or(CommonWebError::NotAuthorized)?;
    let shared = config.identity.check_reference(&desktop.craft_session_digest).await?;
    if desktop.user_token != shared.local_account_id.as_str() {
      return Err(CommonWebError::NotAuthorized.into());
    }
    shared.record_log_identity(request.request());
  }
  next.call(request).await
}

pub fn trusted_url(raw: &str) -> anyhow::Result<Url> {
  let url = Url::parse(raw)?;
  let local = matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]"));
  ensure!(url.host_str().is_some() && (url.scheme() == "https" || (local && url.scheme() == "http"))
    && url.username().is_empty() && url.password().is_none() && url.query().is_none() && url.fragment().is_none(),
    "ArtCraft ID URLs must use HTTPS or loopback HTTP");
  Ok(url)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn rejects_empty_trust_bundles_and_http_origins() {
    let file = tempfile::NamedTempFile::new().expect("temporary CA bundle");
    let secret = URL_SAFE_NO_PAD.encode([7_u8; 32]);
    let configure = |origin| CraftIdentityClient::new(origin, &secret, Some(file.path()));
    let error = configure("https://bingo.example").err().expect("empty bundle");
    assert!(error.to_string().contains("trust bundle is empty"));
    let error = configure("http://localhost:8443").err().expect("plaintext origin");
    assert!(error.to_string().contains("requires an HTTPS origin"));
  }
}


#[cfg(test)]
mod craft_id_vectors {
  use super::valid_craft_user_id;

  #[test]
  fn accepts_bingos_canonical_user_id() {
    assert!(valid_craft_user_id("usr_2n1t201rmv87aae5j4csam8000"));
    assert!(!valid_craft_user_id("usr_8n1t201rmv87aae5j4csam8000"));
    assert!(!valid_craft_user_id("usr_VQ6EAOKbQdSnFkRmVUQAAA"));
  }
}

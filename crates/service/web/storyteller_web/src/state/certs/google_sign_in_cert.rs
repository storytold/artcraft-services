use anyhow::{anyhow, ensure};
use std::env;
use errors::AnyhowResult;
use google_sign_in::certs::download_certs::download_cert_key_set;
use google_sign_in::certs::key_map::KeyMap;
use log::{error, info};
use std::sync::{Arc, RwLock};

const DEFAULT_GOOGLE_CLIENT_ID: &str = "788843034237-uqcg8tbgofrcf1to37e1bqphd924jaf6.apps.googleusercontent.com";

/// The Google Sign In cert needs to be refreshed periodically
#[derive(Clone)]
pub struct GoogleSignInCert {
  /// Multiple recent JWK public keys from Google
  key_map: Arc<RwLock<Option<KeyMap>>>,
  client_id: String,
}

impl GoogleSignInCert {
  pub fn new() -> Self {
    Self::with_client_id(DEFAULT_GOOGLE_CLIENT_ID.to_owned())
  }

  pub fn from_env() -> AnyhowResult<Self> {
    match env::var("GOOGLE_SIGN_IN_CLIENT_ID") {
      Ok(client_id) => {
        let valid = client_id.strip_suffix(".apps.googleusercontent.com").is_some_and(|prefix| {
          !prefix.is_empty() && prefix.bytes().all(|value| value.is_ascii_alphanumeric() || matches!(value, b'-' | b'_'))
        });
        ensure!(valid, "invalid GOOGLE_SIGN_IN_CLIENT_ID");
        Ok(Self::with_client_id(client_id))
      }
      Err(env::VarError::NotPresent) => Ok(Self::new()),
      Err(env::VarError::NotUnicode(_)) => Err(anyhow!("invalid GOOGLE_SIGN_IN_CLIENT_ID")),
    }
  }

  fn with_client_id(client_id: String) -> Self {
    Self { key_map: Arc::new(RwLock::new(None)), client_id }
  }

  pub fn client_id(&self) -> &str {
    &self.client_id
  }

  /// Get the current key map
  /// If available, this returns a copy so that we don't spend time in the critical section.
  pub async fn fetch_key_map(&self, refresh: bool) -> AnyhowResult<KeyMap> {
    if !refresh {
      match self.key_map.read() {
        Err(err) => {
          error!("Error reading lock: {:?}", err);
          return Err(anyhow!("Error reading lock: {:?}", err));
        }
        Ok(read) => {
          if let Some(key_map) = &*read {
            return Ok(key_map.clone());
          }
        }
      }
    }
    info!("Fetching Google Sign In certs...");
    let new_certs = download_cert_key_set().await?;
    let _r = self.set_key_map(new_certs.clone());
    Ok(new_certs)
  }

  fn set_key_map(&self, key_map: KeyMap) -> AnyhowResult<()> {
    match self.key_map.write() {
      Err(err) => {
        error!("Error writing lock: {:?}", err);
        Err(anyhow!("Error writing lock: {:?}", err))
      }
      Ok(mut write) => {
        *write = Some(key_map);
        Ok(())
      }
    }
  }
}

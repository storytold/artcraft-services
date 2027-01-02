use std::time::{Duration, Instant, SystemTime, SystemTimeError, UNIX_EPOCH};

use base64::engine::general_purpose::{URL_SAFE, URL_SAFE_NO_PAD};
use base64::Engine;
use ring::digest::{digest, SHA256};
use ring::signature::{UnparsedPublicKey, ED25519};
use serde::Deserialize;
use tokio::sync::Mutex;

const FAL_JWKS_URL: &str = "https://rest.fal.ai/.well-known/jwks.json";
const KEY_CACHE_TTL: Duration = Duration::from_secs(300);
const KEY_FETCH_TIMEOUT: Duration = Duration::from_secs(5);
const KEY_FETCH_RETRY_DELAY: Duration = Duration::from_secs(5);
const TIMESTAMP_LEEWAY_SECONDS: u64 = 300;

static PUBLIC_KEYS: Mutex<KeyCache> = Mutex::const_new(KeyCache::Empty);

pub struct FalWebhookHeaders<'a> {
  pub request_id: &'a str,
  pub user_id: &'a str,
  pub timestamp: &'a str,
  pub signature: &'a str,
}

#[derive(Debug, thiserror::Error)]
pub enum FalWebhookVerificationError {
  #[error("Invalid fal webhook signature")]
  InvalidSignature,

  #[error("Unable to fetch fal webhook keys: {0}")]
  KeyFetch(#[from] reqwest::Error),

  #[error("fal did not return usable Ed25519 webhook keys")]
  InvalidKeySet,

  #[error("Waiting to retry fal webhook key discovery")]
  KeyRefreshBackoff,

  #[error("Unable to read the current time: {0}")]
  Clock(#[from] SystemTimeError),
}

struct SignedWebhook {
  message: String,
  signature: [u8; 64],
}

struct CachedKeys {
  fetched_at: Instant,
  keys: Vec<[u8; 32]>,
}

enum KeyCache {
  Empty,
  Ready(CachedKeys),
  RetryAfter(Instant),
}

#[derive(Deserialize)]
struct Jwks {
  keys: Vec<Jwk>,
}

#[derive(Deserialize)]
struct Jwk {
  kty: String,
  crv: Option<String>,
  x: Option<String>,
}

pub async fn verify_webhook_signature(headers: FalWebhookHeaders<'_>, body: &[u8]) -> Result<(), FalWebhookVerificationError> {
  let now = SystemTime::now().duration_since(UNIX_EPOCH)?.as_secs();
  verify_with_key_cache(headers, body, now, &PUBLIC_KEYS, FAL_JWKS_URL).await
}

async fn verify_with_key_cache(
  headers: FalWebhookHeaders<'_>,
  body: &[u8],
  now: u64,
  key_cache: &Mutex<KeyCache>,
  jwks_url: &str,
) -> Result<(), FalWebhookVerificationError> {
  let signed = SignedWebhook::new(headers, body, now)?;
  let mut cache = key_cache.lock().await;
  match &*cache {
    KeyCache::Ready(keys) if keys.fetched_at.elapsed() < KEY_CACHE_TTL => {
      return signed.verify(&keys.keys);
    }
    KeyCache::RetryAfter(retry_at) if Instant::now() < *retry_at => {
      return Err(FalWebhookVerificationError::KeyRefreshBackoff);
    }
    _ => {}
  }
  match fetch_keys(jwks_url).await {
    Ok(keys) => {
      let result = signed.verify(&keys.keys);
      *cache = KeyCache::Ready(keys);
      result
    }
    Err(err) => {
      // Waiting callbacks share a failed refresh without trusting expired keys.
      *cache = KeyCache::RetryAfter(Instant::now() + KEY_FETCH_RETRY_DELAY);
      Err(err)
    }
  }
}

impl SignedWebhook {
  fn new(headers: FalWebhookHeaders<'_>, body: &[u8], now: u64) -> Result<Self, FalWebhookVerificationError> {
    let timestamp = headers.timestamp.parse::<u64>().map_err(|_| FalWebhookVerificationError::InvalidSignature)?;
    if now.abs_diff(timestamp) > TIMESTAMP_LEEWAY_SECONDS || headers.request_id.is_empty() || headers.user_id.is_empty() {
      return Err(FalWebhookVerificationError::InvalidSignature);
    }
    let mut signature = [0; 64];
    hex::decode_to_slice(headers.signature, &mut signature).map_err(|_| FalWebhookVerificationError::InvalidSignature)?;
    let hash = hex::encode(digest(&SHA256, body));
    let message = format!("{}\n{}\n{}\n{hash}", headers.request_id, headers.user_id, headers.timestamp);
    Ok(Self { message, signature })
  }

  fn verify(&self, keys: &[[u8; 32]]) -> Result<(), FalWebhookVerificationError> {
    if keys.iter().any(|key| UnparsedPublicKey::new(&ED25519, key).verify(self.message.as_bytes(), &self.signature).is_ok()) {
      return Ok(());
    }
    Err(FalWebhookVerificationError::InvalidSignature)
  }
}

async fn fetch_keys(jwks_url: &str) -> Result<CachedKeys, FalWebhookVerificationError> {
  let client = reqwest::Client::builder().timeout(KEY_FETCH_TIMEOUT).redirect(reqwest::redirect::Policy::none()).build()?;
  let jwks: Jwks = client.get(jwks_url).send().await?.error_for_status()?.json().await?;
  let keys: Vec<[u8; 32]> = jwks.keys.into_iter().filter_map(Jwk::into_public_key).collect();
  if keys.is_empty() {
    return Err(FalWebhookVerificationError::InvalidKeySet);
  }
  Ok(CachedKeys { fetched_at: Instant::now(), keys })
}

impl Jwk {
  fn into_public_key(self) -> Option<[u8; 32]> {
    if self.kty != "OKP" || self.crv.as_deref() != Some("Ed25519") {
      return None;
    }
    let x = self.x?;
    URL_SAFE_NO_PAD.decode(&x).or_else(|_| URL_SAFE.decode(x)).ok()?.try_into().ok()
  }
}

#[cfg(test)]
mod tests {
  use ring::signature::{Ed25519KeyPair, KeyPair};
  use tokio::io::{AsyncReadExt, AsyncWriteExt};
  use tokio::net::TcpListener;

  use super::*;

  const NOW: u64 = 1_800_000_000;
  const TIMESTAMP: &str = "1800000000";
  const BODY: &[u8] = br#"{"request_id":"job-1","status":"ERROR"}"#;

  #[test]
  fn checks_the_signed_headers_and_raw_body_against_the_provider_keys() {
    // Generated with Node's crypto.createHash and crypto.sign, independently of ring.
    let mut matching_key = [0; 32];
    hex::decode_to_slice("8a88e3dd7409f195fd52db2d3cba5d72ca6709bf1d94121bf3748801b40f6f5c", &mut matching_key).unwrap();
    let signature = concat!(
      "711c5ebf7392e1edd8687bef823169e04e9d18ec4b7d75a47c41d37548378fa10f",
      "3861c3d9ef61080a45f46e217af8627c7c166576504997c1c355d96ddd5b0b",
    );
    let keys = [[2; 32], matching_key];

    assert!(SignedWebhook::new(headers("job-1", TIMESTAMP, signature), BODY, NOW).unwrap().verify(&keys).is_ok());
    assert!(SignedWebhook::new(headers("different-job", TIMESTAMP, signature), BODY, NOW).unwrap().verify(&keys).is_err());
    let mut wrong_user = headers("job-1", TIMESTAMP, signature);
    wrong_user.user_id = "different-fal-user";
    assert!(SignedWebhook::new(wrong_user, BODY, NOW).unwrap().verify(&keys).is_err());
    assert!(SignedWebhook::new(headers("job-1", "1800000001", signature), BODY, NOW).unwrap().verify(&keys).is_err());
    assert!(SignedWebhook::new(headers("job-1", TIMESTAMP, signature), b"different body", NOW).unwrap().verify(&keys).is_err());
    assert!(SignedWebhook::new(headers("job-1", TIMESTAMP, signature), BODY, NOW).unwrap().verify(&[[2; 32]]).is_err());
  }

  #[test]
  fn rejects_stale_future_or_malformed_headers_before_loading_keys() {
    let signature = "00".repeat(64);
    assert!(SignedWebhook::new(headers("job-1", TIMESTAMP, &signature), BODY, NOW + 301).is_err());
    assert!(SignedWebhook::new(headers("job-1", TIMESTAMP, &signature), BODY, NOW - 301).is_err());
    assert!(SignedWebhook::new(headers("", TIMESTAMP, &signature), BODY, NOW).is_err());
    assert!(SignedWebhook::new(headers("job-1", TIMESTAMP, "00"), BODY, NOW).is_err());
  }

  #[test]
  fn reads_padded_and_unpadded_ed25519_keys() {
    let key = [7; 32];
    for x in [URL_SAFE.encode(key), URL_SAFE_NO_PAD.encode(key)] {
      assert_eq!(Jwk { kty: "OKP".to_owned(), crv: Some("Ed25519".to_owned()), x: Some(x) }.into_public_key(), Some(key));
    }
    assert!(Jwk { kty: "EC".to_owned(), crv: Some("P-256".to_owned()), x: Some(URL_SAFE.encode(key)) }.into_public_key().is_none());
  }

  #[tokio::test]
  async fn loads_and_caches_signing_keys_and_fails_closed_when_refresh_has_no_keys() {
    let signing_key = Ed25519KeyPair::from_seed_unchecked(&[3; 32]).unwrap();
    let hash = hex::encode(digest(&SHA256, BODY));
    let signature = hex::encode(signing_key.sign(format!("job-1\nfal-user\n{TIMESTAMP}\n{hash}").as_bytes()));
    let jwks = serde_json::json!({
      "keys": [{"kty": "OKP", "crv": "Ed25519", "x": URL_SAFE.encode(signing_key.public_key())}],
    }).to_string();
    let listener = TcpListener::bind(("127.0.0.1", 0)).await.unwrap();
    let url = format!("http://{}/jwks", listener.local_addr().unwrap());
    let server = tokio::spawn(async move {
      for response_body in [jwks.as_str(), r#"{"keys":[]}"#, jwks.as_str()] {
        let (mut socket, _) = listener.accept().await.unwrap();
        let mut request = [0; 512];
        assert!(socket.read(&mut request).await.unwrap() > 0);
        let response = format!(
          "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{response_body}",
          response_body.len(),
        );
        socket.write_all(response.as_bytes()).await.unwrap();
      }
    });
    let cache = Mutex::const_new(KeyCache::Empty);
    let verify = || verify_with_key_cache(headers("job-1", TIMESTAMP, &signature), BODY, NOW, &cache, &url);
    verify().await.unwrap();
    verify().await.unwrap();
    if let KeyCache::Ready(keys) = &mut *cache.lock().await {
      keys.fetched_at -= KEY_CACHE_TTL;
    }
    let (refresh, waiting, another_waiting) = tokio::join!(verify(), verify(), verify());
    let outcomes = [refresh, waiting, another_waiting];
    assert_eq!(outcomes.iter().filter(|result| matches!(result, Err(FalWebhookVerificationError::InvalidKeySet))).count(), 1);
    assert_eq!(outcomes.iter().filter(|result| matches!(result, Err(FalWebhookVerificationError::KeyRefreshBackoff))).count(), 2);
    *cache.lock().await = KeyCache::RetryAfter(Instant::now());
    verify().await.unwrap();
    server.await.unwrap();
  }

  fn headers<'a>(request_id: &'a str, timestamp: &'a str, signature: &'a str) -> FalWebhookHeaders<'a> {
    FalWebhookHeaders { request_id, timestamp, signature, user_id: "fal-user" }
  }
}

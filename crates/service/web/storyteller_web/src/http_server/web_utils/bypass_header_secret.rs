/// Operator bypass headers (rate limiter, pushback filter) are only honored when the request
/// carries the secret configured in the environment. With no secret configured the bypass is
/// disabled, so an ordinary caller cannot exempt itself by sending the header name.
pub fn bypass_secret_from_env(env_name: &str) -> Option<String> {
  easyenv::get_env_string_optional(env_name)
      .map(|secret| secret.trim().to_string())
      .filter(|secret| !secret.is_empty())
}

/// True only if a secret is configured and the header value equals it.
pub fn is_bypass_authorized(maybe_header_value: Option<&[u8]>, maybe_secret: Option<&str>) -> bool {
  match (maybe_header_value, maybe_secret) {
    (Some(presented), Some(secret)) => constant_time_eq(presented, secret.as_bytes()),
    _ => false,
  }
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
  if a.len() != b.len() {
    return false;
  }
  a.iter().zip(b.iter()).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn no_secret_means_no_bypass() {
    assert!(!is_bypass_authorized(Some(b"anything"), None));
    assert!(!is_bypass_authorized(Some(b""), None));
    assert!(!is_bypass_authorized(None, None));
  }

  #[test]
  fn header_must_match_the_secret() {
    assert!(is_bypass_authorized(Some(b"s3cret"), Some("s3cret")));
    assert!(!is_bypass_authorized(Some(b"s3cret!"), Some("s3cret")));
    assert!(!is_bypass_authorized(Some(b"wrong"), Some("s3cret")));
    assert!(!is_bypass_authorized(None, Some("s3cret")));
  }
}

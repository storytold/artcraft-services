use std::net::Ipv6Addr;

const MAX_REDIRECT_LEN: usize = 2048;

/// Exact-match redirect URIs. `https` anywhere, or `http` only for loopback (`127.0.0.1`, `localhost`, or `[::1]`).
/// The character set excludes query strings, fragments, userinfo, and whitespace.
pub fn redirect_uri_is_allowed(uri: &str) -> bool {
  if uri.is_empty() || uri.len() > MAX_REDIRECT_LEN {
    return false;
  }

  let (rest, loopback_only) = if let Some(rest) = uri.strip_prefix("https://") {
    (rest, false)
  } else if let Some(rest) = uri.strip_prefix("http://") {
    (rest, true)
  } else {
    return false;
  };

  if rest.is_empty() || rest.starts_with('/') || rest.starts_with(':') {
    return false;
  }

  let (authority, path) = match rest.split_once('/') {
    Some((authority, path)) => (authority, path),
    None => (rest, ""),
  };
  if !path.bytes().all(redirect_byte_allowed) {
    return false;
  }

  let Some((host, is_ipv6_loopback)) = parse_authority(authority) else {
    return false;
  };

  if loopback_only && host != "127.0.0.1" && host != "localhost" && !is_ipv6_loopback {
    return false;
  }
  true
}

/// Parse a URI authority into `(host, is_ipv6_loopback)`, supporting bracketed IPv6 literals and validating port `1..=65535`.
fn parse_authority(authority: &str) -> Option<(&str, bool)> {
  if let Some(after_open) = authority.strip_prefix('[') {
    let (addr_str, rest) = after_open.split_once(']')?;
    if addr_str.is_empty() || addr_str.contains('[') {
      return None;
    }
    let addr = addr_str.parse::<Ipv6Addr>().ok()?;
    if let Some(port) = rest.strip_prefix(':') {
      if !valid_port(port) {
        return None;
      }
    } else if !rest.is_empty() {
      return None;
    }
    return Some((addr_str, addr.is_loopback()));
  }

  if !authority.bytes().all(redirect_byte_allowed) {
    return None;
  }
  let host = match authority.split_once(':') {
    Some((host, port)) => {
      if !valid_port(port) || authority.matches(':').count() != 1 {
        return None;
      }
      host
    },
    None => authority,
  };
  if host.is_empty() || host.starts_with('.') || host.ends_with('.') {
    return None;
  }
  Some((host, false))
}

/// Accept decimal ports in `1..=65535` without leading zeroes.
fn valid_port(port: &str) -> bool {
  !port.is_empty() && !port.starts_with('0') && port.bytes().all(|byte| byte.is_ascii_digit()) && port.parse::<u16>().is_ok()
}

/// Characters allowed in a redirect URI outside bracketed IPv6 authorities. Query, fragment, userinfo, and whitespace are excluded.
fn redirect_byte_allowed(byte: u8) -> bool {
  matches!(byte, b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'.' | b'_' | b'~' | b':' | b'/')
}

/// Percent-encode a query value. Unreserved characters are left as-is.
pub fn query_encode(value: &str) -> String {
  let mut out = String::with_capacity(value.len());
  for byte in value.bytes() {
    match byte {
      b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'.' | b'_' | b'~' => out.push(byte as char),
      _ => out.push_str(&format!("%{byte:02X}")),
    }
  }
  out
}

/// Append encoded query pairs. The redirect URI itself has no query string.
pub fn redirect_with_query(uri: &str, pairs: &[(&str, &str)]) -> String {
  let mut out = String::from(uri);
  out.push('?');
  for (index, (key, value)) in pairs.iter().enumerate() {
    if index > 0 {
      out.push('&');
    }
    out.push_str(key);
    out.push('=');
    out.push_str(&query_encode(value));
  }
  out
}

#[cfg(test)]
mod tests {
  use super::*;

  /// Allow HTTPS redirect URIs and loopback HTTP redirect URIs.
  #[test]
  fn https_and_loopback_are_allowed() {
    assert!(redirect_uri_is_allowed("https://example.com/callback"));
    assert!(redirect_uri_is_allowed("https://example.com"));
    assert!(redirect_uri_is_allowed("https://example.com/"));
    assert!(redirect_uri_is_allowed("http://127.0.0.1:8734/callback"));
    assert!(redirect_uri_is_allowed("http://127.0.0.1:8734/"));
    assert!(redirect_uri_is_allowed("http://localhost/callback"));
    assert!(redirect_uri_is_allowed("http://[::1]:8734/callback"));
    assert!(redirect_uri_is_allowed("http://[::1]/"));
    assert!(redirect_uri_is_allowed("https://[::1]/callback"));
  }

  /// Reject redirect URIs containing queries, fragments, userinfo, or remote HTTP.
  #[test]
  fn query_fragment_userinfo_and_remote_http_are_rejected() {
    assert!(!redirect_uri_is_allowed("https://example.com/callback?next=1"));
    assert!(!redirect_uri_is_allowed("https://example.com/callback#frag"));
    assert!(!redirect_uri_is_allowed("https://user@example.com/callback"));
    assert!(!redirect_uri_is_allowed("http://evil.example/callback"));
    assert!(!redirect_uri_is_allowed("http://127.0.0.1.evil.example/callback"));
    assert!(!redirect_uri_is_allowed("http://[2001:db8::1]/callback"));
    assert!(!redirect_uri_is_allowed("https://example.com/callback path"));
    assert!(!redirect_uri_is_allowed("https://example.com/a<b"));
    assert!(!redirect_uri_is_allowed("https://example.com/a[b]"));
    assert!(!redirect_uri_is_allowed("https://example.com:0/callback"));
    assert!(!redirect_uri_is_allowed("https://example.com:080/callback"));
    assert!(!redirect_uri_is_allowed("https://example.com:999999/callback"));
    assert!(!redirect_uri_is_allowed("http://[::1]:70000/callback"));
    assert!(!redirect_uri_is_allowed("http://::1/callback"));
  }
}

use bytes::Bytes;
use log::warn;
use std::error::Error;
use std::fmt::{Display, Formatter};
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use wreq::dns::{Addrs, Name, Resolve, Resolving};
use wreq::redirect::{Attempt, Policy};
use wreq::{Client, StatusCode};

const USER_AGENT: &str = "storyteller-web/1.0";

#[cfg(test)]
tokio::task_local! {
  pub(crate) static FIXTURE_MEDIA_DOWNLOAD: Box<dyn Fn(&str) -> Option<Bytes> + Send + Sync>;
}

/// Follow up to this many redirects. Many legitimate file URLs (CDN edges,
/// Wikimedia's `Special:FilePath`, S3 pre-sign indirections) answer with a 3xx
/// before serving the bytes, so we must follow them rather than treat the 3xx
/// as a download failure.
const MAX_REDIRECTS: usize = 10;

/// Cap on decoded bytes, enforced per chunk so gzip bombs are cut off too.
const MAX_DOWNLOAD_BYTES: usize = 1 << 30;

// TODO(bt, 2025-06-03): Don't load the entire file into memory!

#[derive(Debug)]
pub enum DownloadFileToBytesError {
  WreqError(wreq::Error),
  TooLarge { url: String },
  /// The URL (or a redirect target) is not http(s) or names a loopback/private/link-local host.
  ForbiddenDestination { url: String },
  BadResponseError {
    status_code: StatusCode,
    body: Bytes,
    url: String,
  }
}

fn is_forbidden_ipv4(ip: Ipv4Addr) -> bool {
  let o = ip.octets();
  ip.is_loopback() || ip.is_private() || ip.is_link_local() || ip.is_unspecified()
      || ip.is_broadcast() || (o[0] == 100 && (o[1] & 0xc0) == 64) // 100.64.0.0/10 CGNAT
}

fn is_forbidden_ip(ip: IpAddr) -> bool {
  match ip {
    IpAddr::V4(ip) => is_forbidden_ipv4(ip),
    IpAddr::V6(ip) => match ip.to_ipv4_mapped() {
      Some(v4) => is_forbidden_ipv4(v4),
      None => ip.is_loopback() || ip.is_unspecified()
          || (ip.segments()[0] & 0xfe00) == 0xfc00 // fc00::/7 unique local
          || (ip.segments()[0] & 0xffc0) == 0xfe80, // fe80::/10 link local
    },
  }
}

/// Checks the URL text only (IP literals and local-looking names). A public DNS name that resolves
/// to a private address is refused separately, when the connection is made, by `PublicOnlyResolver`.
fn is_forbidden_destination(uri: &wreq::Uri) -> bool {
  if !matches!(uri.scheme_str(), Some("http") | Some("https")) {
    return true;
  }
  let Some(host) = uri.host() else { return true };
  let host = host.trim_start_matches('[').trim_end_matches(']').trim_end_matches('.').to_ascii_lowercase();
  match host.parse::<IpAddr>() {
    Ok(ip) => is_forbidden_ip(ip),
    Err(_) => host == "localhost" || host.ends_with(".localhost") || host.ends_with(".local")
        || host.ends_with(".internal"),
  }
}

/// Resolves host names for the downloader and drops every loopback, private and link-local
/// address. The connection is made to one of the addresses that survive, so a name that resolves
/// (or is rebound) to an internal address cannot be reached, on the first request or on a redirect.
struct PublicOnlyResolver;

impl Resolve for PublicOnlyResolver {
  fn resolve(&self, name: Name) -> Resolving {
    Box::pin(async move {
      let addrs = tokio::net::lookup_host((name.as_str(), 0)).await?.collect::<Vec<SocketAddr>>();
      let allowed = retain_public_addresses(addrs);
      if allowed.is_empty() {
        let reason: Box<dyn Error + Send + Sync> =
            format!("{} does not resolve to a public address", name.as_str()).into();
        return Err(reason);
      }
      Ok(Box::new(allowed.into_iter()) as Addrs)
    })
  }
}

fn retain_public_addresses(addrs: Vec<SocketAddr>) -> Vec<SocketAddr> {
  addrs.into_iter().filter(|addr| !is_forbidden_ip(addr.ip())).collect()
}

fn redirect_policy(attempt: Attempt) -> wreq::redirect::Action {
  if attempt.previous.len() > MAX_REDIRECTS {
    attempt.error("too many redirects")
  } else if is_forbidden_destination(&attempt.uri) {
    attempt.error("redirect to forbidden destination")
  } else {
    attempt.follow()
  }
}

/// Downloads a (binary) file to memory. Good for images, etc. Not great for large files.
pub async fn http_download_url_to_bytes(url: &str) -> Result<Bytes, DownloadFileToBytesError> {
  #[cfg(test)]
  if let Ok(Some(bytes)) = FIXTURE_MEDIA_DOWNLOAD.try_with(|download| download(url)) {
    return Ok(bytes);
  }

  // Normalize like the client does (e.g. a space becomes %20), then validate and request that exact URL.
  let url = match url::Url::parse(url).ok().and_then(|u| u.as_str().parse::<wreq::Uri>().ok()) {
    Some(uri) if !is_forbidden_destination(&uri) => uri.to_string(),
    _ => return Err(DownloadFileToBytesError::ForbiddenDestination { url: url.to_string() }),
  };
  let url = url.as_str();

  // No proxy (including HTTP(S)_PROXY from the environment): a proxy would resolve the target
  // name itself and bypass `PublicOnlyResolver`.
  let client = Client::builder()
      .gzip(true)
      .no_proxy()
      .dns_resolver(PublicOnlyResolver)
      .redirect(Policy::custom(redirect_policy))
      .build()?;

  let mut response = client.get(url) // NB: No IntoUrl for &Url.
      .header("User-Agent", USER_AGENT)
      .header("Accept", "*/*")
      .send()
      .await?;

  let status = response.status();

  let mut buffer = Vec::new();
  while let Some(chunk) = response.chunk().await? {
    if buffer.len() + chunk.len() > MAX_DOWNLOAD_BYTES {
      return Err(DownloadFileToBytesError::TooLarge { url: url.to_string() });
    }
    buffer.extend_from_slice(&chunk);
  }
  let bytes = Bytes::from(buffer);

  if !status.is_success() {
    warn!("Error downloading URL (status={}): {:?}", status.as_u16(), url);

    return Err(DownloadFileToBytesError::BadResponseError {
      status_code: status,
      body: bytes,
      url: url.to_string(),
    });
  }

  Ok(bytes)
}

impl Error for DownloadFileToBytesError {
  fn source(&self) -> Option<&(dyn Error + 'static)> {
    match self {
      DownloadFileToBytesError::WreqError(e) => Some(e),
      DownloadFileToBytesError::BadResponseError { .. }
        | DownloadFileToBytesError::TooLarge { .. }
        | DownloadFileToBytesError::ForbiddenDestination { .. } => None,
    }
  }
}

impl Display for DownloadFileToBytesError {
  fn fmt(&self, f: &mut Formatter<'_>) -> std::fmt::Result {
    match self {
      DownloadFileToBytesError::WreqError(e) => write!(f, "Wreq error: {}", e),
      DownloadFileToBytesError::TooLarge { url } => write!(f, "Download of {} exceeded {} bytes", url, MAX_DOWNLOAD_BYTES),
      DownloadFileToBytesError::ForbiddenDestination { url } => write!(f, "Forbidden download destination: {}", url),
      DownloadFileToBytesError::BadResponseError { status_code, body, url } => {
        write!(f, "Bad response (status={}) fetching {} : {:?}", status_code.as_u16(), url, body)
      }
    }
  }
}

impl From<wreq::Error> for DownloadFileToBytesError {
  fn from(e: wreq::Error) -> Self {
    DownloadFileToBytesError::WreqError(e)
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  fn forbidden(u: &str) -> bool { is_forbidden_destination(&u.parse().unwrap()) }

  #[test]
  fn blocks_internal_destinations() {
    for u in ["http://127.0.0.1/x", "http://10.1.2.3/", "http://192.168.0.1/", "http://169.254.169.254/latest",
      "http://172.16.0.1/", "http://100.64.0.1/", "http://0.0.0.0/", "http://[::1]/", "http://[fd00::1]/",
      "http://[fe80::1]/", "http://[::ffff:127.0.0.1]/", "http://localhost/", "http://svc.internal/", "ftp://example.com/x"] {
      assert!(forbidden(u), "{u}");
    }
  }

  #[test]
  fn resolved_internal_addresses_are_dropped() {
    let addrs = ["127.0.0.1:0", "10.0.0.5:0", "169.254.169.254:0", "[::1]:0", "[fd00::1]:0", "93.184.216.34:0", "[2606:4700::1111]:0"]
        .iter().map(|a| a.parse::<SocketAddr>().unwrap()).collect::<Vec<_>>();
    let kept = retain_public_addresses(addrs).iter().map(|a| a.ip().to_string()).collect::<Vec<_>>();
    assert_eq!(kept, vec!["93.184.216.34", "2606:4700::1111"]);
  }

  #[test]
  fn names_resolving_only_to_internal_addresses_leave_nothing() {
    let addrs = vec!["127.0.0.1:0".parse().unwrap(), "192.168.1.1:0".parse().unwrap()];
    assert!(retain_public_addresses(addrs).is_empty());
  }

  // Neither lookup needs the network: `localhost` comes from the hosts file and an address
  // literal resolves to itself.
  #[tokio::test]
  async fn resolver_refuses_names_that_resolve_to_internal_addresses() {
    let error = PublicOnlyResolver.resolve(Name::from("localhost")).await.err().expect("localhost is loopback");
    assert_eq!(error.to_string(), "localhost does not resolve to a public address");
  }

  #[tokio::test]
  async fn resolver_keeps_public_addresses() {
    let addrs = PublicOnlyResolver.resolve(Name::from("93.184.216.34")).await.expect("public address").collect::<Vec<_>>();
    assert_eq!(addrs, vec!["93.184.216.34:0".parse::<SocketAddr>().unwrap()]);
  }

  #[test]
  fn allows_public_destinations() {
    for u in ["https://example.com/a.png", "http://8.8.8.8/", "https://cdn.example.com:8443/x", "http://100.128.0.1/"] {
      assert!(!forbidden(u), "{u}");
    }
  }
}

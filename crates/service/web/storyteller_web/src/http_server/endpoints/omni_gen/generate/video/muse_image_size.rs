use std::collections::HashSet;
use std::time::Duration;

use tokens::tokens::media_files::MediaFileToken;
use wreq::header::{ACCEPT_ENCODING, CONTENT_LENGTH};
use wreq::redirect::Policy;
use wreq::Client;

use crate::http_server::common_responses::common_web_error::CommonWebError;
use crate::util::lookup::lookup_media_files_as_cdn_url_list_and_map::MediaFilesAsCdnUrlListAndMap;

const MAX_IMAGE_BYTES: u64 = 20 * 1024 * 1024;
const STORAGE_TIMEOUT: Duration = Duration::from_secs(4);

pub(super) async fn validate_muse_image_sizes(
  maybe_first_frame: Option<&MediaFileToken>,
  reference_images: &[MediaFileToken],
  media: &MediaFilesAsCdnUrlListAndMap,
) -> Result<(), CommonWebError> {
  let mut seen = HashSet::new();
  let mut unknown = Vec::new();
  let images = maybe_first_frame.into_iter().map(|token| (token, "The first frame".to_string()))
    .chain(reference_images.iter().enumerate()
      .map(|(index, token)| (token, format!("Reference image {}", index + 1))));

  for (token, label) in images {
    if !seen.insert(token) {
      continue;
    }
    if let Some(size) = media.metadata_by_token.get(token).and_then(|item| item.maybe_file_size_bytes) {
      validate_size(size, &label)?;
    } else {
      unknown.push((token, label));
    }
  }

  if unknown.is_empty() {
    return Ok(());
  }

  // Legacy files can have a zero stored size. Verify the canonical object without downloading it.
  let client = Client::builder()
    .redirect(Policy::none())
    .timeout(STORAGE_TIMEOUT)
    .build()
    .map_err(CommonWebError::from_error)?;
  let probes = unknown.into_iter().map(|(token, label)| {
    let client = &client;
    async move {
      let size = match media.token_to_url_map.get(token) {
        Some(url) => object_size(client, url).await,
        None => None,
      };
      let size = size.ok_or_else(|| CommonWebError::BadInputWithSimpleMessage(
        format!("{label} has no verifiable file size. Re-upload it before trying Muse Video 2."),
      ))?;
      validate_size(size, &label)
    }
  });
  futures::future::try_join_all(probes).await?;
  Ok(())
}

async fn object_size(client: &Client, url: &str) -> Option<u64> {
  let response = client.head(url).header(ACCEPT_ENCODING, "identity").send().await.ok()?;
  if !response.status().is_success() {
    return None;
  }
  response.headers().get(CONTENT_LENGTH)?.to_str().ok()?.parse::<u64>().ok().filter(|size| *size > 0)
}

fn validate_size(size: u64, label: &str) -> Result<(), CommonWebError> {
  if size > MAX_IMAGE_BYTES {
    return Err(CommonWebError::BadInputWithSimpleMessage(
      format!("{label} exceeds Muse Video 2's 20 MiB per-image limit."),
    ));
  }
  Ok(())
}

#[cfg(test)]
mod tests {
  use super::*;
  use tokio::io::{AsyncReadExt, AsyncWriteExt};
  use tokio::net::TcpListener;

  #[tokio::test]
  async fn muse_video_legacy_image_requires_a_nonzero_storage_size() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}/reference.png", listener.local_addr().unwrap());
    let server = tokio::spawn(async move {
      for length in [Some(0), None, Some(MAX_IMAGE_BYTES), Some(MAX_IMAGE_BYTES + 1)] {
        let (mut stream, _) = listener.accept().await.unwrap();
        let mut request = [0; 1024];
        let read = stream.read(&mut request).await.unwrap();
        assert!(request[..read].starts_with(b"HEAD /reference.png "));
        let length = length.map(|value| format!("Content-Length: {value}\r\n")).unwrap_or_default();
        let response = format!("HTTP/1.1 200 OK\r\n{length}Connection: close\r\n\r\n");
        stream.write_all(response.as_bytes()).await.unwrap();
      }
    });

    let client = Client::builder().timeout(STORAGE_TIMEOUT).build().unwrap();
    assert_eq!(object_size(&client, &url).await, None);
    assert_eq!(object_size(&client, &url).await, None);
    assert_eq!(object_size(&client, &url).await, Some(MAX_IMAGE_BYTES));
    assert_eq!(object_size(&client, &url).await, Some(MAX_IMAGE_BYTES + 1));
    server.await.unwrap();
  }
}

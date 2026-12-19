use std::collections::HashSet;
use std::time::Duration;

use tokens::tokens::media_files::MediaFileToken;
use wreq::header::{ACCEPT_ENCODING, CONTENT_LENGTH};
use wreq::redirect::Policy;
use wreq::{Client, StatusCode};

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
        Some(url) => object_size(client, url).await?,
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

async fn object_size(client: &Client, url: &str) -> Result<Option<u64>, CommonWebError> {
  let response = client.head(url).header(ACCEPT_ENCODING, "identity").send().await
    .map_err(|_| storage_verification_error())?;
  match response.status() {
    StatusCode::NOT_FOUND | StatusCode::GONE => Ok(None),
    status if status.is_success() => Ok(response.headers().get(CONTENT_LENGTH)
      .and_then(|length| length.to_str().ok())
      .and_then(|length| length.parse::<u64>().ok())
      .filter(|size| *size > 0)),
    _ => Err(storage_verification_error()),
  }
}

fn storage_verification_error() -> CommonWebError {
  CommonWebError::server_error_with_message("Could not verify the Muse Video 2 image size in storage. Try again.")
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
  use actix_web::ResponseError;
  use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
  use tokio::net::TcpListener;

  #[tokio::test]
  async fn muse_video_legacy_image_requires_a_nonzero_storage_size() {
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}/reference.png", listener.local_addr().unwrap());
    let server = tokio::spawn(async move {
      for (status, length) in [
        ("200 OK", Some(0)), ("200 OK", None), ("404 Not Found", Some(12)),
        ("503 Service Unavailable", None),
        ("200 OK", Some(MAX_IMAGE_BYTES)), ("200 OK", Some(MAX_IMAGE_BYTES + 1)),
      ] {
        let (stream, _) = listener.accept().await.unwrap();
        let mut stream = BufReader::new(stream);
        let mut line = String::new();
        stream.read_line(&mut line).await.unwrap();
        assert!(line.starts_with("HEAD /reference.png "));
        loop {
          line.clear();
          assert!(stream.read_line(&mut line).await.unwrap() > 0);
          if line == "\r\n" {
            break;
          }
        }
        let length = length.map(|value| format!("Content-Length: {value}\r\n")).unwrap_or_default();
        let response = format!("HTTP/1.1 {status}\r\n{length}Connection: close\r\n\r\n");
        stream.get_mut().write_all(response.as_bytes()).await.unwrap();
      }
    });

    let token = MediaFileToken::generate();
    let media = MediaFilesAsCdnUrlListAndMap {
      ordered_url_list: vec![url.clone()],
      token_to_url_map: [(token.clone(), url)].into(),
      metadata_by_token: Default::default(),
    };
    let references = [token.clone()];
    for _ in 0..3 {
      let error = validate_muse_image_sizes(None, &references, &media).await.unwrap_err();
      assert!(matches!(error, CommonWebError::BadInputWithSimpleMessage(message)
        if message.contains("Reference image 1") && message.contains("no verifiable file size")));
    }
    let unavailable = validate_muse_image_sizes(None, &references, &media).await.unwrap_err();
    assert!(unavailable.status_code().is_server_error());
    // The same object referenced twice needs only one successful storage check.
    validate_muse_image_sizes(Some(&token), &references, &media).await.unwrap();
    let error = validate_muse_image_sizes(Some(&token), &[], &media).await.unwrap_err();
    assert!(matches!(error, CommonWebError::BadInputWithSimpleMessage(message)
      if message.contains("first frame") && message.contains("20 MiB")));
    let missing = MediaFileToken::generate();
    assert!(validate_muse_image_sizes(Some(&missing), &[], &media).await.is_err());
    server.await.unwrap();
    let unreachable = validate_muse_image_sizes(None, &references, &media).await.unwrap_err();
    assert!(unreachable.status_code().is_server_error());
  }
}

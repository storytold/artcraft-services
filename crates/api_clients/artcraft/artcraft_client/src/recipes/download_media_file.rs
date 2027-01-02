use std::fs::File;
use std::io::{self, Write};
#[cfg(unix)]
use std::os::unix::fs::PermissionsExt;
use std::path::{Path, PathBuf};

use log::{info, warn};
use reqwest::Client;
#[cfg(not(unix))]
use tempfile::NamedTempFile;
use tokio::task::spawn_blocking;
use url::Url;

use tokens::tokens::media_files::MediaFileToken;

use crate::endpoints::media_files::get_media_file::{get_media_file, GetMediaFileSuccessResponse};
use crate::error::api_error::ApiError;
use crate::error::client_error::ClientError;
use crate::error::storyteller_error::StorytellerError;
use crate::utils::api_host::ApiHost;

pub struct DownloadMediaFileArgs<'a, P: AsRef<Path>> {
  pub media_token: &'a MediaFileToken,
  pub api_host: &'a ApiHost,
  pub download_path: DownloadPath<P>,
}

pub enum DownloadPath<P: AsRef<Path>> {
  /// Write the file to this exact path.
  ExactFilename(P),
  /// Write the file into this directory, generating a filename from the CDN URL extension.
  Directory(P),
}

pub struct DownloadMediaFileResult {
  /// The path the file was written to.
  pub downloaded_file_path: PathBuf,

  /// The full media file response from the API.
  pub media_file_response: GetMediaFileSuccessResponse,

  /// Size of downloaded file in bytes.
  pub filesize_bytes: usize,
}

pub async fn download_media_file<P: AsRef<Path>>(args: DownloadMediaFileArgs<'_, P>) -> Result<DownloadMediaFileResult, StorytellerError> {
  let DownloadMediaFileArgs { media_token, api_host, download_path } = args;

  // 1. Fetch media file info from the API.
  let response = get_media_file(api_host, media_token).await?;
  let media_class = &response.media_file.media_class;
  let cdn_url = &response.media_file.media_links.cdn_url;

  info!("Downloading media file {} of class {} from CDN: {}", media_token.as_str(), media_class.to_str(), cdn_url);

  // 2. Determine the output file path.
  let output_path = match &download_path {
    DownloadPath::ExactFilename(path) => path.as_ref().to_path_buf(),
    DownloadPath::Directory(dir) => {
      let filename = derive_filename_from_url(cdn_url, &media_token);
      dir.as_ref().join(filename)
    },
  };

  // 3. Download the bytes from the CDN.
  let bytes = download_bytes(cdn_url).await?;

  // Keep the entire write and atomic replacement in one blocking task.
  let filesize_bytes = bytes.len();
  write_download(&output_path, bytes).await.map_err(|err| StorytellerError::Client(ClientError::IoError(err)))?;

  info!("Downloaded {} bytes to {:?}", filesize_bytes, output_path);

  Ok(DownloadMediaFileResult { downloaded_file_path: output_path, media_file_response: response, filesize_bytes })
}

// ── Helpers ──

async fn download_bytes(url: &Url) -> Result<Vec<u8>, StorytellerError> {
  let client = Client::builder().gzip(true).build().map_err(|err| StorytellerError::Client(ClientError::ReqwestError(err)))?;

  let response = client.get(url.as_str()).send().await.map_err(|err| StorytellerError::Api(ApiError::OtherReqwestError(err)))?;

  let status_code = response.status();

  if !status_code.is_success() {
    let body = response.text().await.unwrap_or_else(|err| {
      warn!("Failed to retrieve response body: {}", err);
      "".to_string()
    });
    return Err(StorytellerError::Api(ApiError::UncategorizedBadResponseWithStatusAndBody { status_code, body }));
  }

  let bytes = response.bytes().await.map_err(|err| StorytellerError::Client(ClientError::ReqwestError(err)))?;

  Ok(bytes.to_vec())
}

async fn write_download(path: &Path, bytes: Vec<u8>) -> io::Result<()> {
  let path = path.to_owned();
  spawn_blocking(move || replace_download(&path, |file| file.write_all(&bytes))).await.map_err(io::Error::other)?
}

fn replace_download(path: &Path, write: impl FnOnce(&mut File) -> io::Result<()>) -> io::Result<()> {
  // Stage in the same directory for an atomic rename. The random .tmp name
  // cannot match the support tool's media-token prefix during a partial write.
  let parent = path.parent().filter(|dir| !dir.as_os_str().is_empty()).unwrap_or(Path::new("."));
  // On Unix, stage with the mode a plain create would have (0666 masked by the
  // umask) instead of the temporary file's private 0600.
  #[cfg(unix)]
  let mut staged = tempfile::Builder::new().permissions(std::fs::Permissions::from_mode(0o666)).tempfile_in(parent)?;
  #[cfg(not(unix))]
  let mut staged = NamedTempFile::new_in(parent)?;
  write(staged.as_file_mut())?;
  staged.flush()?;
  staged.as_file().sync_all()?;

  // Replace the directory entry itself, never writing through a destination
  // symlink. On error the temporary file is dropped and the old entry survives.
  staged.persist(path).map_err(|err| err.error)?;
  Ok(())
}

/// Derive a filename from the CDN URL's path extension, falling back to the media token.
fn derive_filename_from_url(url: &Url, media_token: &MediaFileToken) -> String {
  let path = url.path();
  let extension = Path::new(path)
    .extension() // NB: without dot '.'
    .and_then(|ext| ext.to_str())
    .unwrap_or("bin");

  // NB: The token and extension come from the request and the server; keep them to filename-safe
  // characters so neither can add path separators or `..`.
  format!("{}.{}", filename_safe(media_token.as_str()), filename_safe(extension))
}

fn filename_safe(value: &str) -> String {
  value.chars().map(|c| if c.is_ascii_alphanumeric() || c == '_' || c == '-' { c } else { '_' }).collect()
}

#[cfg(test)]
mod tests {
  use super::*;

  mod write_tests {
    use std::fs;

    use super::*;

    #[tokio::test]
    async fn creates_then_replaces_the_entire_file() {
      let dir = tempfile::tempdir().unwrap();
      let output = dir.path().join("video.mp4");
      write_download(&output, b"first contents".to_vec()).await.unwrap();
      assert_eq!(tokio::fs::read(&output).await.unwrap(), b"first contents");
      write_download(&output, b"short".to_vec()).await.unwrap();
      assert_eq!(tokio::fs::read(&output).await.unwrap(), b"short");
    }

    #[test]
    fn interrupted_first_write_leaves_no_cache_entry_or_temp_file() {
      let dir = tempfile::tempdir().unwrap();
      let output = dir.path().join("mf_test.mp4");
      let err = replace_download(&output, |file| {
        file.write_all(&[7; 4096])?;
        for entry in fs::read_dir(dir.path())? {
          assert!(!entry?.file_name().to_string_lossy().starts_with("mf_test."));
        }
        Err(io::Error::other("interrupted download"))
      })
      .unwrap_err();

      assert_eq!(err.to_string(), "interrupted download");
      assert_eq!(fs::read_dir(dir.path()).unwrap().count(), 0);
    }

    #[test]
    fn interrupted_replacement_preserves_previous_download() {
      let dir = tempfile::tempdir().unwrap();
      let output = dir.path().join("mf_test.mp4");
      fs::write(&output, b"previous").unwrap();

      let result = replace_download(&output, |file| {
        file.write_all(b"partial")?;
        assert_eq!(fs::read(&output)?, b"previous");
        Err(io::Error::other("write failed"))
      });

      assert!(result.is_err());
      assert_eq!(fs::read(&output).unwrap(), b"previous");
      assert_eq!(fs::read_dir(dir.path()).unwrap().count(), 1);
    }

    #[test]
    fn overlapping_downloads_only_publish_complete_files() {
      let dir = tempfile::tempdir().unwrap();
      let output = dir.path().join("mf_test.mp4");

      replace_download(&output, |first| {
        first.write_all(b"first ")?;
        assert!(!output.exists());
        replace_download(&output, |second| second.write_all(b"second"))?;
        first.write_all(b"complete")?;
        assert_eq!(fs::read(&output)?, b"second");
        Ok(())
      })
      .unwrap();

      assert_eq!(fs::read(&output).unwrap(), b"first complete");
      assert_eq!(fs::read_dir(dir.path()).unwrap().count(), 1);
    }

    #[tokio::test]
    async fn propagates_io_errors_and_cleans_up_after_failed_rename() {
      let dir = tempfile::tempdir().unwrap();
      let output = dir.path().join("directory");
      tokio::fs::create_dir(&output).await.unwrap();
      assert!(write_download(&output, vec![1]).await.is_err());
      assert!(tokio::fs::metadata(&output).await.unwrap().is_dir());
      let missing = dir.path().join("missing/file");
      let err = write_download(&missing, vec![2]).await.unwrap_err();
      assert_eq!(err.kind(), io::ErrorKind::NotFound);
      let mut entries = tokio::fs::read_dir(dir.path()).await.unwrap();
      assert_eq!(entries.next_entry().await.unwrap().unwrap().path(), output);
      assert!(entries.next_entry().await.unwrap().is_none());
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn replaces_a_symlink_without_writing_through_it() {
      let dir = tempfile::tempdir().unwrap();
      let target = dir.path().join("original");
      let output = dir.path().join("video.mp4");
      tokio::fs::write(&target, b"unchanged").await.unwrap();
      tokio::fs::symlink(&target, &output).await.unwrap();
      write_download(&output, b"new".to_vec()).await.unwrap();
      assert_eq!(tokio::fs::read(&target).await.unwrap(), b"unchanged");
      assert_eq!(tokio::fs::read(&output).await.unwrap(), b"new");
      assert!(tokio::fs::symlink_metadata(&output).await.unwrap().is_file());

      // The download's mode follows the umask, like a plain create.
      let plain = dir.path().join("plain");
      fs::File::create_new(&plain).unwrap();
      let mode = |path: &Path| {
        use std::os::unix::fs::PermissionsExt;
        fs::metadata(path).unwrap().permissions().mode() & 0o777
      };
      assert_eq!(mode(&output), mode(&plain));
    }
  }

  #[test]
  fn derive_filename_from_url_extracts_extension() {
    let url = Url::parse("https://cdn.example.com/files/abc123.png").unwrap();
    let token = MediaFileToken::new_from_str("mf_test123");
    assert_eq!(derive_filename_from_url(&url, &token), "mf_test123.png");
  }

  #[test]
  fn derive_filename_from_url_handles_no_extension() {
    let url = Url::parse("https://cdn.example.com/files/abc123").unwrap();
    let token = MediaFileToken::new_from_str("mf_test123");
    assert_eq!(derive_filename_from_url(&url, &token), "mf_test123.bin");
  }

  #[test]
  fn derive_filename_from_url_cannot_traverse() {
    let url = Url::parse("https://cdn.example.com/files/abc123.png").unwrap();
    let token = MediaFileToken::new_from_str("../../etc/cron.d/x");
    assert_eq!(derive_filename_from_url(&url, &token), "______etc_cron_d_x.png");
  }

  #[test]
  fn derive_filename_from_url_handles_query_params() {
    let url = Url::parse("https://cdn.example.com/files/abc123.mp4?token=xyz").unwrap();
    let token = MediaFileToken::new_from_str("mf_test123");
    assert_eq!(derive_filename_from_url(&url, &token), "mf_test123.mp4");
  }
}

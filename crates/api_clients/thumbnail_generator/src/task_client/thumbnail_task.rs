use log::error;
use serde_json::{json, Value};


#[derive(Debug)]
pub enum ThumbnailTaskInputMimeType {
    MP4,
    MOV,
}

pub enum ThumbnailTaskOutputMimeType {
    PNG,
    JPEG,
    GIF,
}

impl ThumbnailTaskInputMimeType {
    fn as_str(&self) -> &str {
        match self {
            ThumbnailTaskInputMimeType::MP4 => "video/mp4",
            ThumbnailTaskInputMimeType::MOV => "video/quicktime",
        }
    }

    fn as_string(&self) -> String {
        self.as_str().to_string()
    }

    fn to_output_mimetypes(&self) -> Vec<ThumbnailTaskOutputMimeType> {
        match self {
            ThumbnailTaskInputMimeType::MP4 | ThumbnailTaskInputMimeType::MOV => vec![
                ThumbnailTaskOutputMimeType::JPEG,
                ThumbnailTaskOutputMimeType::GIF,
            ],
        }
    }
}

impl ThumbnailTaskOutputMimeType {
    fn as_str(&self) -> &str {
        match self {
            ThumbnailTaskOutputMimeType::PNG => "image/png",
            ThumbnailTaskOutputMimeType::JPEG => "image/jpeg",
            ThumbnailTaskOutputMimeType::GIF => "image/gif",
        }
    }

    fn as_string(&self) -> String {
        self.as_str().to_string()
    }

    fn to_extension(&self) -> &str {
        match self {
            ThumbnailTaskOutputMimeType::PNG => "png",
            ThumbnailTaskOutputMimeType::JPEG => "jpg",
            ThumbnailTaskOutputMimeType::GIF => "gif",
        }
    }
}


#[derive(Debug)]
pub enum ThumbnailTaskError {
    InvalidTask,
    RequestError,
}

struct ThumbnailTask{
    bucket: String,
    path: String,
    source_mimetype: String,
    output_mimetype: String,
    output_extension: String,
    output_suffix: String,
    event_id: String,
}

#[derive(Debug)]
pub struct ThumbnailTaskBuilder{
    source_mimetype: ThumbnailTaskInputMimeType,
    bucket: Option<String>,
    path: Option<String>,
    output_extension: Option<String>,
    output_suffix: Option<String>,
    event_id: Option<String>,
}

impl ThumbnailTaskBuilder {
    pub fn new_for_source_mimetype(source_mimetype: ThumbnailTaskInputMimeType) -> Self {
        Self {
            source_mimetype,
            bucket: None,
            path: None,
            output_extension: None,
            output_suffix: None,
            event_id: None,
        }
    }

    pub fn with_bucket(&mut self, bucket: &str) -> &mut Self {
        self.bucket = Some(bucket.to_string());
        self
    }

    pub fn with_path(&mut self, path: &str) -> &mut Self {
        self.path = Some(path.to_string());
        self
    }

    pub fn with_output_suffix(&mut self, output_suffix: &str) -> &mut Self {
        self.output_suffix = Some(output_suffix.to_string());
        self
    }

    pub fn with_event_id(&mut self, event_id: &str) -> &mut Self {
        self.event_id = Some(event_id.to_string());
        self
    }

    fn build(&self, thumbnail_task_output_mime_type: ThumbnailTaskOutputMimeType) -> Result<ThumbnailTask, String> {
        Ok(ThumbnailTask {
            source_mimetype: self.source_mimetype.as_string(),
            output_mimetype: thumbnail_task_output_mime_type.as_string(),
            output_extension: thumbnail_task_output_mime_type.to_extension().to_string(),
            bucket: self.bucket.clone().ok_or("bucket is required")?,
            path: self.path.clone().ok_or("path is required")?,
            output_suffix: self.output_suffix.clone().unwrap_or("".to_string()),
            event_id: self.event_id.clone().ok_or("event_id is required")?,
        })
    }

    pub async fn send_all(&self) -> Result<(), ThumbnailTaskError> {
        let mut results: Vec<Result<(), ThumbnailTaskError>> = vec![];
        for output_mimetype in self.source_mimetype.to_output_mimetypes() {
            match self.build(output_mimetype) {
                Ok(task) => {
                    match task.send().await {
                        Ok(_) => {},
                        Err(err) => {
                            error!("Failed to send thumbnail task: {}", err);
                            results.push(Err(ThumbnailTaskError::RequestError));
                        },
                    }
                }
                Err(err) => {
                    error!("Invalid thumbnail task: {:?} with err {:?}", self, err);
                    results.push(Err(ThumbnailTaskError::InvalidTask));
                },
            };

        }

        if results.iter().any(|r| r.is_err()) {
            Err(ThumbnailTaskError::RequestError)
        } else {
            Ok(())
        }
    }
}

impl ThumbnailTask{
    fn request_json(&self) -> Value {
        let output_path = format!(
            "{}-{}.{}",
            self.path,
            self.output_suffix,
            self.output_extension);

        let input = json!({
            "bucket": self.bucket,
            "path": self.path,
            "type": self.source_mimetype,
        });

        let output = json!({
            "bucket": self.bucket,
            "path": output_path,
            "type": self.output_mimetype,
        });

        // TODO@madhukar: add tags -> metadata for gcs objects
        let tags = json!([]);

        json!({
            "event_id": self.event_id,
            "input": input,
            "output": output,
            "tags": tags,
        })
    }

    async fn send(&self) -> Result<(), String> {
        // TODO: retries?
        // TODO: move to config
        let url = easyenv::get_env_string_or_default(
            "THUMBNAIL_GENERATOR_API_URL",
            "http://media-server.thumbnail-generator/tasks",
        );

        let basic_auth = easyenv::get_env_string_or_default(
            "THUMBNAIL_GENERATOR_API_BASIC_AUTH",
            "",
        );

        let endpoint = thumbnail_endpoint(&url)?;
        let route = if basic_auth.is_empty() { None } else { credential_route(&endpoint) };
        let builder = reqwest::Client::builder()
            .connect_timeout(std::time::Duration::from_secs(5))
            .timeout(std::time::Duration::from_secs(30))
            .redirect(reqwest::redirect::Policy::none());
        let builder = if route == Some(AuthRoute::DirectHttp) { builder.no_proxy() } else { builder };
        let client = builder.build()
            .map_err(|_| "Failed to initialize the thumbnail client")?;
        let mut request = client.post(endpoint);
        if route.is_some() {
            request = request.header("Authorization", format!("Basic {basic_auth}"));
        } else if !basic_auth.is_empty() {
            log::error!("Refusing to send thumbnail credentials over an untrusted connection");
        }
        let response = request.json(&self.request_json()).send().await
            .map_err(|_| "Thumbnail request failed")?;
        if !response.status().is_success() {
            return Err(format!("Thumbnail endpoint returned HTTP {}", response.status().as_u16()));
        }
        Ok(())
    }
}

fn thumbnail_endpoint(raw: &str) -> Result<reqwest::Url, &'static str> {
    let url = reqwest::Url::parse(raw).map_err(|_| "Invalid thumbnail endpoint")?;
    if !matches!(url.scheme(), "https" | "http") || !url.has_host()
        || !url.username().is_empty() || url.password().is_some() {
        return Err("Unsupported thumbnail endpoint");
    }
    Ok(url)
}

/// The in-cluster default endpoint (`<service>.<namespace>`), which has no TLS.
const DEFAULT_CLUSTER_HOST: &str = "media-server.thumbnail-generator";

#[derive(Debug, PartialEq, Eq)]
enum AuthRoute {
    Https,
    DirectHttp,
}

/// Plain HTTP credentials must reach the cluster or loopback without going through a proxy.
fn credential_route(url: &reqwest::Url) -> Option<AuthRoute> {
    if url.scheme() == "https" {
        return Some(AuthRoute::Https);
    }
    if url.scheme() != "http" {
        return None;
    }
    // The parser distinguishes IP literals from DNS names, including bracketed IPv6.
    let Some(domain) = url.domain() else {
        return url.host_str().is_some_and(|host| {
            host == "[::1]" || host.parse::<std::net::Ipv4Addr>().is_ok_and(|ip| ip.is_loopback())
        }).then_some(AuthRoute::DirectHttp);
    };
    let host = domain.strip_suffix('.').unwrap_or(domain);
    let internal = !host.is_empty() && (host == DEFAULT_CLUSTER_HOST
        || !host.contains('.')
        || host.ends_with(".svc")
        || host.ends_with(".cluster.local"));
    internal.then_some(AuthRoute::DirectHttp)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn quicktime_thumbnail_uses_correct_source_mime_type() {
    let task = ThumbnailTaskBuilder::new_for_source_mimetype(ThumbnailTaskInputMimeType::MOV)
      .with_bucket("test-bucket")
      .with_path("video.mov")
      .with_event_id("test-event")
      .build(ThumbnailTaskOutputMimeType::JPEG)
      .unwrap();
    let json = task.request_json();
    assert_eq!(json["input"]["type"], "video/quicktime");
    assert_eq!(json["input"]["path"], "video.mov");
  }

  #[test]
  fn credentials_are_not_sent_over_public_plaintext_http() {
    let tls = thumbnail_endpoint("https://thumbs.example.com/tasks").unwrap();
    assert_eq!(credential_route(&tls), Some(AuthRoute::Https));
    for url in ["http://media-server.thumbnail-generator/tasks",
        "http://media-server.thumbnail-generator.svc.cluster.local/tasks", "http://127.0.0.1:8080/tasks", "http://127.0.0.2/tasks",
        "http://[::1]/", "http://[::1]:8080/tasks", "http://thumbs/tasks", "http://thumbs.svc.cluster.local./",
        "http://thumbs.svc./"] {
      assert_eq!(credential_route(&thumbnail_endpoint(url).unwrap()), Some(AuthRoute::DirectHttp), "{url}");
    }
    // 134744072 is the integer form of 8.8.8.8; the backslash ends the host at thumbs.example.com.
    for url in ["http://thumbs.example.com/tasks", "http:///thumbs.example.com/tasks",
        "http://thumbs.svc.example.com/", "http://[2001:db8::1]/", "http://192.0.2.1/", "http://134744072/tasks",
        "http://thumbs.example.com\\.svc"] {
      assert_eq!(credential_route(&thumbnail_endpoint(url).unwrap()), None, "{url}");
    }
    for url in ["http://user@thumbs.example.com/tasks", "https://user@localhost/", "ftp://thumbs.example.com/tasks"] {
      assert!(thumbnail_endpoint(url).is_err());
    }
  }
}

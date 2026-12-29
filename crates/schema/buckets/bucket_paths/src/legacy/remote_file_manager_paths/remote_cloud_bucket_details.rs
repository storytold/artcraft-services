use crate::legacy::remote_file_manager_paths::file_descriptor::FileDescriptor;
use crate::legacy::remote_file_manager_paths::media_descriptor;
use crate::legacy::remote_file_manager_paths::weights_descriptor;

/// The stored bucket details name a prefix or suffix that has no file descriptor.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum UnknownBucketDetails {
    Prefix(String),
    Suffix(String),
}

impl std::fmt::Display for UnknownBucketDetails {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            UnknownBucketDetails::Prefix(prefix) => write!(f, "Unknown prefix: {}", prefix),
            UnknownBucketDetails::Suffix(suffix) => write!(f, "Unknown suffix: {}", suffix),
        }
    }
}

impl std::error::Error for UnknownBucketDetails {}

#[derive(Debug, Clone)]
pub struct RemoteCloudBucketDetails {
    pub object_hash: String,
    pub prefix: String,
    pub suffix: String,
}

impl RemoteCloudBucketDetails {
    pub fn new(object_hash: String, prefix: String, suffix: String) -> Self {
        Self {
            object_hash,
            prefix,
            suffix
        }
    }
    pub fn get_object_hash(&self) -> &str {
        &self.object_hash
    }
    pub fn get_prefix(&self) -> &str {
        &self.prefix
    }
    pub fn get_suffix(&self) -> &str {
        &self.suffix
    }

    // this is not really useful for downloads remove...
    pub fn try_file_descriptor_from_bucket_details(&self) -> Result<Box<dyn FileDescriptor>, UnknownBucketDetails> {
        let descriptor : Box<dyn FileDescriptor> = match self.prefix.as_str() {
            // Weights
            "loRA_" => Box::new(weights_descriptor::WeightsLoRADescriptor {}),
            "sd15_" =>
                match self.suffix.as_str() {
                    ".safetensors" => Box::new(weights_descriptor::WeightsSD15Descriptor {}),
                    ".ckpt" => Box::new(weights_descriptor::WeightsSD15CkptDescriptor {}),
                    _ => return Err(UnknownBucketDetails::Suffix(self.suffix.clone()))
                },
            "sdxl_" => Box::new(weights_descriptor::WeightsSDXLDescriptor {}),
            "valle_prompt_" => Box::new(weights_descriptor::WeightsVallePromptDescriptor {}),
            "rvc_" => {
                match self.suffix.as_str() {
                    ".safetensors" => Box::new(weights_descriptor::WeightsRVCDescriptor {}),
                    ".index" => Box::new(weights_descriptor::WeightsRVCIndexDescriptor {}),
                    _ => return Err(UnknownBucketDetails::Suffix(self.suffix.clone()))
                }
            },
            "svc_" => Box::new(weights_descriptor::WeightsSVCDescriptor {}),
            "workflow_" => Box::new(weights_descriptor::WeightsWorkflowDescriptor {}),
            // Media
            "image_" => {
                match self.suffix.as_str() {
                    ".png" => Box::new(media_descriptor::MediaImagePngDescriptor {}),
                    _ => return Err(UnknownBucketDetails::Suffix(self.suffix.clone()))
                }
            },
            "video_" => {
                match self.suffix.as_str() {
                    ".mp4" => Box::new(media_descriptor::MediaVideoMp4Descriptor {}),
                    _ => return Err(UnknownBucketDetails::Suffix(self.suffix.clone()))
                }
            },
            "upload_" => {
                match self.suffix.as_str() {
                    ".mp4" => Box::new(media_descriptor::UploadVideoMp4Descriptor {}),
                    _ => return Err(UnknownBucketDetails::Suffix(self.suffix.clone()))
                }
            },
            _ => return Err(UnknownBucketDetails::Prefix(self.prefix.clone()))
        };
        Ok(descriptor)
    }

    /// Panics on a prefix or suffix without a descriptor. Stored metadata is not guaranteed to have
    /// one (e.g. RVC `.pt` weights), so code that handles jobs must use
    /// `try_file_descriptor_from_bucket_details` instead.
    pub fn file_descriptor_from_bucket_details(&self) -> Box<dyn FileDescriptor> {
        self.try_file_descriptor_from_bucket_details()
            .unwrap_or_else(|err| panic!("{}", err))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn details(prefix: &str, suffix: &str) -> RemoteCloudBucketDetails {
        RemoteCloudBucketDetails::new("hash".to_string(), prefix.to_string(), suffix.to_string())
    }

    #[test]
    fn unknown_suffix_is_an_error_not_a_panic() {
        // RVC models are also stored with a `.pt` suffix.
        let result = details("rvc_", ".pt").try_file_descriptor_from_bucket_details();
        assert_eq!(result.err(), Some(UnknownBucketDetails::Suffix(".pt".to_string())));
    }

    #[test]
    fn unknown_prefix_is_an_error_not_a_panic() {
        let result = details("nope_", ".bin").try_file_descriptor_from_bucket_details();
        assert_eq!(result.err(), Some(UnknownBucketDetails::Prefix("nope_".to_string())));
    }

    #[test]
    fn known_details_still_resolve() {
        assert!(details("rvc_", ".safetensors").try_file_descriptor_from_bucket_details().is_ok());
        assert!(details("loRA_", ".safetensors").try_file_descriptor_from_bucket_details().is_ok());
    }

    #[test]
    fn every_suffix_checked_prefix_reports_an_unknown_suffix() {
        for prefix in ["sd15_", "rvc_", "image_", "video_", "upload_"] {
            let result = details(prefix, ".bin").try_file_descriptor_from_bucket_details();
            assert_eq!(result.err(), Some(UnknownBucketDetails::Suffix(".bin".to_string())), "prefix {prefix}");
        }
    }

    #[test]
    fn errors_name_the_unknown_part() {
        assert_eq!(UnknownBucketDetails::Prefix("nope_".to_string()).to_string(), "Unknown prefix: nope_");
        assert_eq!(UnknownBucketDetails::Suffix(".pt".to_string()).to_string(), "Unknown suffix: .pt");
    }

    #[test]
    #[should_panic(expected = "Unknown suffix: .pt")]
    fn panicking_lookup_reports_the_unknown_part() {
        details("rvc_", ".pt").file_descriptor_from_bucket_details();
    }
}

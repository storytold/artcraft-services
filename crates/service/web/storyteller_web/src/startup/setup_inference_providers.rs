use beeble_client::creds::beeble_api_key::BeebleApiKey;
use errors::AnyhowResult;
use fal_client::creds::fal_api_key::FalApiKey;

/// All third-party inference provider credentials and configuration grouped together.
pub struct InferenceProviders {
  pub fal: FalData,
  pub gmicloud: GmiCloudData,
  pub grok_api: GrokApiData,
  pub beeble: BeebleData,
  pub kinovi_web: KinoviWebData,
  pub happy_wan_enabled: bool,
  pub seedance_2p6_flash_enabled: bool,
  pub minimax_h3_kinovi_web_enabled: bool,
  pub openai: OpenAiData,
  pub worldlabs: WorldLabsData,
}

/// Fal integration
#[derive(Clone)]
pub struct FalData {
  pub api_key: FalApiKey,
  pub webhook_url: String,
  #[cfg(test)]
  pub queue_base_url: Option<String>,
}

/// GmiCloud integration
#[derive(Clone)]
pub struct GmiCloudData {
  pub api_key: gmicloud_client::creds::gmicloud_api_key::GmiCloudApiKey,
}

/// Grok (xAI) API integration
#[derive(Clone)]
pub struct GrokApiData {
  pub api_key: grok_api_client::creds::grok_api_key::GrokApiKey,
}

/// Beeble SwitchX integration
#[derive(Clone)]
pub struct BeebleData {
  pub api_key: BeebleApiKey,
  pub webhook_url: String,
}

/// Seedance 2 Pro integration
#[derive(Clone)]
pub struct KinoviWebData {
  pub cookies_volcengine: String,

  pub cookies_byteplus: String,

  pub cookies_byteplus_ultra: String,
}

/// OpenAI integration
#[derive(Clone)]
pub struct OpenAiData {
  pub api_key: String,
}

/// World Labs integration
#[derive(Clone)]
pub struct WorldLabsData {
  pub api_key: String,
}

pub fn setup_inference_providers() -> AnyhowResult<InferenceProviders> {
  Ok(InferenceProviders {
    fal: FalData {
      api_key: FalApiKey::new(easyenv::get_env_string_required("FAL_API_KEY")?),
      webhook_url: easyenv::get_env_string_required("FAL_WEBHOOK_URL")?,
      #[cfg(test)]
      queue_base_url: None,
    },
    gmicloud: GmiCloudData {
      api_key: gmicloud_client::creds::gmicloud_api_key::GmiCloudApiKey::new(
        easyenv::get_env_string_required("GMICLOUD_API_KEY")?,
      ),
    },
    grok_api: GrokApiData {
      api_key: grok_api_client::creds::grok_api_key::GrokApiKey::new(
        easyenv::get_env_string_required("GROK_API_KEY")?,
      ),
    },
    beeble: BeebleData {
      api_key: BeebleApiKey::new(easyenv::get_env_string_required("BEEBLE_API_KEY")?),
      webhook_url: easyenv::get_env_string_required("BEEBLE_WEBHOOK_URL")?,
    },
    kinovi_web: KinoviWebData {
      cookies_volcengine: easyenv::get_env_string_required("SEEDANCE2PRO_COOKIES")?,
      cookies_byteplus: easyenv::get_env_string_required("SEEDANCE2PRO_WHITELIST_COOKIES")?,
      cookies_byteplus_ultra: easyenv::get_env_string_required("SEEDANCE2PRO_BYTEPLUS_ULTRA_COOKIES")?,
    },
    happy_wan_enabled: easyenv::get_env_bool_or_default("HAPPYWAN_ENABLED", false),
    seedance_2p6_flash_enabled: easyenv::get_env_bool_or_default("SEEDANCE_2P6_FLASH_ENABLED", false),
    minimax_h3_kinovi_web_enabled: easyenv::get_env_bool_or_default("MINIMAX_H3_KINOVI_WEB_ENABLED", false),
    openai: OpenAiData {
      api_key: easyenv::get_env_string_required("OPENAI_API_KEY")?,
    },
    worldlabs: WorldLabsData {
      api_key: easyenv::get_env_string_required("WORLDLABS_API_KEY")?,
    },
  })
}

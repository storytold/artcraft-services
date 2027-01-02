use actix_cors::Cors;

use crate::util::netlify_branch_domain_matches::netlify_branch_domain_matches;
use domains::storyteller::STORYTELLER;
use domains::storyteller::STORYTELLER_API;
use domains::storyteller::STORYTELLER_ENGINE;
use domains::storyteller::STORYTELLER_STAGING;
use domains::storyteller::STORYTELLER_STUDIO;

pub fn add_storyteller(cors: Cors, is_production: bool) -> Cors {
  if is_production {
    cors
        // Storyteller Engine (Production)
        .allowed_origin(STORYTELLER_ENGINE.https_link_without_path())
        // Storyteller Studio (Production)
        // DO NOT REMOVE: shipped ArtCraft desktop builds send this origin.
        // See deployed_desktop_client_origin_tests.rs.
        .allowed_origin(STORYTELLER_STUDIO.https_link_without_path())
        // Storyteller.ai (Production)
        .allowed_origin(STORYTELLER_API.https_link_without_path())
        .allowed_origin(STORYTELLER.https_link_without_path())
        // Storyteller.ai (Staging)
        .allowed_origin(STORYTELLER_STAGING.https_link_without_path())
        // Allow Netlify domains within "storyteller-ai" project.
        .allowed_origin_fn(|origin, _req_head| {
          netlify_branch_domain_matches(origin, "storyteller-ai.netlify.app")
        })

        // NB(bt,2024-04-07): We shouldn't allow HTTP from non-dev hosts
        //.allowed_origin("http://api.storyteller.ai")
        //.allowed_origin("http://staging.storyteller.ai")
        //.allowed_origin("http://storyteller.ai")
        // Storyteller.ai (Netlify Staging / Production)
        //.allowed_origin("https://feature-marketing--storyteller-ai.netlify.app")
        //.allowed_origin("https://feature-mvp--storyteller-ai.netlify.app")
  } else {
    cors
        // Storyteller.ai (Development)
        .allowed_origin("http://dev.storyteller.ai")
        .allowed_origin("http://dev.storyteller.ai:5173") // NB: Wil's port
        .allowed_origin("http://dev.storyteller.ai:7000") // Yarn default port
        .allowed_origin("http://dev.storyteller.ai:7001") // NB: Mac frontend
        .allowed_origin("http://dev.storyteller.ai:7002") // NB: Mac frontend
        .allowed_origin("https://dev.storyteller.ai")
        .allowed_origin("https://dev.storyteller.ai:5173") // NB: Wil's port
        .allowed_origin("https://dev.storyteller.ai:7000") // Yarn default port
        .allowed_origin("https://dev.storyteller.ai:7001") // NB: Mac frontend
        .allowed_origin("https://dev.storyteller.ai:7002") // NB: Mac frontend
  }
}

pub fn add_storyteller_dev_proxy(cors: Cors, is_production: bool) -> Cors {
  // NB: The development proxy is served over plain HTTP on developer machines. Production accepts
  // credentialed requests, so it only trusts the HTTPS origins: script injected into an HTTP
  // response must not be able to read a signed-in user's data.
  let cors = cors
      // Development Proxy (HTTPS)
      .allowed_origin("https://devproxy.storyteller.ai")
      .allowed_origin("https://devproxy.storyteller.ai:5173")
      .allowed_origin("https://devproxy.storyteller.ai:7000")
      .allowed_origin("https://devproxy.storyteller.ai:7001")
      .allowed_origin("https://devproxy.storyteller.ai:7002");

  if is_production {
    return cors;
  }

  cors
      // Development Proxy (plain HTTP, development only)
      .allowed_origin("http://devproxy.storyteller.ai")
      .allowed_origin("http://devproxy.storyteller.ai:5173")
      .allowed_origin("http://devproxy.storyteller.ai:7000")
      .allowed_origin("http://devproxy.storyteller.ai:7001")
      .allowed_origin("http://devproxy.storyteller.ai:7002")
}

#[cfg(test)]
mod tests {
  use server_environment::ServerEnvironment;

  use crate::cors::build_cors_config;
  use crate::testing::assert_origin_invalid;
  use crate::testing::assert_origin_ok;

  mod netlify {
    use super::*;

    #[actix_rt::test]
    async fn main_deploy() {
      let production_cors = build_cors_config(ServerEnvironment::Production);
      assert_origin_ok(&production_cors, "https://storyteller-ai.netlify.app").await;
    }

    #[actix_rt::test]
    async fn branch_deploy() {
      let production_cors = build_cors_config(ServerEnvironment::Production);
      assert_origin_ok(&production_cors, "https://feature-mvp--storyteller-ai.netlify.app").await;
    }

    #[actix_rt::test]
    async fn deploy_preview() {
      let production_cors = build_cors_config(ServerEnvironment::Production);
      assert_origin_ok(&production_cors, "https://deploy-preview-86--storyteller-ai.netlify.app").await;
    }

    #[actix_rt::test]
    async fn invalid_netlify_preview_deploy() {
      let production_cors = build_cors_config(ServerEnvironment::Production);
      assert_origin_invalid(&production_cors, "https://foo.netlify.app").await;
      assert_origin_invalid(&production_cors, "https://deploy-preview-86--foo.netlify.app").await;
    }
  }
}

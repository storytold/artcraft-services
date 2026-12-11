# ArtCraft Services

This repository contains ArtCraft's backend, HTTP API, background workers, and web
frontends. It is a Rust and TypeScript monorepo with shared API definitions,
provider clients, database queries, and development tooling.

The Tauri desktop application is maintained in
[storytold/artcraft](https://github.com/storytold/artcraft), along with the product
overview, feature demos, and desktop downloads.

## Backend architecture

[`storyteller-web`](./crates/service/web/storyteller_web) is the main HTTP service,
built with Rust, Actix Web, and Tokio. It handles authentication, accounts,
media uploads and libraries, generation requests, job status, credits, and Stripe
billing. The service retains the `storyteller-web` name, and its hosted API uses
`https://api.storyteller.ai`.

Generation spans the HTTP service, provider integrations, and asynchronous workers:

```mermaid
flowchart LR
  Clients[Web, desktop, and API clients] --> API[storyteller-web]
  API --> Router[artcraft_router]
  Router --> Providers[Generation providers]
  Providers -->|Webhooks| API
  Workers[Background workers] -->|Poll jobs| Providers
  API --> DB[(MySQL)]
  Workers --> DB
  API --> Storage[(Object storage)]
  Workers --> Storage
```

A typical generation request follows this path:

1. The API authenticates the caller, validates the request and input media, and
   checks the user's access and credits.
2. The generation pipeline calculates the cost, bills the wallet, and uses
   [`artcraft_router`](./crates/api_clients/artcraft/artcraft_router) to build and
   submit a provider-specific request. The API records inference jobs in MySQL
   and returns job tokens to the client.
3. Completion is handled through provider webhooks or polling workers, depending
   on the integration. Results are downloaded into object storage, registered as
   media files, and associated with the completed jobs. Separate workers handle
   follow-up processing such as video thumbnails.
4. Clients poll job-status endpoints and load the resulting media through CDN URLs.

Storage responsibilities are split across these components:

| Component                  | Role                                                         |
|----------------------------|--------------------------------------------------------------|
| MySQL + SQLx               | Accounts, media metadata, inference jobs, wallets, and bills |
| Redis                      | Caching, rate limiting, and job progress                     |
| Elasticsearch              | Search indexes and queries                                   |
| S3-compatible storage / R2 | Uploaded media, generated assets, and derived files          |

HTTP routes and handlers live in
[`storyteller_web/src/http_server`](./crates/service/web/storyteller_web/src/http_server).
MySQL queries belong in the shared
[`mysql_queries`](./crates/schema/database/mysql_queries) crate so that handlers,
workers, and CLI tools use the same data access layer. Reusable billing components
live under [`crates/service/plugins`](./crates/service/plugins), and background
services live under [`crates/service/job`](./crates/service/job).

## HTTP API

The API exposes two generation interfaces:

- **Application endpoints:** `/v1/omni_gen/generate/*` uses user sessions for image,
  video, audio, mesh, and splat generation. `/v1/omni_gen/models/*` and
  `/v1/omni_gen/cost/*` expose model discovery and cost estimation without requiring
  a user session. Application job status is available under `/v1/jobs`.
- **Programmatic endpoints:** `/v1/omni_api` uses an API key in the `Authorization`
  header. It provides image and video generation, image/video/audio uploads, and
  job-status polling. Use `Authorization: Bearer <api-key>`; API access must be
  enabled for the account.

For example, a programmatic video request goes to
`POST /v1/omni_api/generate/video`. The response contains an
`inference_job_token`, which the caller polls with
`GET /v1/omni_api/job_status/job/{token}`. The
[Omni API guide](./_docs/omni_api/artcraft_omni_api.md) covers authentication,
request and response bodies, URL inputs, and runnable examples.

Start with these sources when adding or tracing an endpoint:

- [Route registration](./crates/service/web/storyteller_web/src/http_server/routes/application_routes)
  maps URLs and HTTP methods to handlers for generation, media, users, billing,
  API keys, and other service areas.
- [API definitions](./crates/api_clients/artcraft/artcraft_api_defs) contain shared
  Rust request, response, and error types.
- [Rust API client](./crates/api_clients/artcraft/artcraft_client) and
  [TypeScript API library](./frontend/libs/api) provide client implementations.
- [Provider clients](./crates/api_clients) implement upstream HTTP integrations;
  [the generation router](./crates/api_clients/artcraft/artcraft_router) adapts
  generation requests and cost estimates across providers.

## Frontend

[`frontend`](./frontend) contains the Nx workspace for React and TypeScript apps
and shared libraries. The main web frontends use Vite, with Zustand
and signals for state, Three.js for 3D scenes, and shared UI and generation tools.

| Path                             | Purpose                                       |
|----------------------------------|-----------------------------------------------|
| `frontend/apps/artcraft-webapp`  | Browser application at `app.getartcraft.com`  |
| `frontend/apps/artcraft-website-next` | Product website at `getartcraft.com` (Next.js) |
| `frontend/libs/api`              | HTTP clients, API host selection, and models  |
| `frontend/libs/omni-gen`         | Shared generation logic                       |
| `frontend/libs/components`       | Reusable UI, editors, and generation controls |
| `frontend/libs/tauri-api`        | Frontend bindings for native desktop commands |

The web apps call the backend through the shared API library, which handles JSON
and multipart requests and session credentials. Libraries such as `tauri-api` and
`tauri-utils` remain because shared web components still import their types,
helpers, and browser-compatible behavior. The native desktop app and libraries
used only by that app live in the separate desktop repository.

## Repository layout

```text
artcraft-services/
├── crates/
│   ├── service/web/       # HTTP services, including storyteller_web
│   ├── service/job/       # Provider workers, media processing, analytics
│   ├── service/plugins/   # Shared billing and service components
│   ├── api_clients/       # ArtCraft API types, clients, router, provider clients
│   ├── schema/            # Database access, public tokens/enums, bucket paths
│   ├── lib/               # Shared Rust utilities
│   └── cli/               # Development and operations tools
├── frontend/
│   ├── apps/              # Web frontends
│   └── libs/              # Shared TypeScript libraries
├── _database/             # SQL migrations, materialized schemas, search schemas
├── _docs/                 # Setup guides and technical documentation
├── _tools/postman/        # HTTP request collections
├── build/                 # Service Dockerfiles
├── script/                # Development, build, and database tooling
└── Cargo.toml             # Rust workspace
```

## Local development

Use Rust/Cargo for backend work and Node.js/npm for the main frontend workspace.
See the [development setup guide](./_docs/dev_setup.md) for toolchain setup and
[frontend README](./frontend/README.md) for dependency installation and Nx usage.

### Backend

The server needs a migrated MySQL database, Redis, Elasticsearch configuration,
object storage, and credentials for the integrations being exercised. The
[server setup guide](./_docs/dev_setup_server.md) covers local MySQL and Redis;
the remaining configuration is defined in the
[server config directory](./crates/service/web/storyteller_web/config) and
[startup code](./crates/service/web/storyteller_web/src/startup).

In development, the server loads `storyteller-web.common.env`,
`storyteller-web.development.env`, and `storyteller-web.development-secrets.env`
from its configuration search paths: the repository root, `./config`, and the
server's config directory. Its bootstrap skips the root `.env` file.

With the toolchain and service configuration in place, run from the repository root:

```bash
SQLX_OFFLINE=true cargo check -p storyteller-web
SQLX_OFFLINE=true cargo run -p storyteller-web
```

The default bind address is `0.0.0.0:12345`, configurable through `BIND_ADDRESS`.
`GET /_status` exposes the service health check. Provider polling and thumbnail
processing require their corresponding worker processes and configuration.

`SQLX_OFFLINE=true` uses the checked-in `.sqlx` query metadata during compilation;
the running server still needs its databases. When changing SQLx queries, use
[`script/rust/sqlx_codegen_database.sh`](./script/rust/sqlx_codegen_database.sh)
to regenerate metadata against migrated development databases.

### Web frontend

To run the browser app against a local backend:

```bash
cd frontend
npm install
VITE_USE_LOCAL_API=true npx nx dev artcraft-webapp
```

The browser app runs at `http://localhost:4201`. `VITE_USE_LOCAL_API=true` selects
`http://localhost:12345`; without that override, its Vite development proxy targets
the hosted API. API host selection lives in
[`StorytellerApiHostStore`](./frontend/libs/api/src/lib/config/StorytellerApiHostStore.ts).

From `frontend`, build the web app with `npx nx build artcraft-webapp`. The
product website is a standalone Next.js app (not part of the Nx workspace); run it
from the repository root with `./script/website/unix_frontend_website_dev.sh`.

The website runs at `http://localhost:3000`. Repository-root launchers are in
[`script/website`](./script/website). For desktop development, use the
[ArtCraft desktop repository](https://github.com/storytold/artcraft).

### Cloudflare deployment

All three frontends and the API docs site deploy to Cloudflare Workers from this repository. Each
Worker's build command is its app-specific `npm run build:<app>` and its deploy
command is `npm run deploy:<app>`; those scripts select the app in
[`cloudflare_app.sh`](./script/website/cloudflare_app.sh), so no build variable
is needed to tell the projects apart:

| Worker                 | Build / deploy commands                  | Hostname                         | Wrangler config                                     | Build secrets                                                  |
|------------------------|------------------------------------------|----------------------------------|-----------------------------------------------------|----------------------------------------------------------------|
| `artcraft-services`    | `build:website` / `deploy:website`       | `getartcraft.com`                | `wrangler.jsonc`                                    | `LAUNCHER_CATALOG_SIGNING_KEY`; optional `LINUX_SIGNING_KEY`   |
| `artcraft-webapp`      | `build:webapp` / `deploy:webapp`         | `app.getartcraft.com`            | `frontend/apps/artcraft-webapp/wrangler.jsonc`      | none                                                           |
| `artcraft-dashboard`   | `build:dashboard` / `deploy:dashboard`   | `dashboard.artcraft.team`        | `frontend/apps/artcraft-dashboard/wrangler.jsonc`   | none                                                           |
| `storyteller-docs`     | `build:docs` / `deploy:docs`             | `storyteller-docs.artcraft.team` | `frontend/api_docs/wrangler.jsonc`                  | none                                                           |

The bare `npm run build` / `npm run deploy` pair falls back to the website and
needs an `ARTCRAFT_APP` build variable, and the default `npx wrangler deploy`
deploy command resolves the root config no matter which app was built. Do not use
either for the other two Workers: the website's build runs the launcher-catalog
signing step, and its `assets.directory`
(`frontend/apps/artcraft-website-next/out`) does not exist in those builds.

Only the website builds the website, so it is the only Worker that needs signing
keys. The webapp's `VITE_*` variables (for example `VITE_GOOGLE_CLIENT_ID`) are
build variables, not runtime secrets. The admin dashboard is a standalone pnpm
app and sets `NODE_VERSION=22`; see
[its README](./frontend/apps/artcraft-dashboard/README.md).

The API docs Worker is the exception to the build/deploy pairing: its Swagger UI
page and OpenAPI document are committed under
[`frontend/api_docs/public`](./frontend/api_docs), because the document comes from
a Rust binary (`cargo run --bin docs-cli`) that Workers Builds cannot run. Its
build command only validates those files; regenerate them with
`bash script/build_api_docs.sh` when the HTTP API changes. See
[the API docs README](./frontend/api_docs/README.md).

## HappyWan and Nano Banana

Apply the [generation charge recovery migration](./_database/sql/migrations/2026-12-09-170000-0000_create_generation_charge_recovery)
before starting the updated API or worker. The worker recovers charges if a
provider submission still lacks a registered job after five minutes.

HappyWan (Wan 4.0) uses the existing Kinovi BytePlus Ultra web session and
order worker for text, keyframe, and Omni Reference generation. Reference
mode accepts up to 50 images, 10 videos, and 10 audio clips. The videos can
total up to 45 seconds. Pricing adds the total reference
video duration to the output duration at the existing 15% markup. Enable
it with `HAPPYWAN_ENABLED=true`. The website requests video catalog v4 for
Omni Reference support. When disabling the model, let the worker finish
pending orders.

The Omni model ID is `happy_wan_1p0`, with `happy_wan1p0` accepted as an alias. Discover capabilities with
`GET /v1/omni_gen/models/video?catalog_version=4`. The generation endpoints
accept images, videos and audio in the corresponding `reference_*_media_tokens`
fields. API-key callers can also use `reference_image_urls`,
`reference_video_urls` and `reference_audio_urls` on
`POST /v1/omni_api/generate/video`.

Omni Gen and Omni API accept `happy_wan_operation: "edit"` or `"extend"`
with a prompt and a source video in the reference video field. Edit can also
take reference images and audio. Standard takes one source video and uses it
to determine framing and reserve output seconds. The 15% markup applies to
the source plus reserved output seconds. Standard accepts
`output_format: "mov"` to request QuickTime.

HappyWan Prime is available as `happy_wan_prime` through fal's existing queue.
Prime returns MP4 and accepts a last frame on its own. For Prime Edit and
Extend, the first video is the source and up to nine more can be supplied as
references. The videos can total up to 45 seconds. The input rate applies to
all of those videos. The output rate applies to the source length for Edit
and to `duration_seconds` (default 5) for Extend, which returns the new segment.

Use `reference_image_media_tokens` or `reference_image_urls` for sketches,
storyboard grids, and stills rendered from 3D scenes. For a timed edit,
describe the range in the prompt, for example “From 00:02 to 00:04, change
the jacket to blue.” The HappyWan routes submit one video per request.

Nano Banana 2.1 and 3 use the existing fal queue and webhook configuration.
They are listed in the v3 catalog. Quotes use fal's token rates with the same
15% and 5% markups, respectively. A text-only 1K/2K/4K request is estimated
at 5/7/16 credits for 2.1 and 5/7/15 credits for 3.

## MAGI-2

MAGI-2 uses the existing Kinovi BytePlus Ultra web session and order worker.
Create Video lists the model in video catalog v4 with text-to-video, Start/End,
and Omni Reference. The quote uses Kinovi's published $0.08 per second of
output with ArtCraft's 15% markup, rounded up to whole credits.

## Automated Craft Release Version Updates

The `.github/workflows/update-craft-release-versions.yml` workflow automatically updates the release versions of the Craft Launcher and Crafting Apps.

**When adding a new Craft app repository, you must:**

1. Add the repository name to the `apps` array in `.github/workflows/update-craft-release-versions.yml` (`const apps`).
2. Add the app to `CRAFT_APP_RELEASES` in `frontend/apps/artcraft-website-next/src/lib/crafting-app-releases.ts` and update the corresponding app definitions as required.
3. Ensure the repository publishes stable releases using the `vX.Y.Z` tag format and provides the required release assets.

**Important:** The repository must be added to both the workflow's apps array and the release catalog. Adding it to the workflow alone is not enough.

## Further reading

- [Technical documentation](./_docs)
- [Code conventions](./_docs/code_conventions.md)
- [Database schemas and migrations](./_database)
- [Postman collections](./_tools/postman)
- [Build and development scripts](./script)
- [License](./LICENSE.md)

# Hosted launcher catalog

The canonical base catalog, content-addressed app icons, licenses, attribution and
versioned screenshots live in [storytold/craft-launcher-assets](https://github.com/storytold/craft-launcher-assets).
This repository does not commit duplicate copies. The Cloudflare production build fetches
one committed main revision, records its SHA in the generated catalog, and copies the
published screenshot tags into their existing versioned URLs. The build reads Git blobs
only, not code from the assets repository. A missing or inconsistent asset fails the new
deployment; the previous successful static deployment remains available.

Keep all published hashed icons and screenshot tags immutable. A main push or a new
screenshot version tag sends a `launcher-assets-changed` dispatch using the assets repo's
`ARTCRAFT_SERVICES_DISPATCH_TOKEN`. The services release reconciliation workflow handles
that event through the existing Cloudflare deploy hook. Its hourly reconciliation remains
a fallback. For local development, run `npm run sync:launcher-assets` from this app directory
to populate ignored `public/` asset files; no signing key is needed.

## Cloudflare build generation and signing

The existing `npm run build:cloudflare` static-export pipeline enriches
the fetched unsigned base catalog from `.launcher-asset-cache/launcher-catalog.base.toml`
into `out/launcher-catalog.toml` via `scripts/generate-launcher-catalog.mjs` before signing.
The cache file is not part of the exported site, so running the generator twice
cannot reread and duplicate release tables. Similar to the static
Linux repositories (`scripts/generate-static-repos.mjs`), it reads the latest
stable, prerelease, and nightly versions from `src/lib/crafting-app-releases.ts`
(kept fresh hourly by `.github/workflows/update-craft-release-versions.yml` and
on release-change dispatch; configure `CLOUDFLARE_DEPLOY_HOOK` to rebuild even
when the recorded version strings have not changed),
fetches each release's `SHA256SUMS.txt` from GitHub, and writes:

- top-level `generated_at` (RFC 3339 UTC timestamp),
- top-level `[launcher]` with `[launcher.releases.<channel>]` and
  `[[launcher.releases.<channel>.assets]]` for `artcraft-launcher`, and
- per-app `[apps.releases.<channel>]` and `[[apps.releases.<channel>.assets]]`
  (`stable`, `prerelease`, `nightly`) inside each `[[apps]]` entry.

For canonical Developer Builds, the release reconciliation also records the highest immutable
published nightly tag with a descriptor and a supported portable archive, independently of
Linux package-only releases. The catalog matches the exact published asset metadata to
`SHA256SUMS.txt` and emits `published_at`, `size_bytes`, and `reconciled_at` (the time the updater
finished enumerating the repository's releases, not the site rebuild time). This timestamp
is refreshed by successful hourly and release-change reconciliation, even when the nightly tag
does not change. Unrelated site rebuilds preserve the recorded timestamp. Contradictory or
missing evidence leaves that optional nightly record unverified so the launcher can fall back
to GitHub.
No stable or legacy Linux repository selection is changed.

### Asset sizes for stable and prerelease releases

`SHA256SUMS.txt` has names and hashes but no sizes, so the launcher could not show an install
size for an app that is not installed. The release reconciliation workflow records the asset
sizes of each release it selects in `src/lib/craft-release-asset-sizes.json`, keyed
`owner/repo@tag`, with a byte count and SHA-256 digest for each asset name. `scripts/release-asset-sizes.mjs`
holds both halves: `collectAssetSizes` for the workflow and `applyRecordedSizes` for the generator.

The launcher may enforce the size during a download. The generator adds `size_bytes` only
when the recorded name and digest match the current checksum list. Replacing a file under
the same tag and name invalidates its earlier size.

- An asset with no record has no `size_bytes`. The generator never writes 0.
- A recorded name that is not in `SHA256SUMS.txt` is ignored. It does not add an asset.
- A missing, malformed or stale size file never fails the build.

Developer Builds do not use this file. They keep the stricter published asset match above.

`scripts/sign-launcher-catalog.mjs` then signs the final
`out/launcher-catalog.toml` bytes. It writes `out/launcher-catalog.toml.sig` as a
base64-encoded, 64-byte Ed25519 detached signature followed by a newline. This
format must be matched by the launcher verifier; it is not a minisign envelope.
Missing, invalid, or non-Ed25519 keys fail the build. Local `npm run dev` and
`npm run build` do not require a secret.

Generate the key once on a trusted machine (do not commit the private key):

```sh
openssl genpkey -algorithm ED25519 -out launcher-catalog-private.pem
openssl pkey -in launcher-catalog-private.pem -pubout -out launcher-catalog-public.pem
openssl base64 -A -in launcher-catalog-private.pem
```

Set **`LAUNCHER_CATALOG_SIGNING_KEY`** to the last command's output as an encrypted
**build environment** secret in Cloudflare. It is the base64-encoded PKCS#8 PEM
private key, not a raw seed or a public key. Configure it in each deployment
context that runs this build; untrusted fork previews should not receive it.
Do not prefix it with `NEXT_PUBLIC_` or place it in runtime Wrangler bindings.
Keep the public key for pinning in the launcher. No production key is generated
or committed by this PR.

Cloudflare Pages should use this app as the root directory,
`npm run build:cloudflare` as the build command and `out` as the asset output.
The repository's existing Wrangler Worker deployment uses the same `out` assets
and build pipeline. `public/_headers` supplies CORS, catalog/signature revalidation,
and immutable caching for hashed icons in both Cloudflare static asset modes.
Next dev/server mode mirrors those headers; static exports omit Next headers.
This change does not migrate the existing site's dynamic Worker routes to Pages.
See [Cloudflare header rules](https://developers.cloudflare.com/pages/configuration/headers/)
and [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/).

The launcher must decode the signature, verify the exact catalog bytes against
its compiled-in public key, and enforce its approved repository/signing policy
before using hosted data. Serving the public key beside the file would not
establish trust. Remote fetch, signature verification, cache/fallback and UI
consumption remain launcher-side work; this PR hosts the compatible data only.

Run signing checks with `npm run test:launcher-catalog`. They use ephemeral keys,
verify exact bytes, and reject tampering, the wrong key, and invalid configuration.

## Linux repository off switch

ArtCraft Launcher and the Craft apps (craft-libs `craft-update`) silently move Linux installs onto
the getartcraft.com package repositories. Both read an optional `[linux_repositories]` table from
this signed catalog as an emergency off switch. With no table, every move is allowed.

The only source is `scripts/launcher-linux-repositories.json`. Its checked-in value is `{}`, which
emits no table. To stop every move, change it to:

```json
{ "move": false }
```

To stop one format only, set just that key, for example `{ "flatpak": false }`. The allowed keys are
`move`, `deb`, `rpm`, `arch` and `flatpak`, and each value must be `true` or `false`. The generator
writes exactly the keys you set. Any other key or value, malformed JSON, or a base catalog that sets
`[linux_repositories]` itself fails the build, and the previous deployment stays live. To turn the
moves back on, restore `{}`.

Merging the change to `main` runs `.github/workflows/deploy.yml`, which calls the Cloudflare deploy
hook to rebuild and re-sign the catalog. You can also run that workflow by hand on `main`. The catalog
is served with `max-age=0, must-revalidate`, so it takes effect as soon as the deployment finishes.
The launcher reads it at its next start, and apps at their next update check. Clients that are
already running keep the copy they read until then.

The generator reads no environment variables, so there is no faster override. An environment
override would also skip review, and the deploy is a merge to `main` either way.

## Announcements

`public/launcher-announcements.toml` holds the launcher's announcements and alerts. The same
build step signs it with the same key, writing `out/launcher-announcements.toml.sig`, and
`public/_headers` serves both like the catalog. The launcher shows notices only from this signed
file. Its format and limits are in craft-launcher's `docs/announcements.md`. A file with no rows
is valid and shows nothing. Give anything time-limited an `expires`: the signature proves who
wrote the file, not when.

To withdraw notices, remove their rows and deploy. Do not delete the file: launchers that already
fetched it keep their last verified copy while the file is missing or its signature fails.

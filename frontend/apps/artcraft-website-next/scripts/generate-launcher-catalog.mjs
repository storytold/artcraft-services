import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { applyRecordedSizes, readRecordedAssetSizes } from "./release-asset-sizes.mjs";
import { hasPortablePayload, validReconciliationTime } from "./select-developer-nightly.mjs";

// Matches craft-launcher's MAX_CATALOG_BYTES (1 MiB) so deployed catalogs never exceed the
// launcher's verification limit.
export const MAX_CATALOG_BYTES = 1 << 20;

const GITHUB_BASE = "https://github.com";
const SHA256SUMS_NAME = "SHA256SUMS.txt";
const MAX_FETCH_ATTEMPTS = 3;
const FETCH_TIMEOUT_MS = 10_000;
const FETCH_CONCURRENCY = 6;

const INVALID_FILENAME_CHARS = /[\x00-\x1f\x7f/\\:<>"|?*]/;
const HEX64 = /^[0-9a-f]{64}$/i;

/**
 * Validates a release asset filename using the same rules as ArtCraft Launcher.
 */
export function isValidFileName(name) {
  return (
    typeof name === "string" &&
    name.length > 0 &&
    name.length <= 200 &&
    !name.startsWith(".") &&
    !INVALID_FILENAME_CHARS.test(name)
  );
}

/**
 * Validates a Git tag before interpolating it into a GitHub release URL.
 */
export function isValidTag(tag) {
  return (
    typeof tag === "string" &&
    tag.length > 0 &&
    tag.length <= 64 &&
    !/[\s/\\?#\x00-\x1f\x7f]/.test(tag)
  );
}

/**
 * Parses a `SHA256SUMS.txt` file into sorted `{ name, sha256 }` entries.
 * Invalid lines, malformed hashes, and unsafe filenames are skipped.
 */
export function parseSha256Sums(text) {
  const byName = new Map();
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
    if (!match) continue;
    const sha256 = match[1].toLowerCase();
    const name = match[2].trim();
    if (!HEX64.test(sha256) || !isValidFileName(name)) continue;
    byName.set(name, sha256);
  }
  return [...byName.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, sha256]) => ({ name, sha256 }));
}

/**
 * Escapes a string as a TOML basic string literal.
 */
export function formatTomlString(value) {
  let out = '"';
  for (const ch of String(value)) {
    const code = ch.codePointAt(0);
    if (ch === "\\") out += "\\\\";
    else if (ch === '"') out += '\\"';
    else if (ch === "\b") out += "\\b";
    else if (ch === "\t") out += "\\t";
    else if (ch === "\n") out += "\\n";
    else if (ch === "\f") out += "\\f";
    else if (ch === "\r") out += "\\r";
    else if (code < 0x20 || code === 0x7f) {
      out += `\\u${code.toString(16).padStart(4, "0")}`;
    } else {
      out += ch;
    }
  }
  return `${out}"`;
}

/**
 * Fetches `SHA256SUMS.txt` for a GitHub release tag with retries and returns the checksummed
 * assets it lists plus a record for `SHA256SUMS.txt` itself.
 * Returns null if `SHA256SUMS.txt` is not published (HTTP 404).
 */
export async function fetchReleaseAssets(repo, tag, fetchImpl = fetch) {
  if (!isValidTag(tag)) {
    throw new Error(`Invalid release tag "${tag}" for ${repo}`);
  }
  const sumsUrl = `${GITHUB_BASE}/${repo}/releases/download/${encodeURIComponent(tag)}/${SHA256SUMS_NAME}`;
  let lastError = new Error(`Unable to fetch ${sumsUrl}`);

  for (let attempt = 1; attempt <= MAX_FETCH_ATTEMPTS; attempt += 1) {
    try {
      const res = await fetchImpl(sumsUrl, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.status === 404) {
        return null;
      }
      if (res.ok) {
        const bytes = Buffer.from(await res.arrayBuffer());
        const entries = parseSha256Sums(bytes.toString("utf8"));
        const assets = entries.map(({ name, sha256 }) => ({
          name,
          download_url: `${GITHUB_BASE}/${repo}/releases/download/${tag}/${name}`,
          sha256,
        }));
        // The checksum document is itself a release asset, as in GitHub's own asset list.
        assets.push({
          name: SHA256SUMS_NAME,
          download_url: `${GITHUB_BASE}/${repo}/releases/download/${tag}/${SHA256SUMS_NAME}`,
          sha256: createHash("sha256").update(bytes).digest("hex"),
          size_bytes: bytes.length,
        });
        return assets;
      }
      lastError = new Error(`HTTP ${res.status} fetching ${sumsUrl}`);
    } catch (error) {
      lastError = error instanceof Error ? error : lastError;
    }
    if (attempt < MAX_FETCH_ATTEMPTS) {
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
  throw lastError;
}

/** Match checksums against the selected published release's independent asset metadata. */
export function matchPublishedAssets(assets, publishedAssets) {
  const published = new Map(publishedAssets.map(asset => [asset.name, asset]));
  if (published.size !== publishedAssets.length) throw new Error("Duplicate published assets");
  return assets.map(asset => {
    const actual = published.get(asset.name);
    if (!actual || !Number.isSafeInteger(actual.size) || actual.size <= 0 ||
        (asset.size_bytes !== undefined && asset.size_bytes !== actual.size) ||
        (actual.sha256 && actual.sha256 !== asset.sha256)) {
      throw new Error(`Published asset metadata disagrees with SHA256SUMS: ${asset.name}`);
    }
    return { ...asset, size_bytes: actual.size };
  });
}

/**
 * Formats a single release channel (`stable`, `prerelease`, or `nightly`) under `tablePrefix`.
 */
export function formatReleaseSection(tablePrefix, release) {
  const lines = [
    `[${tablePrefix}]`,
    `tag = ${formatTomlString(release.tag)}`,
    `version = ${formatTomlString(release.version)}`,
    `html_url = ${formatTomlString(release.html_url)}`,
    `prerelease = ${release.prerelease ? "true" : "false"}`,
  ];
  if (release.published_at) {
    lines.push(`published_at = ${formatTomlString(release.published_at)}`);
  }
  if (release.reconciled_at) {
    lines.push(`reconciled_at = ${formatTomlString(release.reconciled_at)}`);
  }
  for (const asset of release.assets ?? []) {
    lines.push(`[[${tablePrefix}.assets]]`);
    lines.push(`name = ${formatTomlString(asset.name)}`);
    lines.push(`download_url = ${formatTomlString(asset.download_url)}`);
    if (Number.isSafeInteger(asset.size_bytes) && asset.size_bytes > 0) {
      lines.push(`size_bytes = ${asset.size_bytes}`);
    }
    if (asset.sha256) {
      lines.push(`sha256 = ${formatTomlString(asset.sha256)}`);
    }
  }
  return lines.join("\n");
}

function formatChannelsBlock(prefix, channels) {
  if (!channels) return "";
  const sections = [];
  for (const channel of ["stable", "prerelease", "nightly"]) {
    if (channels[channel]) {
      sections.push(formatReleaseSection(`${prefix}.${channel}`, channels[channel]));
    }
  }
  return sections.join("\n");
}

// Emergency off switch for the launcher's and apps' silent moves onto the getartcraft.com
// Linux package repositories (craft-libs `craft_update::repo::Switch`). `move` stops every move.
export const LINUX_REPOSITORY_SWITCHES = ["move", "deb", "rpm", "arch", "flatpak"];
export const LINUX_REPOSITORIES_PATH = fileURLToPath(new URL("./launcher-linux-repositories.json", import.meta.url));

/** Reads the checked-in switch file. Malformed JSON fails the build. */
export function readLinuxRepositories(path = LINUX_REPOSITORIES_PATH) {
  return JSON.parse(readFileSync(path, "utf8"));
}

/**
 * Formats the `[linux_repositories]` table with only the keys that are set, or "" for `{}`.
 * Anything but those keys with boolean values throws: a typo must never ship a catalog that
 * clients read as "everything allowed".
 */
export function formatLinuxRepositories(config) {
  if (config === null || typeof config !== "object" || Array.isArray(config)) {
    throw new Error("launcher-linux-repositories.json must be a JSON object");
  }
  const lines = [];
  for (const [key, value] of Object.entries(config)) {
    if (!LINUX_REPOSITORY_SWITCHES.includes(key)) {
      throw new Error(`launcher-linux-repositories.json: unknown key "${key}" (allowed: ${LINUX_REPOSITORY_SWITCHES.join(", ")})`);
    }
    if (typeof value !== "boolean") {
      throw new Error(`launcher-linux-repositories.json: "${key}" must be true or false, not ${JSON.stringify(value)}`);
    }
    lines.push(`${key} = ${value}`);
  }
  return lines.length ? ["[linux_repositories]", ...lines].join("\n") : "";
}

const TOML_BASIC_ESCAPES = { b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", '"': '"', "\\": "\\" };

/**
 * Reads the first TOML key segment at the start of `text` (bare, `"basic"` with escapes decoded,
 * or `'literal'`). Returns its decoded name and the text after it, or null when there is none.
 */
function readFirstKeySegment(text) {
  const quote = text[0];
  if (quote === "'") {
    const end = text.indexOf("'", 1);
    return end < 0 ? null : { name: text.slice(1, end), rest: text.slice(end + 1) };
  }
  if (quote === '"') {
    let name = "";
    let i = 1;
    while (i < text.length && text[i] !== '"') {
      if (text[i] !== "\\") {
        name += text[i];
        i++;
        continue;
      }
      const next = text[i + 1];
      if (next === "u" || next === "U") {
        const length = next === "u" ? 4 : 8;
        const hex = text.slice(i + 2, i + 2 + length);
        const codePoint = parseInt(hex, 16);
        if (hex.length !== length || !/^[0-9a-fA-F]+$/.test(hex) || codePoint > 0x10ffff) {
          return null;
        }
        name += String.fromCodePoint(codePoint);
        i += 2 + length;
      } else if (next !== undefined && Object.hasOwn(TOML_BASIC_ESCAPES, next)) {
        name += TOML_BASIC_ESCAPES[next];
        i += 2;
      } else {
        return null;
      }
    }
    return i < text.length ? { name, rest: text.slice(i + 1) } : null;
  }
  const bare = /^[A-Za-z0-9_-]+/.exec(text);
  return bare ? { name: bare[0], rest: text.slice(bare[0].length) } : null;
}

/** True when `text` starts with the decoded key `linux_repositories` followed by `after`. */
function startsWithLinuxRepositoriesKey(text, after) {
  const segment = readFirstKeySegment(text);
  return segment !== null && segment.name === "linux_repositories" && after.test(segment.rest);
}

const isLinuxRepositoriesHeader = (line) =>
  /^\s*\[/.test(line) && startsWithLinuxRepositoriesKey(line.replace(/^\s*\[\[?\s*/, ""), /^\s*[\].]/);
const isLinuxRepositoriesRootKey = (line) => startsWithLinuxRepositoriesKey(line.trimStart(), /^\s*[.=]/);

/**
 * Walks the TOML text line by line and yields `{ line, start, end, statement }` for each line, where
 * `statement` is true when a TOML statement starts on it. It is false for lines inside multiline
 * strings (triple double or single quotes) and inside multiline arrays or inline tables.
 */
function* scanTomlLines(toml) {
  let multiline = null;
  let depth = 0;
  let start = 0;
  while (start <= toml.length) {
    const newline = toml.indexOf("\n", start);
    const end = newline < 0 ? toml.length : newline;
    const line = toml.slice(start, end).replace(/\r$/, "");
    yield { line, start, end, statement: multiline === null && depth === 0 };
    let i = 0;
    while (i < line.length) {
      const c = line[i];
      if (multiline !== null) {
        if (multiline[0] === '"' && c === "\\") {
          i += 2;
        } else if (line.startsWith(multiline, i)) {
          i += 3;
          for (let extra = 0; extra < 2 && line[i] === multiline[0]; extra++) {
            i++;
          }
          multiline = null;
        } else {
          i++;
        }
      } else if (c === "#") {
        break;
      } else if (c === '"' || c === "'") {
        if (line.startsWith(c.repeat(3), i)) {
          multiline = c.repeat(3);
          i += 3;
        } else {
          i++;
          while (i < line.length && line[i] !== c) {
            i += c === '"' && line[i] === "\\" ? 2 : 1;
          }
          i++;
        }
      } else {
        if (c === "[" || c === "{") {
          depth++;
        } else if ((c === "]" || c === "}") && depth > 0) {
          depth--;
        }
        i++;
      }
    }
    if (newline < 0) {
      break;
    }
    start = newline + 1;
  }
}

/**
 * Start offsets of the `[[apps]]` headers (a line of its own, followed by a newline) that are real
 * TOML statements. An `[[apps]]` line inside a multiline string is not a boundary.
 */
function findAppStarts(toml) {
  const starts = [];
  for (const { line, start, end, statement } of scanTomlLines(toml)) {
    if (statement && line === "[[apps]]" && end < toml.length) {
      starts.push(start);
    }
  }
  return starts;
}

/**
 * True when the base catalog defines the root `linux_repositories` key in any spelling, including
 * a quoted key with TOML escapes that decode to it (such as `"linux\u005frepositories"`):
 * `[linux_repositories]`, `["linux_repositories"]`, `[linux_repositories.deb]` or
 * `[[linux_repositories]]` anywhere in the file, or `linux_repositories.move = ...` and
 * `linux_repositories = { ... }` among the root keys before the first table header.
 *
 * It looks only at lines where a TOML statement starts. Text inside multiline strings
 * (triple double or single quotes) and inside multiline arrays or inline tables is skipped, and
 * a key inside `[[apps]]` or another table is not the root key, so none of those count.
 */
export function baseSetsLinuxRepositories(toml) {
  let inRoot = true;
  for (const { line, statement } of scanTomlLines(toml)) {
    if (!statement) {
      continue;
    }
    if (isLinuxRepositoriesHeader(line)) {
      return true;
    }
    if (inRoot && isLinuxRepositoriesRootKey(line)) {
      return true;
    }
    if (/^\s*\[/.test(line)) {
      inRoot = false;
    }
  }
  return false;
}

/**
 * Enriches the fetched base catalog text with statically generated
 * `generated_at`, `[launcher]` release channels, and per-app `[apps.releases.*]` tables.
 * Preserves all existing `[[apps]]` entries and display order.
 */
export function enrichLauncherCatalog(baseToml, { generatedAt, launcherReleases, appReleasesById, linuxRepositories = {} }) {
  if (baseSetsLinuxRepositories(baseToml)) {
    throw new Error("Base launcher-catalog.toml must not set [linux_repositories]; use launcher-linux-repositories.json");
  }
  const linuxRepositoriesTable = formatLinuxRepositories(linuxRepositories);
  const appStarts = findAppStarts(baseToml);
  if (appStarts.length === 0) {
    throw new Error("Base launcher-catalog.toml contains no [[apps]] entries");
  }

  const splitIndex = appStarts[0];
  const headerPart = baseToml.slice(0, splitIndex).trimEnd();

  const preambleLines = [headerPart, "", `generated_at = ${formatTomlString(generatedAt)}`];
  if (linuxRepositoriesTable) {
    preambleLines.push("", linuxRepositoriesTable);
  }

  const launcherSections = formatChannelsBlock("launcher.releases", launcherReleases);
  if (launcherSections) {
    preambleLines.push(
      "",
      "[launcher]",
      `id = ${formatTomlString("artcraft-launcher")}`,
      `name = ${formatTomlString("ArtCraft Launcher")}`,
      `repo = ${formatTomlString("storytold/craft-launcher")}`,
      launcherSections,
    );
  }

  // Split into individual `[[apps]]` blocks so each block's `[apps.releases.*]` attaches to it.
  const appBlocks = appStarts
    .map((appStart, index) => baseToml.slice(appStart, appStarts[index + 1] ?? baseToml.length))
    .filter((block) => block.trim().length > 0);
  const enrichedBlocks = appBlocks.map((block) => {
    const trimmed = block.trimEnd();
    const idMatch = trimmed.match(/^id\s*=\s*"([^"]+)"/m);
    if (!idMatch) {
      return trimmed;
    }
    const appId = idMatch[1];
    const channelsText = formatChannelsBlock("apps.releases", appReleasesById?.[appId]);
    return channelsText ? `${trimmed}\n${channelsText}` : trimmed;
  });

  const output = `${preambleLines.join("\n")}\n\n${enrichedBlocks.join("\n\n")}\n`;
  const byteLength = Buffer.byteLength(output, "utf8");
  if (byteLength > MAX_CATALOG_BYTES) {
    throw new Error(
      `Generated launcher-catalog.toml is ${byteLength} bytes, exceeding MAX_CATALOG_BYTES (${MAX_CATALOG_BYTES})`,
    );
  }
  return output;
}

/**
 * Runs async tasks with bounded concurrency.
 */
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await fn(items[index], index);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

/**
 * Collects all configured release targets from `crafting-app-releases.ts`.
 */
export async function collectConfiguredReleases(
  publicationDates = JSON.parse(readFileSync(new URL("../src/lib/craft-release-publication-dates.json", import.meta.url), "utf8")),
  assetSizes = readRecordedAssetSizes(),
) {
  const {
    CRAFT_APP_RELEASES,
    CRAFT_COMMUNITY_RELEASES,
    CRAFT_LAUNCHER_RELEASE,
    CRAFT_NIGHTLY_RELEASES,
    CRAFT_DEVELOPER_RELEASES,
    CRAFT_PRERELEASE_RELEASES,
  } = await import("../src/lib/crafting-app-releases.ts");

  const targets = [];
  const addNightly = (id, repo) => {
    const developer = CRAFT_DEVELOPER_RELEASES[id];
    const nightly = developer ?? CRAFT_NIGHTLY_RELEASES[id];
    if (!nightly) return;
    targets.push({
      id,
      repo,
      channel: "nightly",
      tag: nightly.tag,
      version: nightly.version,
      prerelease: true,
      required: false,
      ...(developer ? { publishedAt: developer.publishedAt, reconciledAt: developer.reconciledAt, publishedAssets: developer.assets } : {}),
    });
  };

  if (CRAFT_LAUNCHER_RELEASE) {
    const tag = CRAFT_LAUNCHER_RELEASE.tag ?? `v${CRAFT_LAUNCHER_RELEASE.version}`;
    targets.push({
      id: "artcraft-launcher",
      repo: "storytold/craft-launcher",
      channel: "stable",
      tag,
      version: CRAFT_LAUNCHER_RELEASE.version,
      prerelease: false,
      required: true,
    });
  }
  if (CRAFT_PRERELEASE_RELEASES["artcraft-launcher"]) {
    const pre = CRAFT_PRERELEASE_RELEASES["artcraft-launcher"];
    targets.push({
      id: "artcraft-launcher",
      repo: "storytold/craft-launcher",
      channel: "prerelease",
      tag: pre.tag,
      version: pre.version,
      prerelease: true,
      required: false,
    });
  }
  addNightly("artcraft-launcher", "storytold/craft-launcher");

  for (const [slug, release] of Object.entries(CRAFT_APP_RELEASES)) {
    const repo = `storytold/${slug}`;
    if (release) {
      const tag = release.tag ?? `v${release.version}`;
      targets.push({
        id: slug,
        repo,
        channel: "stable",
        tag,
        version: release.version,
        prerelease: false,
        required: true,
      });
    }
    const pre = CRAFT_PRERELEASE_RELEASES[slug];
    if (pre) {
      targets.push({
        id: slug,
        repo,
        channel: "prerelease",
        tag: pre.tag,
        version: pre.version,
        prerelease: true,
        required: false,
      });
    }
    addNightly(slug, repo);
  }

  // Official apps tracked for launcher nightlies before getting a stable release or website page.
  const knownOfficial = new Set(["artcraft-launcher", "artcraft", ...Object.keys(CRAFT_APP_RELEASES)]);
  for (const slug of new Set([...Object.keys(CRAFT_DEVELOPER_RELEASES), ...Object.keys(CRAFT_NIGHTLY_RELEASES)])) {
    if (knownOfficial.has(slug)) continue;
    addNightly(slug, `storytold/${slug}`);
  }

  for (const [appId, entry] of Object.entries(CRAFT_COMMUNITY_RELEASES)) {
    for (const channel of ["stable", "prerelease", "nightly"]) {
      const ch = entry[channel];
      if (!ch) continue;
      targets.push({
        id: appId,
        repo: entry.repo,
        channel,
        tag: ch.tag,
        version: ch.version,
        prerelease: channel !== "stable",
        required: false,
      });
    }
  }

  return targets.map(target => {
    const key = `${target.repo}@${target.tag}`;
    return {
      ...target,
      publishedAt: target.publishedAt ?? publicationDates[key],
      ...(Object.hasOwn(assetSizes, key) ? { recordedSizes: assetSizes[key] } : {}),
    };
  });
}

/**
 * Generates the static `out/launcher-catalog.toml` from the fetched base catalog
 * and the configured release versions + GitHub `SHA256SUMS.txt` checksums.
 */
export async function generateLauncherCatalog({
  baseCatalogPath,
  outCatalogPath,
  generatedAt = new Date().toISOString(),
  targets,
  fetchImpl = fetch,
  linuxRepositories = readLinuxRepositories(),
}) {
  const resolvedTargets = targets ?? (await collectConfiguredReleases());
  const baseToml = readFileSync(baseCatalogPath, "utf8");
  const launcherReleases = {};
  const appReleasesById = {};

  await mapWithConcurrency(resolvedTargets, FETCH_CONCURRENCY, async (target) => {
    let assets = [];
    try {
      const fetched = await fetchReleaseAssets(target.repo, target.tag, fetchImpl);
      if (fetched) {
        // Immutable developer releases use the exact GitHub-published sizes and optionally
        // cross-check API digests. Every other release takes the sizes the release updater
        // recorded, as a display hint only: a missing or stale record never fails the build.
        assets = target.publishedAssets
          ? matchPublishedAssets(fetched, target.publishedAssets)
          : applyRecordedSizes(fetched, target.recordedSizes);
        if (target.publishedAssets) {
          const names = new Set(assets.map(asset => asset.name));
          if (!names.has("NIGHTLY.json") || !hasPortablePayload(names, target.id, target.version)) {
            assets = [];
            throw new Error("Developer release has no checksummed NIGHTLY.json and portable archive pair");
          }
        }
      } else if (target.required) {
        throw new Error(`SHA256SUMS.txt not found for ${target.repo}@${target.tag}`);
      }
    } catch (error) {
      if (target.required) {
        throw error;
      }
      console.warn(
        `Warning: could not fetch SHA256SUMS.txt for ${target.repo}@${target.tag} (${target.channel}): ${error instanceof Error ? error.message : error}`,
      );
    }

    const record = {
      tag: target.tag,
      version: target.version,
      html_url: `${GITHUB_BASE}/${target.repo}/releases/tag/${target.tag}`,
      prerelease: target.prerelease,
      ...(target.publishedAt && assets.length > 0 ? { published_at: target.publishedAt } : {}),
      ...(target.channel === "nightly" && target.publishedAssets && assets.length > 0 &&
          validReconciliationTime(target.publishedAt, target.reconciledAt)
        ? { reconciled_at: target.reconciledAt } : {}),
      assets,
    };

    if (target.id === "artcraft-launcher") {
      launcherReleases[target.channel] = record;
    } else {
      if (!appReleasesById[target.id]) {
        appReleasesById[target.id] = {};
      }
      appReleasesById[target.id][target.channel] = record;
    }
  });

  const output = enrichLauncherCatalog(baseToml, {
    generatedAt,
    launcherReleases,
    appReleasesById,
    linuxRepositories,
  });

  writeFileSync(outCatalogPath, output, "utf8");
  return {
    bytes: Buffer.byteLength(output, "utf8"),
    releaseCount: resolvedTargets.length,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ROOT = process.cwd();
  const outCatalogPath = join(ROOT, "out", "launcher-catalog.toml");
  const baseCatalogPath = join(ROOT, ".launcher-asset-cache", "launcher-catalog.base.toml");
  if (!existsSync(baseCatalogPath)) {
    throw new Error("Fetched base catalog is missing; run the asset fetch first.");
  }
  console.info("Generating static launcher-catalog.toml release metadata...");
  const { bytes, releaseCount } = await generateLauncherCatalog({
    baseCatalogPath,
    outCatalogPath,
  });
  console.info(`Generated out/launcher-catalog.toml (${releaseCount} release channels, ${bytes} bytes).`);
}

// Recorded download sizes for the release assets in the signed launcher catalog.
//
// `SHA256SUMS.txt` lists names and hashes but no sizes, so the release updater workflow
// records each selected release's asset sizes from the GitHub API in
// `src/lib/craft-release-asset-sizes.json`, keyed `owner/repo@tag`, and the catalog generator
// reads them back here.
//
// Invariants:
// - The launcher can enforce the size during download. The checksum
//   list decides which assets exist and whether a size belongs to the current file.
// - An unknown size is left out. Never write 0, and never fail a build over a missing,
//   unreadable or stale size record.
import { readFileSync } from "node:fs";

const ASSET_SIZES_URL = new URL("../src/lib/craft-release-asset-sizes.json", import.meta.url);

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRecordableSize(size) {
  return Number.isSafeInteger(size) && size > 0;
}

/**
 * Reduces a GitHub release's asset list to a sorted `{ name: { size, sha256 } }` record for the side file.
 * Entries without a name, valid digest or positive size are skipped. Returns null when nothing is recordable.
 */
export function collectAssetSizes(releaseAssets) {
  const sizes = new Map();
  for (const asset of Array.isArray(releaseAssets) ? releaseAssets : []) {
    if (typeof asset?.name === "string" && asset.name.length > 0 && isRecordableSize(asset.size)) {
      const digest = typeof asset.digest === "string" && /^sha256:[a-f0-9]{64}$/i.test(asset.digest)
        ? asset.digest.slice(7).toLowerCase()
        : null;
      if (digest) sizes.set(asset.name, { size: asset.size, sha256: digest });
    }
  }
  if (sizes.size === 0) return null;
  return Object.fromEntries([...sizes.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Adds `size_bytes` to each checksummed asset that has a recorded size under the same name and digest.
 * Assets with no record, and a size the asset already carries, are left as they are.
 * Recorded names that are not in the checksum list are ignored.
 */
export function applyRecordedSizes(assets, recordedSizes) {
  if (!isPlainObject(recordedSizes)) return assets;
  return assets.map((asset) => {
    if (asset.size_bytes !== undefined || !Object.hasOwn(recordedSizes, asset.name)) return asset;
    const record = recordedSizes[asset.name];
    if (!isPlainObject(record) || typeof asset.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(asset.sha256)
        || record.sha256 !== asset.sha256.toLowerCase()) return asset;
    const { size } = record;
    return isRecordableSize(size) ? { ...asset, size_bytes: size } : asset;
  });
}

/**
 * Reads the recorded sizes. A missing or malformed file yields no sizes rather than an error.
 */
export function readRecordedAssetSizes(fileUrl = ASSET_SIZES_URL) {
  try {
    const parsed = JSON.parse(readFileSync(fileUrl, "utf8"));
    return isPlainObject(parsed) ? parsed : {};
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.warn(`Warning: ignoring unreadable release asset sizes: ${error instanceof Error ? error.message : error}`);
    }
    return {};
  }
}

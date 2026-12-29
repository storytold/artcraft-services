import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { collectConfiguredReleases, generateLauncherCatalog } from "./generate-launcher-catalog.mjs";
import { applyRecordedSizes, collectAssetSizes, readRecordedAssetSizes } from "./release-asset-sizes.mjs";

const HASH_A = "a".repeat(64);
const HASH_B = "b".repeat(64);
const REPO = "storytold/photocraft";
const TAG = "v0.23.1";
const MSI = "photocraft-0.23.1-windows-x64.msi";
const DMG = "photocraft-0.23.1-macos-universal.dmg";
const SUMS = `${HASH_A}  ${DMG}\n${HASH_B}  ${MSI}\n`;

const BASE_TOML = `[[apps]]
id = "photocraft"
name = "PhotoCraft"
repo = "${REPO}"
`;

test("collectAssetSizes keeps named assets with a digest and positive size, sorted by name", () => {
  const sizes = collectAssetSizes([
    { name: MSI, size: 2000, digest: `sha256:${HASH_B}` },
    { name: DMG, size: 1000, digest: `sha256:${HASH_A}` },
    { name: "missing.zip", size: 99 },
    { name: "invalid.zip", size: 99, digest: "sha256:invalid" },
    { name: "empty.zip", digest: `sha256:${HASH_A}`, size: 0 },
    { name: "fraction.zip", digest: `sha256:${HASH_A}`, size: 1.5 },
    { name: "text.zip", digest: `sha256:${HASH_A}`, size: "3000" },
    { name: "", digest: `sha256:${HASH_A}`, size: 10 },
    { size: 10 },
    null,
  ]);
  assert.deepEqual(Object.entries(sizes), [[DMG, { size: 1000, sha256: HASH_A }], [MSI, { size: 2000, sha256: HASH_B }]]);
  assert.equal(collectAssetSizes([{ name: "empty.zip", digest: `sha256:${HASH_A}`, size: 0 }]), null);
  assert.equal(collectAssetSizes(undefined), null);
});

test("applyRecordedSizes adds matching sizes and leaves everything else unchanged", () => {
  const assets = [
    { name: DMG, sha256: HASH_A },
    { name: MSI, sha256: HASH_B },
    { name: "SHA256SUMS.txt", sha256: HASH_A, size_bytes: 150 },
    { name: "toString", sha256: HASH_A },
  ];
  const sized = applyRecordedSizes(assets, {
    [DMG]: { size: 1000, sha256: HASH_A },
    [MSI]: { size: 0, sha256: HASH_B },
    "SHA256SUMS.txt": 999,
    "not-in-the-checksum-list.zip": 5000,
  });
  assert.deepEqual(sized, [
    { name: DMG, sha256: HASH_A, size_bytes: 1000 },
    { name: MSI, sha256: HASH_B },
    { name: "SHA256SUMS.txt", sha256: HASH_A, size_bytes: 150 },
    { name: "toString", sha256: HASH_A },
  ]);
  for (const unusable of [undefined, null, [], "sizes", 7, { [DMG]: 1000 }, { [MSI]: { size: 123 } }]) {
    assert.deepEqual(applyRecordedSizes(assets, unusable), assets);
  }
});

test("readRecordedAssetSizes treats a missing or malformed file as no sizes", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "asset-sizes-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  t.mock.method(console, "warn", () => {});
  const fileUrl = (name, text) => {
    const path = join(dir, name);
    if (text !== undefined) writeFileSync(path, text, "utf8");
    return pathToFileURL(path);
  };
  assert.deepEqual(readRecordedAssetSizes(fileUrl("missing.json")), {});
  assert.deepEqual(readRecordedAssetSizes(fileUrl("broken.json", "{ not json")), {});
  assert.deepEqual(readRecordedAssetSizes(fileUrl("array.json", "[1, 2]")), {});
  assert.deepEqual(readRecordedAssetSizes(fileUrl("good.json", `{"${REPO}@${TAG}": {"${MSI}": 2000}}`)), {
    [`${REPO}@${TAG}`]: { [MSI]: 2000 },
  });
});

test("configured releases take recorded sizes by exact repository and tag", async () => {
  const stable = (await collectConfiguredReleases({}, {})).find(
    (target) => target.id === "photocraft" && target.channel === "stable",
  );
  assert.ok(stable);
  assert.equal(Object.hasOwn(stable, "recordedSizes"), false);
  const sizes = { [MSI]: 2000 };
  const sized = await collectConfiguredReleases({}, {
    [`${stable.repo}@${stable.tag}`]: sizes,
    [`${stable.repo}@v0.0.0`]: { [MSI]: 1 },
  });
  assert.deepEqual(sized.find((target) => target.repo === stable.repo && target.tag === stable.tag).recordedSizes, sizes);
  assert.equal(sized.filter((target) => target.recordedSizes).length, 1);
});

test("the generated catalog emits recorded sizes and omits unknown ones", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "launcher-catalog-sizes-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const baseCatalogPath = join(dir, "base.toml");
  const outCatalogPath = join(dir, "launcher-catalog.toml");
  writeFileSync(baseCatalogPath, BASE_TOML, "utf8");

  const fakeFetch = async () => ({ ok: true, status: 200, arrayBuffer: async () => Buffer.from(SUMS, "utf8") });
  const target = { id: "photocraft", repo: REPO, tag: TAG, version: "0.23.1", required: true };
  await generateLauncherCatalog({
    baseCatalogPath,
    outCatalogPath,
    generatedAt: "2026-12-05T10:00:00.000Z",
    fetchImpl: fakeFetch,
    targets: [
      // Stable: the installer has a record, the disk image was replaced under its old name, and one record has no asset.
      { ...target, channel: "stable", prerelease: false, recordedSizes: collectAssetSizes([
        { name: MSI, size: 2000, digest: `sha256:${HASH_B}` },
        { name: DMG, size: 3000, digest: `sha256:${HASH_B}` },
        { name: "renamed-installer.msi", size: 5000, digest: `sha256:${HASH_A}` },
      ]) },
      // Prerelease: no record at all.
      { ...target, channel: "prerelease", prerelease: true },
    ],
  });

  const output = readFileSync(outCatalogPath, "utf8");
  const [, stable, prerelease] = output.split(/\[apps\.releases\.(?:stable|prerelease)\]\n/);
  const assetBlock = (section, name) =>
    section.split("[[").find((block) => block.includes(`name = "${name}"`));

  assert.match(assetBlock(stable, MSI), /^size_bytes = 2000$/m);
  assert.doesNotMatch(assetBlock(stable, DMG), /size_bytes/);
  assert.ok(assetBlock(stable, DMG).includes(HASH_A));
  assert.match(assetBlock(stable, "SHA256SUMS.txt"), new RegExp(`^size_bytes = ${Buffer.byteLength(SUMS)}$`, "m"));
  assert.doesNotMatch(output, /renamed-installer/);
  assert.doesNotMatch(output, /size_bytes = 0\b/);

  assert.doesNotMatch(assetBlock(prerelease, MSI), /size_bytes/);
  assert.doesNotMatch(assetBlock(prerelease, DMG), /size_bytes/);
  assert.match(assetBlock(prerelease, "SHA256SUMS.txt"), /^size_bytes = \d+$/m);
});

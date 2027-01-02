import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const HEADERS_PATH = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "_headers");

function parseHeadersFile(text) {
  const sections = new Map();
  let currentPath = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (!rawLine.startsWith(" ") && !rawLine.startsWith("\t")) {
      currentPath = trimmed;
      sections.set(currentPath, new Map());
      continue;
    }
    if (!currentPath) continue;
    const colon = trimmed.indexOf(":");
    if (colon === -1) continue;
    const key = trimmed.slice(0, colon).trim().toLowerCase();
    const value = trimmed.slice(colon + 1).trim();
    sections.get(currentPath).set(key, value);
  }
  return sections;
}

test("public/_headers caches content-hashed /_next/static/* immutably while keeping mutable catalogs revalidated", () => {
  const sections = parseHeadersFile(readFileSync(HEADERS_PATH, "utf8"));

  assert.equal(
    sections.get("/_next/static/*")?.get("cache-control"),
    "public, max-age=31536000, immutable",
  );

  for (const mutablePath of [
    "/launcher-catalog.toml",
    "/launcher-catalog.toml.sig",
    "/launcher-announcements.toml",
    "/launcher-announcements.toml.sig",
  ]) {
    assert.equal(
      sections.get(mutablePath)?.get("cache-control"),
      "public, max-age=0, must-revalidate",
    );
  }
});

import type { FullConfig } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { CRAFT_APP_RELEASES, CRAFT_LAUNCHER_RELEASE } from "../../src/lib/crafting-app-releases";
import { craftReleaseTag } from "../../src/lib/crafting-apps";

// Exercise the opposite of the published layout for each release in this checkout.
export default async function alternateMacosReleases(config: FullConfig) {
  // The dev server is already up. Next 16.4 misses a change to a file that no compiled page
  // reads yet, so compile a page that reads the list before rewriting it.
  await fetch(new URL("/apps/photocraft", config.projects[0].use.baseURL));
  const file = resolve("src/lib/craft-macos-split-releases.json");
  const original = readFileSync(file, "utf8");
  const entries = new Set<string>(JSON.parse(original));
  for (const [slug, release] of [
    ["photocraft", CRAFT_APP_RELEASES.photocraft],
    ["artcraft-launcher", CRAFT_LAUNCHER_RELEASE],
  ] as const) {
    if (!release) throw new Error(`No release available for ${slug}`);
    const key = `${slug}@${craftReleaseTag(release)}`;
    if (entries.has(key)) entries.delete(key);
    else entries.add(key);
  }
  writeFileSync(file, JSON.stringify([...entries]));
  return () => writeFileSync(file, original);
}

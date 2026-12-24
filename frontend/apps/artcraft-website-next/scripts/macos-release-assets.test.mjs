import assert from "node:assert/strict";
import test from "node:test";
import { macosReleaseLayout } from "./macos-release-assets.mjs";

const names = (...files) => files.map(name => ({ name }));
const pair = arch => [`app-1.0.0-macos-${arch}.dmg`, `app-cli-1.0.0-macos-${arch}.zip`];
const layout = (...files) => macosReleaseLayout("app", "app", "1.0.0", names(...files));

test("catalog serves complete native pairs and historical universal assets", () => {
  assert.equal(layout(...pair("universal")), "universal");
  assert.equal(layout(...pair("aarch64"), ...pair("x86_64")), "split");
  assert.equal(layout(...pair("universal"), ...pair("aarch64"), ...pair("x86_64")), "split");
  assert.equal(layout(...pair("universal"), ...pair("aarch64")), "universal");
  assert.throws(() => layout(...pair("aarch64"), pair("x86_64")[0]), /missing/i);
  assert.throws(() => layout(...pair("aarch64"), ...pair("x86_64").map(name => name.replace("1.0.0", "0.9.0"))));
});

test("launcher and Studio use their published installer names", () => {
  assert.equal(macosReleaseLayout("craft-launcher", "artcraft-launcher", "1.0.0",
    names("artcraft-launcher-1.0.0-macos-aarch64.dmg", "artcraft-launcher-1.0.0-macos-x86_64.dmg")), "split");
  assert.equal(macosReleaseLayout("artcraft", "artcraft", "1.0.0",
    names("ArtCraft_1.0.0_aarch64.dmg", "ArtCraft_1.0.0_x64.dmg")), "split");
  assert.equal(macosReleaseLayout("artcraft", "artcraft", "1.0.0", names("ArtCraft_1.0.0_universal.dmg")), "universal");
});

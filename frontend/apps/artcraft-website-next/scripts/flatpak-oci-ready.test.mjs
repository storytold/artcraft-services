import test from "node:test";
import assert from "node:assert/strict";
import { flatpakOciImagesPushed, flatpakOciTagState, newestWithFlatpakImages } from "./flatpak-oci-ready.mjs";

const v = (text, publishedAt = "2026-12-01T00:00:00Z") => ({ text, tag: "v" + text, publishedAt });
const NOW = Date.parse("2026-12-10T22:35:00Z");

test("the newest version is listed once its images are pushed", async () => {
  const pushed = async version => version === "0.24.6";
  assert.equal((await newestWithFlatpakImages([v("0.24.5"), v("0.24.6")], { pushed, now: NOW })).text, "0.24.6");
});

test("a just-published version is waited for while its publish job pushes", async () => {
  let checks = 0;
  const pushed = async version => version === "0.24.5" || ++checks > 2;
  const sleeps = [];
  const selected = await newestWithFlatpakImages([v("0.24.5"), v("0.24.6", "2026-12-10T22:33:29Z")], {
    pushed, now: NOW, sleep: async ms => { sleeps.push(ms); },
  });
  assert.equal(selected.text, "0.24.6");
  assert.deepEqual(sleeps, [30000, 30000]);
});

test("a version whose images never arrive is passed over for the newest one that has them", async () => {
  const warnings = [];
  const pushed = async version => version !== "0.24.6";
  const fresh = await newestWithFlatpakImages([v("0.24.4"), v("0.24.5"), v("0.24.6", "2026-12-10T22:33:29Z")], {
    pushed, now: NOW, sleep: async () => {}, warn: w => warnings.push(w),
  });
  assert.equal(fresh.text, "0.24.5");
  assert.match(warnings[0], /v0\.24\.6 has no Flatpak OCI images yet: listing v0\.24\.5/);
  let slept = false;
  const old = await newestWithFlatpakImages([v("0.24.5"), v("0.24.6")], { pushed, now: NOW, sleep: async () => { slept = true; } });
  assert.equal(old.text, "0.24.5");
  assert.equal(slept, false, "only a fresh release is waited for");
});

test("with no images at all the newest is listed, as before", async () => {
  const selected = await newestWithFlatpakImages([v("0.1.0"), v("0.2.0")], { pushed: async () => false, now: NOW });
  assert.equal(selected.text, "0.2.0");
});

function registry(statuses) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push([url, init.method ?? "GET"]);
    if (url.includes("/token?")) return { ok: true, json: async () => ({ token: "t" }) };
    const tag = decodeURIComponent(url.split("/manifests/")[1]);
    const status = statuses[tag] ?? 404;
    return { ok: status === 200, status };
  };
  return { fetchImpl, calls };
}

test("tag state reads the registry and treats only a 404 as missing", async () => {
  const { fetchImpl, calls } = registry({ "1.0.0-x86_64": 200, "1.0.0-aarch64": 500 });
  assert.equal(await flatpakOciTagState("storytold/democraft", "1.0.0-x86_64", { fetchImpl }), "present");
  assert.equal(await flatpakOciTagState("storytold/democraft", "1.0.0-aarch64", { fetchImpl }), "unknown");
  assert.equal(await flatpakOciTagState("storytold/democraft", "2.0.0-x86_64", { fetchImpl }), "missing");
  assert.deepEqual(calls[1], ["https://ghcr.io/v2/storytold/democraft/manifests/1.0.0-x86_64", "HEAD"]);
  const failing = async () => { throw new Error("offline"); };
  assert.equal(await flatpakOciTagState("storytold/democraft", "1.0.0-x86_64", { fetchImpl: failing }), "unknown");
});

test("images count as pushed unless an architecture is missing", async () => {
  assert.equal(await flatpakOciImagesPushed("storytold/democraft", "1.0.0", registry({ "1.0.0-x86_64": 200, "1.0.0-aarch64": 200 })), true);
  assert.equal(await flatpakOciImagesPushed("storytold/democraft", "1.0.0", registry({ "1.0.0-x86_64": 200 })), false);
});

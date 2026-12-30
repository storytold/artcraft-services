import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { test } from "node:test";
import * as openpgp from "openpgp";
import { deploymentOrigin, verifyFlatpakSignatures } from "./flatpak-signatures.mjs";

const run = promisify(execFile);
const verifier = fileURLToPath(new URL("./verify-flatpak-signatures.mjs", import.meta.url));

test("accepts production and ArtCraft deployment previews", () => {
  for (const origin of [
    "https://getartcraft.com",
    "https://getartcraft.dev",
    "https://feat-sample.getartcraft.dev",
    "https://28800922-artcraft-services.brandon-396.workers.dev",
    "https://artcraft-services.brandon-396.workers.dev",
    "https://deploy-preview-204--artcraft-website-next.netlify.app",
  ]) {
    assert.equal(deploymentOrigin(origin + "/"), origin);
    assert.equal(deploymentOrigin(origin), origin);
  }
});

test("rejects other CLI destinations before requesting any artifacts", async () => {
  let calls = 0;
  for (const value of [
    "http://127.0.0.1:8080", "http://getartcraft.com", "https://getartcraft.com.example.org",
    "https://user@getartcraft.com", "https://getartcraft.com:8080", "https://getartcraft.com/path",
    "https://getartcraft.com/?query", "https://getartcraft.com/#hash", "https://other.workers.dev",
    "https://example-artcraft-services.other.workers.dev", "https://example.netlify.app",
  ]) {
    await assert.rejects(verifyFlatpakSignatures(value, () => { calls++; }), /ArtCraft deployment origin/);
  }
  assert.equal(calls, 0);
  await assert.rejects(run(process.execPath, [verifier, "https://unrelated.invalid"]), /ArtCraft deployment origin/);
  await assert.rejects(run(process.execPath, [verifier]), /Usage/);
});

test("verifies deployed digests and rejects missing, corrupt, or mismatched signatures", async () => {
  const { privateKey, publicKey } = await openpgp.generateKey({
    type: "ecc",
    curve: "curve25519Legacy",
    userIDs: [{ name: "Repository fixture" }],
    format: "object",
  });
  const digest = `sha256:${"a".repeat(64)}`;
  const repository = "fixture/app";
  let mode = "valid";
  const baseUrl = "https://getartcraft.com";
  const payload = (imageDigest, host = "ghcr.io") => JSON.stringify({
    critical: {
      type: "atomic container signature",
      image: { "docker-manifest-digest": imageDigest },
      identity: { "docker-reference": `${host}/${repository}` },
    },
  });
  const sign = async (data) => openpgp.sign({
    message: await openpgp.createMessage({ text: data }),
    signingKeys: privateKey,
    format: "binary",
  });
  const valid = await sign(payload(digest));
  const validRemote = await sign(payload(digest, "getartcraft.com"));
  const mismatch = await sign(payload(`sha256:${"b".repeat(64)}`));
  const corrupt = new Uint8Array(valid);
  corrupt[corrupt.length - 1] ^= 1;
  const requests = [];
  const fetchFixture = async (url, options) => {
    assert.equal(options.redirect, "error");
    assert.equal(new URL(url).origin, baseUrl);
    requests.push(url);
    if (url === `${baseUrl}/artcraft-oci.flatpakrepo`) {
      const lookaside = mode === "other-origin" ? "https://unrelated.invalid" : baseUrl;
      return new Response(`[Flatpak Repo]\nGPGKey=${Buffer.from(publicKey.write()).toString("base64")}\nSignatureLookaside=${lookaside}/oci-signatures\n`);
    }
    if (url === `${baseUrl}/index/static`) {
      return Response.json({ Registry: "https://ghcr.io", Results: [{
        Repository: mode === "bad-path" ? "../other" : repository,
        Images: [{ Digest: digest, Tags: ["1.0-x86_64"] }],
      }] });
    }
    const signature = `${baseUrl}/oci-signatures/${repository}@${digest.replace(":", "=")}/signature`;
    if (url === signature + "-1" && mode !== "missing") {
      return new Response(mode === "mismatch" ? mismatch : mode === "corrupt" ? corrupt : valid);
    }
    if (url === signature + "-2" && mode !== "missing-2") {
      // A registry-identity signature is no substitute for the remote-host one.
      return new Response(mode === "wrong-host" ? valid : validRemote);
    }
    return new Response(null, { status: 404 });
  };
  const verify = () => verifyFlatpakSignatures(baseUrl, fetchFixture);
  assert.equal(await verify(), 2);
  assert.equal(requests.length, 4);
  for (mode of ["missing", "corrupt", "mismatch", "missing-2", "wrong-host"]) {
    await assert.rejects(verify(), `${mode} must fail`);
  }
  requests.length = 0;
  mode = "other-origin";
  await assert.rejects(verify(), /Unexpected Flatpak signature lookaside/);
  assert.equal(requests.length, 1);
  requests.length = 0;
  mode = "bad-path";
  await assert.rejects(verify(), /Invalid OCI repository name/);
  assert.equal(requests.length, 2);
});

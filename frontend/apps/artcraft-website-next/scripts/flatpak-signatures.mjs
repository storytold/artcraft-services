import * as openpgp from "openpgp";

// The static build signs for the production host, so previews are checked against it too.
const REMOTE_HOST = "getartcraft.com";

// Keep the Cloudflare fallback scoped to our Workers account and website.
// These are the deployment hosts used by linux-distro-tools and website previews.
export function deploymentOrigin(value) {
  const url = new URL(value);
  const host = url.hostname;
  const allowed = host === REMOTE_HOST || host === "getartcraft.dev" ||
    host.endsWith(".getartcraft.dev") ||
    /^(?:[a-z0-9-]+-)?artcraft-services\.brandon-396\.workers\.dev$/.test(host) ||
    /^deploy-preview-[0-9]+--artcraft-website-next\.netlify\.app$/.test(host);

  // Only a bare HTTPS origin, optionally followed by a slash. Reject credentials,
  // non-default ports and paths even when URL parsing would normalize them away.
  if (!allowed || url.protocol !== "https:" || url.port ||
      (value !== url.origin && value !== url.origin + "/")) {
    throw new Error("Expected an ArtCraft deployment origin");
  }
  return url.origin;
}

export async function verifyFlatpakSignatures(deployment, fetchImpl = fetch) {
  const baseUrl = deploymentOrigin(deployment);

  async function fetchArtifact(path) {
    const url = baseUrl + path;
    const response = await fetchImpl(url, { redirect: "error" });
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    return response;
  }

  const descriptor = await (await fetchArtifact("/artcraft-oci.flatpakrepo")).text();
  const keyBase64 = /^GPGKey=(.+)$/m.exec(descriptor)?.[1].trim();
  const lookaside = /^SignatureLookaside=(.+)$/m.exec(descriptor)?.[1].trim();
  if (!keyBase64) throw new Error("The Flatpak remote descriptor publishes no GPG key");
  if (lookaside !== `${baseUrl}/oci-signatures`) {
    throw new Error(`Unexpected Flatpak signature lookaside: ${lookaside}`);
  }
  const verificationKeys = await openpgp.readKeys({ binaryKeys: Buffer.from(keyBase64, "base64") });
  const index = await (await fetchArtifact("/index/static")).json();
  const registryHost = new URL(index.Registry).host;
  if (!index.Results?.length) throw new Error("The deployed Flatpak index has no repositories");

  // Verify exactly the immutable digests advertised by this deployment. A mutable stable tag can
  // advance independently of the deployed index and is not the image Flatpak is instructed to pull.
  let verified = 0;
  for (const repo of index.Results) {
    // The index supplies a repository name, never a URL or a relative path.
    if (typeof repo.Repository !== "string" ||
        !repo.Repository.split("/").every((part) => /^[a-z0-9][a-z0-9._-]*$/.test(part))) {
      throw new Error("Invalid OCI repository name");
    }
    if (!repo.Images?.length) throw new Error(`No indexed images for ${repo.Repository}`);
    for (const digest of new Set(repo.Images.map((image) => image.Digest))) {
      if (!/^sha256:[a-f0-9]{64}$/.test(digest)) throw new Error(`Invalid OCI digest: ${digest}`);
      // signature-2 carries the production remote host that system-wide Flatpak checks (flatpak/flatpak#6962).
      for (const [n, host] of [[1, registryHost], [2, REMOTE_HOST]]) {
        const path = `/oci-signatures/${repo.Repository}@${digest.replace(":", "=")}/signature-${n}`;
        const bytes = await (await fetchArtifact(path)).arrayBuffer();
        const message = await openpgp.readMessage({ binaryMessage: new Uint8Array(bytes) });
        const result = await openpgp.verify({ message, verificationKeys });
        if (!result.signatures.length) throw new Error(`No OpenPGP signature for ${digest}`);
        await Promise.all(result.signatures.map((signature) => signature.verified));
        const payload = JSON.parse(result.data);
        if (
          payload.critical?.type !== "atomic container signature" ||
          payload.critical?.image?.["docker-manifest-digest"] !== digest ||
          payload.critical?.identity?.["docker-reference"] !== `${host}/${repo.Repository}`
        ) {
          throw new Error(`signature-${n} does not cover ${host}/${repo.Repository}@${digest}`);
        }
        verified++;
      }
    }
  }
  return verified;
}

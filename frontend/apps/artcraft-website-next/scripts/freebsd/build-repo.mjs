import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { Decompress } from "fzstd";
import { createMessage, readPrivateKey, readSignature, verify } from "openpgp";
import releases from "../../src/lib/craft-freebsd-assets.json" with { type: "json" };
import { freebsdReleaseUrl } from "../../src/lib/freebsd-repo.mjs";
import { buildTar } from "../../src/lib/linux-repos.ts";
import { normalizeArmoredKey } from "../../src/lib/repo-signing.ts";
import { pkgSigner } from "./pkg-key.mjs";

const arches = { x86_64: "FreeBSD:15:amd64", aarch64: "FreeBSD:15:aarch64" };

async function fetchFile(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(180000) });
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`);
  return response;
}

async function readPackage(url, checksum) {
  const hash = createHash("sha256");
  let size = 0;
  let manifest;
  let prefix = Buffer.alloc(0);
  const decoder = new Decompress((chunk) => {
    if (manifest) return;
    prefix = Buffer.concat([prefix, chunk]);
    if (prefix.length < 512) return;
    if (prefix.toString("ascii", 0, 18) !== "+COMPACT_MANIFEST\0") throw new Error(`Missing compact manifest in ${url}`);
    const length = parseInt(prefix.toString("ascii", 124, 136), 8);
    if (!(length > 0 && length <= 1048576)) throw new Error(`Invalid manifest size in ${url}`);
    if (prefix.length >= 512 + length) manifest = JSON.parse(prefix.toString("utf8", 512, 512 + length));
  });
  for await (const chunk of (await fetchFile(url)).body) {
    size += chunk.length;
    hash.update(chunk);
    if (!manifest) decoder.push(chunk);
  }
  if (!manifest || hash.digest("hex") !== checksum) throw new Error(`Invalid package or checksum: ${url}`);
  return { ...manifest, sum: checksum, pkgsize: size };
}

export async function buildFreebsdRepo(writeOut) {
  const key = await readPrivateKey({ armoredKey: normalizeArmoredKey(process.env.LINUX_SIGNING_KEY) });
  const signer = await pkgSigner(key);
  const packages = new Map(Object.values(arches).map((abi) => [abi, []]));
  for (const [release, assets] of Object.entries(releases)) {
    const files = assets.filter((name) => name.endsWith(".pkg"));
    if (!files.length) continue;
    const [slug, tag] = release.split("@");
    const url = (name) => freebsdReleaseUrl(slug, tag, name);
    const sums = new Uint8Array(await (await fetchFile(url("SHA256SUMS.txt"))).arrayBuffer());
    const signature = await readSignature({ armoredSignature: await (await fetchFile(url("SHA256SUMS.txt.asc"))).text() });
    const result = await verify({ message: await createMessage({ binary: sums }), signature, verificationKeys: key.toPublic() });
    await result.signatures[0].verified;
    const checksums = new Map(Array.from(Buffer.from(sums).toString().matchAll(/^([0-9a-f]{64}) [ *](.+)$/gm), ([, sum, name]) => [name, sum]));
    for (const name of files) {
      const arch = Object.keys(arches).find((arch) => name === `${slug}-${tag.slice(1)}-freebsd-${arch}.pkg`);
      if (!arch || !checksums.has(name)) throw new Error(`Unknown package or missing checksum: ${name}`);
      const pkg = await readPackage(url(name), checksums.get(name));
      if (pkg.name !== slug || pkg.version !== tag.slice(1) || pkg.abi !== arches[arch]) throw new Error(`Unexpected identity in ${name}`);
      const path = `All/${slug}/${tag}/${name}`;
      packages.get(pkg.abi).push({ ...pkg, path, repopath: path });
    }
  }

  writeOut("pkg/artcraft.pub", signer.publicKey);
  for (const [abi, entries] of packages) {
    if (!entries.length) throw new Error(`No native packages for ${abi}`);
    const write = (name, content) => writeOut(`pkg/${abi}/${name}`, content);
    const meta = 'version = 2;\npacking_format = "tgz";\nmanifests = "packagesite.yaml";\ndata = "data";\n';
    write("meta", meta);
    write("meta.conf", meta);
    function archive(name, member, content) {
      write(name, gzipSync(buildTar([
        { name: "signature", type: "file", content: signer.sign(content) },
        { name: member, type: "file", content },
      ])));
    }
    archive("data.pkg", "data", JSON.stringify({ groups: [], expired_packages: [], packages: entries }));
    archive("packagesite.pkg", "packagesite.yaml", entries.map((pkg) => JSON.stringify(pkg)).join("\n") + "\n");
  }
}

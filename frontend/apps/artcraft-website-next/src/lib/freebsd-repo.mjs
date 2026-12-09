import releases from "./craft-freebsd-assets.json" with { type: "json" };

const architectures = new Map([["FreeBSD:15:amd64", "x86_64"], ["FreeBSD:15:aarch64", "aarch64"]]);

const apps = new Set(Object.keys(releases).map((key) => key.split("@")[0]));

export function freebsdReleaseUrl(slug, tag, filename) {
  const repo = slug === "artcraft-launcher" ? "craft-launcher" : slug;
  return `https://github.com/storytold/${repo}/releases/download/${tag}/${filename}`;
}

export function freebsdConfig(baseUrl) {
  return new Response(`ArtCraft: {
  url: "${baseUrl}/pkg/\${ABI}",
  signature_type: "pubkey",
  pubkey: "/usr/local/etc/pkg/keys/artcraft.pub",
  enabled: yes
}
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

// Older cached catalogs must still be able to fetch their versioned payloads.
export function freebsdRepoResponse(pathname, serveAsset) {
  const [, prefix, segment, ...parts] = pathname.split("/");
  const abi = segment?.replace(/%3A/gi, ":");
  if (prefix === "pkg") {
    if (abi === "artcraft.pub" && !parts.length) {
      return serveAsset("/pkg/artcraft.pub", "application/octet-stream");
    }
    const arch = architectures.get(abi);
    if (arch && parts.length === 1 && ["meta", "meta.conf", "data.pkg", "packagesite.pkg"].includes(parts[0])) {
      return serveAsset(`/pkg/${abi}/${parts[0]}`, parts[0].endsWith(".pkg") ? "application/octet-stream" : "text/plain");
    }
    const [pool, slug, tag, filename] = parts;
    if (arch && parts.length === 4 && pool === "All" && apps.has(slug) &&
        /^v\d+\.\d+\.\d+$/.test(tag) && filename === `${slug}-${tag.slice(1)}-freebsd-${arch}.pkg`) {
      return Response.redirect(freebsdReleaseUrl(slug, tag, filename), 302);
    }
  }
  return new Response("Unknown FreeBSD repository file", { status: 404 });
}

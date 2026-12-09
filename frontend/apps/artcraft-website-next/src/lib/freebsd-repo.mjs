import releases from "./craft-freebsd-assets.json" with { type: "json" };

const architectures = new Map([["FreeBSD:15:amd64", "x86_64"], ["FreeBSD:15:aarch64", "aarch64"]]);
const catalogs = "https://raw.githubusercontent.com/storytold/artcraft-services/freebsd-pkg";
const apps = new Set(Object.keys(releases).map((key) => key.split("@")[0]));

export function freebsdReleaseUrl(slug, tag, filename) {
  const repo = slug === "artcraft-launcher" ? "craft-launcher" : slug;
  return `https://github.com/storytold/${repo}/releases/download/${tag}/${filename}`;
}

// Older cached catalogs must still be able to fetch their versioned payloads.
export function freebsdRepoResponse(pathname) {
  const [, prefix, segment, ...parts] = pathname.split("/");
  const abi = segment?.replace(/%3A/gi, ":");
  if (prefix === "pkg") {
    if (abi === "artcraft.pub" && !parts.length) {
      return Response.redirect(`${catalogs}/artcraft.pub`, 302);
    }
    const arch = architectures.get(abi);
    if (arch && parts.length === 1 && ["meta", "meta.conf", "data.pkg", "packagesite.pkg"].includes(parts[0])) {
      return Response.redirect(`${catalogs}/${abi}/${parts[0]}`, 302);
    }
    const [pool, slug, tag, filename] = parts;
    if (arch && parts.length === 4 && pool === "All" && apps.has(slug) &&
        /^v\d+\.\d+\.\d+$/.test(tag) && filename === `${slug}-${tag.slice(1)}-freebsd-${arch}.pkg`) {
      return Response.redirect(freebsdReleaseUrl(slug, tag, filename), 302);
    }
  }
  return new Response("Unknown FreeBSD repository file", { status: 404 });
}

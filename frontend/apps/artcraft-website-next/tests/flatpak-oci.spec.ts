import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";
import { GET as getFlatpakRef } from "../src/app/apps/[slug]/[filename]/route";
import { GET as getDynamicIndex } from "../src/app/index/dynamic/route";
import { GET as getStaticIndex } from "../src/app/index/static/route";
import { getFlatpakOciAppIds, getFlatpakOciImageDigests, getFlatpakOciIndex } from "../src/lib/flatpak-oci";
import { CRAFT_NIGHTLY_RELEASES } from "../src/lib/crafting-app-releases";

const sha256 = (body: string) => `sha256:${createHash("sha256").update(body).digest("hex")}`;

/** Labels as `flatpak build-bundle --oci` writes them into an image config. */
function imageLabels(repo: string, tag: string): Record<string, string> {
  const slug = repo.split("/")[1];
  const appId = slug === "artcraft" ? "ai.artcraft.app" : `ai.storyteller.${slug === "craft-launcher" ? "artcraft-launcher" : slug}`;
  const arch = tag.endsWith("-aarch64") ? "aarch64" : "x86_64";
  const isNightlyTag = tag.includes("nightly");
  const fullAppId = isNightlyTag ? `${appId}.nightly` : appId;
  return {
    "org.flatpak.ref": `app/${fullAppId}/${arch}/stable`,
    "org.flatpak.metadata": `[Application]\nname=${fullAppId}\nruntime=org.freedesktop.Platform/${arch}/25.08\n`,
    "org.freedesktop.appstream.appdata": `<components><component><id>${fullAppId}</id></component></components>`,
  };
}

/** A registry serving one image per tag, with labels from `labelsFor`. */
function fakeRegistry(labelsFor = imageLabels): typeof fetch {
  const configs = new Map<string, string>();
  return async (input) => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    if (url.pathname === "/token") return Response.json({ token: "test-pull-token" });
    const manifest = url.pathname.match(/^\/v2\/(.+)\/manifests\/(.+)$/);
    if (manifest) {
      const tag = decodeURIComponent(manifest[2]);
      const config = JSON.stringify({ config: { Labels: labelsFor(manifest[1], tag) } });
      configs.set(sha256(config), config);
      const body = JSON.stringify({
        schemaVersion: 2,
        mediaType: "application/vnd.oci.image.manifest.v1+json",
        config: { mediaType: "application/vnd.oci.image.config.v1+json", digest: sha256(config) },
      });
      return new Response(body, { headers: { "docker-content-digest": sha256(body) } });
    }
    const blob = url.pathname.match(/\/blobs\/(sha256:[a-f0-9]{64})$/);
    const config = blob && configs.get(blob[1]);
    if (config) return new Response(config);
    return new Response("not found", { status: 404 });
  };
}
const originalFetch = globalThis.fetch;
const originalRegistryUrl = process.env.FLATPAK_OCI_REGISTRY_URL;
const originalReadToken = process.env.FLATPAK_OCI_READ_TOKEN;

test.describe("Flatpak OCI Registry Index Protocol", () => {
  test("serves app flatpakref files at their public URLs", async () => {
    const response = await getFlatpakRef(
      new Request("https://getartcraft.com/apps/pdfcraft/pdfcraft-oci.flatpakref"),
      { params: Promise.resolve({ slug: "pdfcraft", filename: "pdfcraft-oci.flatpakref" }) },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/x-flatpak-ref");
    expect(response.headers.get("content-disposition")).toContain('filename="pdfcraft-oci.flatpakref"');
    expect(await response.text()).toContain("Name=ai.storyteller.pdfcraft");
  });

  test("rejects a flatpakref filename that does not match its app slug", async () => {
    const response = await getFlatpakRef(
      new Request("https://getartcraft.com/apps/pdfcraft/other-oci.flatpakref"),
      { params: Promise.resolve({ slug: "pdfcraft", filename: "other-oci.flatpakref" }) },
    );

    expect(response.status).toBe(404);
  });

  test.beforeEach(() => {
    process.env.FLATPAK_OCI_REGISTRY_URL = "https://registry.test";
    delete process.env.FLATPAK_OCI_READ_TOKEN;
    globalThis.fetch = fakeRegistry();
  });

  test.afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalRegistryUrl === undefined) delete process.env.FLATPAK_OCI_REGISTRY_URL;
    else process.env.FLATPAK_OCI_REGISTRY_URL = originalRegistryUrl;
    if (originalReadToken === undefined) delete process.env.FLATPAK_OCI_READ_TOKEN;
    else process.env.FLATPAK_OCI_READ_TOKEN = originalReadToken;
  });

  test("publishes each image's real manifest digest and config labels", async () => {
    const index = await getFlatpakOciIndex();
    expect(index.Registry).toBe("https://registry.test");
    expect(index.Results.length).toBeGreaterThan(0);

    const launcher = index.Results.find((r) => r.Repository === "storytold/craft-launcher");
    expect(launcher).toBeDefined();
    expect(launcher?.Images).toHaveLength(2);
    expect(launcher?.Images[0].Labels["org.flatpak.ref"]).toBe(
      "app/ai.storyteller.artcraft-launcher/x86_64/stable",
    );
    expect(launcher?.Images[0].Tags).toContain("stable-x86_64");

    const studio = index.Results.find((r) => r.Repository === "storytold/artcraft");
    expect(studio?.Images).toHaveLength(2);
    expect(studio?.Images[0].Labels["org.flatpak.ref"]).toBe("app/ai.artcraft.app/x86_64/stable");

    const pdfcraft = index.Results.find((r) => r.Name === "storytold/pdfcraft");
    expect(pdfcraft).toBeDefined();
    expect(pdfcraft?.Repository).toBe("storytold/pdfcraft");
    const pdfcraftX86 = pdfcraft?.Images.find((img) => img.Architecture === "amd64");
    expect(pdfcraftX86?.Labels["org.flatpak.ref"]).toBe("app/ai.storyteller.pdfcraft/x86_64/stable");
    expect(pdfcraftX86?.Digest).toMatch(/^sha256:[a-f0-9]{64}$/);
    // Flatpak resolves the runtime and AppStream catalog from these labels, so they must be the
    // image's own rather than a guess.
    expect(pdfcraftX86?.Labels).toEqual(imageLabels("storytold/pdfcraft", pdfcraftX86?.Tags[0] ?? ""));

    for (const slug of ["craft-anything", "texturecraft", "materialcraft"]) {
      const repo = index.Results.find((r) => r.Repository === `storytold/${slug}`);
      expect(stableImages(repo?.Images)).toHaveLength(2);
      for (const image of repo?.Images ?? []) {
        expect(image.Labels).toEqual(imageLabels(`storytold/${slug}`, image.Tags[0]));
      }
    }
  });

  test("filters by architecture and repository before resolving manifests", async () => {
    const params = new URLSearchParams({ architecture: "amd64", repository: "storytold/pdfcraft" });
    const index = await getFlatpakOciIndex(params);

    expect(index.Results).toHaveLength(1);
    // The catalog's live nightlies add a nightly image beside the stable one.
    expect(stableImages(index.Results[0].Images)).toHaveLength(1);
    expect(index.Results[0].Images.every((image) => image.Architecture === "amd64")).toBe(true);
  });

  test("filters by org.flatpak.ref label", async () => {
    const params = new URLSearchParams({
      "label:org.flatpak.ref": "app/ai.storyteller.pdfcraft/x86_64/stable",
    });
    const index = await getFlatpakOciIndex(params);

    expect(index.Results).toHaveLength(1);
    expect(index.Results[0].Repository).toBe("storytold/pdfcraft");
    expect(index.Results[0].Images).toHaveLength(1);
    expect(index.Results[0].Images[0].Architecture).toBe("amd64");
  });

  test("matches Flatpak's stable query to the architecture-specific GHCR tag", async () => {
    const params = new URLSearchParams({
      architecture: "amd64",
      tag: "stable",
      "label:org.flatpak.ref:exists": "1",
    });
    const index = await getFlatpakOciIndex(params);

    expect(index.Results.length).toBeGreaterThan(0);
    expect(index.Results.every((repo) => repo.Images.every((image) =>
      image.Labels["org.flatpak.ref"].endsWith("/stable"),
    ))).toBe(true);
  });

  test("answers Flatpak's default `latest` tag query for a remote URL without a fragment", async () => {
    const params = new URLSearchParams({
      architecture: "amd64",
      os: "linux",
      tag: "latest",
      "label:org.flatpak.ref:exists": "1",
    });
    const index = await getFlatpakOciIndex(params);

    expect(index.Results.length).toBeGreaterThan(0);
    expect(index.Results.every((repo) => repo.Images.every((image) => image.Architecture === "amd64"))).toBe(true);
  });

  test("reports missing registry tags rather than returning synthetic digests", async () => {
    process.env.FLATPAK_OCI_REGISTRY_URL = "https://missing.registry.test";
    globalThis.fetch = async (input) => {
      const url = new URL(input instanceof Request ? input.url : input.toString());
      if (url.pathname === "/token") return Response.json({ token: "test-pull-token" });
      return new Response("not found", { status: 404 });
    };

    await expect(getFlatpakOciIndex(new URLSearchParams({ repository: "storytold/pdfcraft" })))
      .rejects.toThrow(/release workflow pushed it/);
  });

  test("rejects an image published for a different ref", async () => {
    // A separate registry keeps the index's image cache from answering.
    process.env.FLATPAK_OCI_REGISTRY_URL = "https://wrong-ref.registry.test";
    globalThis.fetch = fakeRegistry((repo, tag) => ({
      ...imageLabels(repo, tag),
      "org.flatpak.ref": "app/ai.storyteller.photocraft/x86_64/stable",
    }));

    await expect(getFlatpakOciIndex(new URLSearchParams({ repository: "storytold/pdfcraft" })))
      .rejects.toThrow(/not app\/ai\.storyteller\.pdfcraft/);
  });

  test("rejects an image config that does not match its digest", async () => {
    process.env.FLATPAK_OCI_REGISTRY_URL = "https://corrupt.registry.test";
    const registry = fakeRegistry();
    globalThis.fetch = async (input, init) => {
      const response = await registry(input, init);
      const url = input instanceof Request ? input.url : input.toString();
      return url.includes("/blobs/") ? new Response(`${await response.text()} `) : response;
    };

    await expect(getFlatpakOciIndex(new URLSearchParams({ repository: "storytold/pdfcraft" })))
      .rejects.toThrow(/does not match its digest/);
  });

  test("lists expected app IDs from the catalog without querying GHCR", () => {
    globalThis.fetch = async () => {
      throw new Error("the app list should not query GHCR");
    };

    expect(getFlatpakOciAppIds()).toContain("ai.storyteller.artcraft-launcher");
    expect(getFlatpakOciAppIds()).toContain("ai.storyteller.pdfcraft");
  });

  test("index routes preserve query filters and declare Netlify query variation", async () => {
    const staticResponse = await getStaticIndex(
      new Request("https://getartcraft.com/index/static?architecture=arm64"),
    );
    expect(staticResponse.status).toBe(200);
    expect(staticResponse.headers.get("netlify-vary")).toBe("query");
    const staticIndex = await staticResponse.json();
    const staticImages = staticIndex.Results.flatMap((repo: { Images: { Architecture: string }[] }) => repo.Images);
    expect(staticImages.length).toBeGreaterThan(0);
    expect(staticImages.every((image: { Architecture: string }) => image.Architecture === "arm64")).toBe(true);

    const dynamicResponse = await getDynamicIndex(
      new Request("https://getartcraft.com/index/dynamic?architecture=amd64"),
    );
    expect(dynamicResponse.status).toBe(200);
    expect(dynamicResponse.headers.get("netlify-vary")).toBe("query");
    const dynamicIndex = await dynamicResponse.json();
    const dynamicImages = dynamicIndex.Results.flatMap((repo: { Images: { Architecture: string }[] }) => repo.Images);
    expect(dynamicImages.length).toBeGreaterThan(0);
    expect(dynamicImages.every((image: { Architecture: string }) => image.Architecture === "amd64")).toBe(true);
  });

  test("serves nightly flatpakref and OCI index entries when configured", async () => {
    const response = await getFlatpakRef(
      new Request("https://getartcraft.com/apps/pdfcraft/pdfcraft-nightly-oci.flatpakref"),
      { params: Promise.resolve({ slug: "pdfcraft", filename: "pdfcraft-nightly-oci.flatpakref" }) },
    );
    expect(response.status).toBe(200);
    const refText = await response.text();
    expect(refText).toContain("Name=ai.storyteller.pdfcraft.nightly");
    expect(refText).toContain("Title=PdfCraft Nightly");

    CRAFT_NIGHTLY_RELEASES.photocraft = {
      tag: "nightly-20261123-abcdef",
      version: "0.24.0~nightly.20261123",
      flatpak: true,
    };
    try {
      expect(getFlatpakOciAppIds()).toContain("ai.storyteller.photocraft.nightly");
      const index = await getFlatpakOciIndex(new URLSearchParams({ repository: "storytold/photocraft" }));
      expect(index.Results).toHaveLength(1);
      expect(index.Results[0].Images).toHaveLength(4);
      const nightlyImg = index.Results[0].Images.find(
        (img) => img.Labels["org.flatpak.ref"] === "app/ai.storyteller.photocraft.nightly/x86_64/stable",
      );
      expect(nightlyImg).toBeDefined();
      expect(nightlyImg?.Tags).toContain("nightly-x86_64");

      const digests = await getFlatpakOciImageDigests("storytold/photocraft");
      expect(digests).toHaveLength(4);
    } finally {
      delete CRAFT_NIGHTLY_RELEASES.photocraft;
    }
  });

  test("excludes missing nightly tags without failing stable digest or index resolution", async () => {
    process.env.FLATPAK_OCI_REGISTRY_URL = "https://partial-nightly.registry.test";
    const baseRegistry = fakeRegistry();
    globalThis.fetch = async (input, init) => {
      const pathname = new URL(input instanceof Request ? input.url : input.toString()).pathname;
      if (pathname.includes("/manifests/") && pathname.includes("nightly")) {
        return new Response("not found", { status: 404 });
      }
      return baseRegistry(input, init);
    };

    CRAFT_NIGHTLY_RELEASES.photocraft = {
      tag: "nightly-20261123-abcdef",
      version: "0.24.0~nightly.20261123",
      flatpak: true,
    };
    try {
      const digests = await getFlatpakOciImageDigests("storytold/photocraft");
      expect(digests).toHaveLength(2);

      const index = await getFlatpakOciIndex(new URLSearchParams({ repository: "storytold/photocraft" }));
      expect(index.Results).toHaveLength(1);
      expect(index.Results[0].Images).toHaveLength(2);
      expect(index.Results[0].Images.every((img) => img.Tags[1].startsWith("stable-"))).toBe(true);
    } finally {
      delete CRAFT_NIGHTLY_RELEASES.photocraft;
    }
  });
});

/** The catalog's live nightlies add `<app>.nightly` images; count only the stable app's images. */
function stableImages<T extends { Labels: Record<string, string> }>(images: T[] | undefined): T[] {
  return (images ?? []).filter((image) => !image.Labels["org.flatpak.ref"]?.split("/")[1]?.endsWith(".nightly"));
}

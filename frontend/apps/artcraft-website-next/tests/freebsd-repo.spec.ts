import { expect, test } from "@playwright/test";
import releases from "../src/lib/craft-freebsd-assets.json";

test("the setup page links the preferred published file for each architecture", async ({ request }) => {
  const page = await request.get("/freebsd");
  expect(page.ok()).toBeTruthy();
  const html = await page.text();
  expect(html).toContain("pkg install photocraft");
  for (const [release, files] of Object.entries(releases)) {
    const [slug, tag] = release.split("@");
    for (const arch of ["x86_64", "aarch64"]) {
      const builds = files.filter((name) => name.includes(`-freebsd-${arch}.`));
      const name = builds.find((file) => file.endsWith(".pkg")) ?? builds[0];
      if (!name) continue;
      const repo = slug === "artcraft-launcher" ? "craft-launcher" : slug;
      expect(html).toContain(`https://github.com/storytold/${repo}/releases/download/${tag}/${name}`);
    }
  }
  const config = await request.get("/freebsd-setup/ArtCraft.conf");
  expect(await config.text()).toContain('signature_type: "pubkey"');
  expect(await config.text()).toContain('/pkg/${ABI}');
});

test("pkg resolves signed catalogs by ABI and versioned release assets", async ({ request }) => {
  async function location(path: string) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(302);
    return response.headers().location;
  }
  for (const abi of ["FreeBSD:15:amd64", "FreeBSD:15:aarch64"]) {
    expect(await location(`/pkg/${abi}/data.pkg`)).toBe(
      `https://raw.githubusercontent.com/storytold/artcraft-services/freebsd-pkg/${abi}/data.pkg`,
    );
  }
  const file = "artcraft-launcher-0.20.8-freebsd-x86_64.pkg";
  const path = `/All/artcraft-launcher/v0.20.8/${file}`;
  expect(await location(`/pkg/FreeBSD:15:amd64${path}`)).toBe(
    `https://github.com/storytold/craft-launcher/releases/download/v0.20.8/${file}`,
  );
  for (const invalid of [`FreeBSD:15:aarch64${path}`, "FreeBSD:14:amd64/data.pkg", "FreeBSD:15:amd64/All/unknown/v1.0.0/unknown-1.0.0-freebsd-x86_64.pkg"]) {
    expect((await request.get(`/pkg/${invalid}`, { maxRedirects: 0 })).status()).toBe(404);
  }
});

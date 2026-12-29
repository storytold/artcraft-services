import type { NextConfig } from "next";

const isStaticExport = process.env.NEXT_STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isStaticExport && { output: "export" }),
  reactStrictMode: true,
  // Share previews must work from the raw <head>, even for an unknown crawler
  // or curl. Wait for generateMetadata instead of streaming it into the body.
  // Media lookups have a five-second timeout; static marketing pages do not
  // perform that lookup. https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots
  htmlLimitedBots: /.*/,
  // Pin the project root: the repo has lockfiles both here and in the Nx
  // workspace above, and letting Next guess picks the wrong one (breaks
  // output file tracing on serverless deploys).
  turbopack: { root: __dirname },
  outputFileTracingRoot: __dirname,
  ...(!isStaticExport && {
    // Production static exports use public/_headers on Cloudflare.
    async headers() {
      return [
        ...["/launcher-catalog.toml", "/launcher-catalog.toml.sig", "/launcher-announcements.toml", "/launcher-announcements.toml.sig"].map((source) => ({
          source,
          headers: [
            { key: "Access-Control-Allow-Origin", value: "*" },
            { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
            { key: "Content-Type", value: source.endsWith(".sig")
              ? "text/plain; charset=utf-8" : "application/toml; charset=utf-8" },
          ],
        })),
        {
          source: "/launcher-app-icons/:path*",
          headers: [
            { key: "Access-Control-Allow-Origin", value: "*" },
            { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          ],
        },
        {
          source: "/launcher-nightly-icons/:name.png",
          headers: [
            { key: "Access-Control-Allow-Origin", value: "*" },
            { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          ],
        },
        ...["/launcher-nightly-icons/SOURCES.json", "/launcher-nightly-icons/ATTRIBUTION.md", "/launcher-nightly-icons/LICENSE-:name.txt"].map((source) => ({
          source,
          headers: [
            { key: "Access-Control-Allow-Origin", value: "*" },
            { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          ],
        })),
        {
          source: "/launcher-screenshots/:path*",
          headers: [
            { key: "Access-Control-Allow-Origin", value: "*" },
            { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
          ],
        },
      ];
    },
    async redirects() {
      return [
        // Legacy Stripe return paths from the Vite site; checkout now lives in
        // the webapp, which serves the canonical slash forms.
        ...["checkout_success", "checkout_cancel", "portal_closed"].map(
          (route) => ({
            source: `/${route}`,
            destination: `https://app.getartcraft.com/checkout/${
              route === "checkout_success" ? "success" : "cancel"
            }`,
            permanent: false,
          }),
        ),
        // LoopCraft is no longer offered: its old page and share images go to
        // the Crafting Apps index.
        {
          source: "/apps/loopcraft",
          destination: "/apps",
          permanent: true,
        },
        {
          source: "/images/apps/loopcraft/:file",
          destination: "/apps",
          permanent: true,
        },
        // DrawCraft was renamed VectorCraft; the Crafting Apps READMEs still
        // link the old page.
        {
          source: "/apps/drawcraft",
          destination: "/apps/vectorcraft",
          permanent: true,
        },
        // PrintCraft was renamed PdfCraft. Old page links and share images
        // (cached by social sites) follow it.
        {
          source: "/apps/printcraft",
          destination: "/apps/pdfcraft",
          permanent: true,
        },
        {
          source: "/images/apps/printcraft/:file",
          destination: "/images/apps/pdfcraft/:file",
          permanent: true,
        },
        // Legacy share-link form (`/media?media=<token>`) from the Vite site;
        // the canonical route is /media/<token>. Mirrored in the Worker so
        // the edge answers it in static exports.
        {
          source: "/media",
          has: [{ type: "query", key: "media", value: "(?<token>.+)" }],
          destination: "/media/:token",
          permanent: true,
        },
      ];
    },
  }),
};

export default nextConfig;

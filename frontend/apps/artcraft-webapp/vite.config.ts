/// <reference types='vitest' />
import { once } from 'node:events';
import type { ReadableStream } from 'node:stream/web';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';
import { nxViteTsPaths } from '@nx/vite/plugins/nx-tsconfig-paths.plugin';

// Dev-only CDN proxy. Media assets (splats, GLBs, images) are fetched with
// fetch(), but the CDNs only send CORS headers for the production origin —
// not localhost. The web adapter's fetchAsset rewrites absolute CDN URLs to
// `/__cdn/<host>/<path>` in DEV; this middleware forwards them server-side
// (no browser CORS) to whatever host is embedded in the path.
//
// NB: This must be a middleware, not a `server.proxy` entry. The previous
// proxy config used a `router` option to pick the target host from the path,
// but `router` is an http-proxy-middleware feature — Vite's http-proxy
// silently ignores it, so every request went to the hardcoded default target
// and any asset on a different host (e.g. the dev R2 bucket) came back 403.
//
// Only the asset hosts the app actually loads from may be proxied; the dev
// server would otherwise fetch any host (including private addresses) on
// behalf of whoever can reach it.
const CDN_HOST_SUFFIXES = [
  'fakeyou.com',
  'storyteller.ai',
  'getartcraft.com',
  'artcraft.ai',
  'r2.dev',
  'storage.googleapis.com',
];
const CDN_PROXY_TIMEOUT_MS = 5 * 60_000;

function isAllowedCdnUrl(url: URL): boolean {
  return (
    url.protocol === 'https:' &&
    !url.username && !url.password && !url.port &&
    CDN_HOST_SUFFIXES.some(
      (suffix) => url.hostname === suffix || url.hostname.endsWith(`.${suffix}`),
    )
  );
}

const CDN_MAX_REDIRECTS = 5;
async function fetchCdnAsset(url: URL, request: RequestInit): Promise<Response> {
  for (let hops = 0; ; hops++) {
    if (!isAllowedCdnUrl(url)) throw new Error('CDN destination is not allowed');
    const reply = await fetch(url, { ...request, redirect: 'manual' });
    if (![301, 302, 303, 307, 308].includes(reply.status)) return reply;

    const location = reply.headers.get('location');
    await reply.body?.cancel();
    if (!location || hops >= CDN_MAX_REDIRECTS) throw new Error('Invalid CDN redirect');
    url = new URL(location, url);
  }
}

function cdnProxyPlugin() {
  return {
    name: 'cdn-proxy',
    configureServer(server: {
      middlewares: {
        use: (
          route: string,
          handler: (
            req: import('http').IncomingMessage,
            res: import('http').ServerResponse,
          ) => void,
        ) => void;
      };
    }) {
      server.middlewares.use('/__cdn', async (req, res) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const controller = new AbortController();
        const abort = () => controller.abort();
        try {
          // Connect strips the `/__cdn` mount prefix from req.url.
          const match = (req.url ?? '').match(/^\/([^/?]+)(\/[^?]*)?(\?.*)?$/);
          if (!match) {
            res.statusCode = 400;
            res.end('Bad /__cdn path; expected /__cdn/<host>/<path>');
            return;
          }
          const [, host, assetPath = '/', query = ''] = match;
          // Only a bare hostname: no userinfo or port.
          if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(host)) {
            res.statusCode = 400;
            res.end('Bad /__cdn host');
            return;
          }
          const url = new URL(`https://${host}${assetPath}${query}`);
          if (!isAllowedCdnUrl(url)) {
            res.statusCode = 403;
            res.end('Host not allowed through /__cdn');
            return;
          }
          // Bound the full transfer, not just the time to response headers.
          timer = setTimeout(abort, CDN_PROXY_TIMEOUT_MS);
          res.once('close', abort);
          const upstream = await fetchCdnAsset(url, {
            method: req.method === 'HEAD' ? 'HEAD' : 'GET',
            headers: {
              'accept-encoding': 'identity',
              ...(req.headers.range ? { range: String(req.headers.range) } : {}),
            },
            signal: controller.signal,
          });
          res.statusCode = upstream.status;
          for (const header of [
            'content-type',
            'content-length',
            'accept-ranges',
            'content-range',
            'etag',
            'cache-control',
          ]) {
            // Fetch exposes decoded bytes, so a compressed wire length is not appropriate.
            const encoding = upstream.headers.get('content-encoding')?.toLowerCase();
            if (header === 'content-length' && encoding && encoding !== 'identity') continue;
            const value = upstream.headers.get(header);
            if (value) res.setHeader(header, value);
          }
          // The upstream bytes are served from the app's own origin, so they
          // must never run as an active document here: an HTML or SVG
          // response opened directly would otherwise get script access to
          // the app's storage and session. Assets loaded via fetch()/<img>
          // are unaffected by these headers.
          res.setHeader('content-security-policy', "sandbox; default-src 'none'");
          res.setHeader('x-content-type-options', 'nosniff');
          res.setHeader('content-disposition', 'attachment');
          // Not stream.pipeline: it destroys `res` when the upstream body
          // fails, so a failure before the first chunk could not become a
          // 502 below. Headers are only committed by the first write.
          if (upstream.body) {
            for await (const chunk of upstream.body as ReadableStream<Uint8Array>) {
              if (!res.write(chunk)) {
                // Rejects on abort (timeout or client close) or a response error.
                await once(res, 'drain', { signal: controller.signal });
              }
            }
          }
          res.end();
          // end() can return with bytes still queued; keep the deadline (and
          // client-close abort) active until they are flushed.
          if (!res.writableFinished) {
            await once(res, 'finish', { signal: controller.signal });
          }
        } catch (error) {
          if (res.destroyed) return;
          if (res.headersSent || res.writableEnded) {
            res.destroy();
          } else {
            // Drop the upstream headers copied above (content-length would
            // misframe this body, cache-control could cache the error).
            for (const name of res.getHeaderNames()) res.removeHeader(name);
            res.statusCode = 502;
            res.setHeader('content-type', 'text/plain; charset=utf-8');
            res.setHeader('cache-control', 'no-store');
            res.end(`CDN proxy error: ${error}`);
          }
        } finally {
          clearTimeout(timer);
          res.off('close', abort);
        }
      });
    },
  };
}

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/artcraft-webapp',
  server:{
    port: 4201,
    host: 'localhost',
    proxy: {
      // Forward API calls to production API to avoid CORS during local dev
      '/v1': {
        target: 'https://api.storyteller.ai',
        changeOrigin: true,
        secure: true,
        headers: {
          Origin: 'https://api.storyteller.ai',
        },
      },
      // NB: `/__cdn` asset proxying lives in `cdnProxyPlugin` above — it
      // needs per-request host routing, which `server.proxy` can't do.
    },
  },
  preview:{
    port: 4301,
    host: 'localhost',
  },
  plugins: [cdnProxyPlugin(), nxViteTsPaths(), react(), wasm(), topLevelAwait()],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    }
  },
}));

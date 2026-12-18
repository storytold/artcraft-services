const portalRoutes = new Map([
  ["/auth/craft", ["GET"]],
  ["/auth/craft/start", ["POST"]],
  ["/auth/craft/callback", ["GET"]],
  ["/auth/craft/google/callback", ["GET"]],
  ["/auth/craft/confirm", ["GET", "POST"]],
  ["/auth/craft/logout", ["POST"]],
]);
const portalCookies = new Set([
  "__Host-craft-browser", "__Host-craft-legacy-google", "__Host-craft-sign-in", "__Host-craft-session",
]);
const privateApiGroups = new Set(["internal", "moderation", "dev", "webhooks"]);
const forwarded = /^(cf-.*|forwarded|host|true-client-ip|x-forwarded-.*|x-real-ip|connection|keep-alive|te|trailer|transfer-encoding|upgrade|proxy-.*)$/i;
const noStore = "private, no-store, no-transform";

function refuse(status, extra = {}) {
  return new Response(null, { status, headers: { "Cache-Control": noStore, ...extra } });
}

function httpsOrigin(value) {
  const url = typeof value === "string" ? URL.parse(value) : null;
  return url?.protocol === "https:" && url.origin === value ? url : null;
}

function requestHeaders(source, app, ip, portal) {
  const headers = new Headers();
  const hopHeaders = source.get("connection")?.toLowerCase().split(",").map(header => header.trim()) ?? [];
  for (const [name, value] of source) {
    if (!forwarded.test(name) && !hopHeaders.includes(name)) headers.set(name, value);
  }
  if (portal) {
    headers.delete("authorization");
    const cookies = (headers.get("cookie") ?? "").split(";").map(part => part.trim())
      .filter(part => portalCookies.has(part.split("=", 1)[0]));
    if (cookies.length) headers.set("cookie", cookies.join("; "));
    else headers.delete("cookie");
  }
  headers.set("X-Forwarded-For", ip);
  headers.set("X-Forwarded-Host", app.host);
  headers.set("X-Forwarded-Proto", "https");
  return headers;
}

export default {
  async fetch(request, env) {
    const incoming = new URL(request.url);
    const app = httpsOrigin(env.STAGING_APP_ORIGIN);
    if (!app || app.port || !app.hostname.split(/[.-]/).includes("staging") || incoming.origin !== app.origin) return refuse(404);
    const path = incoming.pathname;
    const portal = path === "/auth/craft" || path.startsWith("/auth/craft/");
    const api = path === "/v1" || path.startsWith("/v1/");
    if (!portal && !api) return env.ASSETS.fetch(request);
    if (/\/\/|%25|%2f|%5c/i.test(path)) return refuse(404);

    const group = path.split("/")[2];
    if (api && (!/^[a-z][a-z0-9_]*$/.test(group ?? "") || privateApiGroups.has(group))) return refuse(404);
    if (portal && !portalRoutes.get(path)?.includes(request.method)) return refuse(404);
    if (portal && request.method === "POST" && request.headers.get("origin") !== app.origin) return refuse(403);

    const binding = portal ? env.CRAFT_PORTAL : env.ARTCRAFT_GATEWAY;
    const origin = httpsOrigin(portal ? env.CRAFT_PORTAL_ORIGIN : env.GATEWAY_ORIGIN);
    if (!origin || origin.origin === app.origin || typeof binding?.fetch !== "function") return refuse(503);
    const ip = request.headers.get("cf-connecting-ip");
    if (!ip || !/^[0-9a-f:.]{3,45}$/i.test(ip)) return refuse(403);
    try {
      if (portal) {
        const limit = path === "/auth/craft/start" ? env.PORTAL_START_LIMIT : env.PORTAL_BROWSER_LIMIT;
        if (typeof limit?.limit !== "function") return refuse(503);
        if ((await limit.limit({ key: ip })).success !== true) return refuse(429, { "Retry-After": "60" });
        const length = request.headers.get("content-length");
        if (length !== null && (!/^\d+$/.test(length) || Number(length) > 8192)) return refuse(413);
      }

      const upstream = new URL(origin.href);
      upstream.pathname = path;
      upstream.search = incoming.search;
      const forwardedRequest = new Request(new Request(upstream, request), {
        headers: requestHeaders(request.headers, app, ip, portal), redirect: "manual", cache: "no-store",
        ...(portal && { signal: AbortSignal.timeout(30_000) }),
      });
      const result = await binding.fetch(forwardedRequest);
      const reply = new Response(result.body, result);
      reply.headers.set("Cache-Control", noStore);
      const location = reply.headers.get("location");
      if (location) {
        const destination = new URL(location, incoming);
        if (destination.protocol !== "https:" || destination.username || destination.password) return refuse(502);
        if (destination.origin === origin.origin) {
          reply.headers.set("Location", app.origin + destination.pathname + destination.search + destination.hash);
        }
      }
      return reply;
    } catch {
      return refuse(503);
    }
  },
};

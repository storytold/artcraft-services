import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./staging.mjs";

const app = "https://app-staging.craft.ing";
const portal = "https://portal.internal.example:8443";
const gateway = "https://gateway.internal.example:8443";
const fixtureIp = "192.0.2.42";
const session = "__Host-craft-session=fixture";

function setup() {
  const calls = [];
  const binding = name => ({ async fetch(request) {
    calls.push({ name, request });
    if (name === "portal") {
      const headers = new Headers({ Location: "/auth/craft/confirm", "Content-Security-Policy": "default-src 'none'" });
      headers.append("Set-Cookie", "__Host-craft-browser=; Max-Age=0; Secure; HttpOnly; Path=/");
      headers.append("Set-Cookie", session + "; Secure; HttpOnly; Path=/");
      return new Response(null, { status: 303, headers });
    }
    return Response.json({ success: true }, { headers: { "Cache-Control": "public, max-age=60" } });
  } });
  const limit = name => ({ async limit(input) { calls.push({ name, input }); return { success: true }; } });
  const env = {
    STAGING_APP_ORIGIN: app, CRAFT_PORTAL_ORIGIN: portal, GATEWAY_ORIGIN: gateway,
    CRAFT_PORTAL: binding("portal"), ARTCRAFT_GATEWAY: binding("gateway"), ASSETS: binding("assets"),
    PORTAL_START_LIMIT: limit("start-limit"), PORTAL_BROWSER_LIMIT: limit("browser-limit"),
  };
  return {
    env, calls,
    request: (path, options = {}) => worker.fetch(new Request(app + path, {
      ...options, headers: { "cf-connecting-ip": fixtureIp, ...options.headers },
    }), env),
  };
}

test("keeps account-link redirects and host-only cookies on the staging app hostname", async () => {
  const { calls, request } = setup();
  const response = await request("/auth/craft/start", {
    method: "POST",
    body: "action=connect",
    headers: {
      Origin: app, "Content-Type": "application/x-www-form-urlencoded",
      Cookie: "session=legacy; " + session + "; __Host-craft-browser=browser-flow",
      Authorization: "Bearer unrelated", "X-Forwarded-For": "192.0.2.99", "CF-Access-Jwt-Assertion": "unrelated",
    },
  });
  assert.deepEqual(calls[0], { name: "start-limit", input: { key: fixtureIp } });
  assert.equal(calls[1].name, "portal");
  const forwarded = calls[1].request;
  assert.equal(forwarded.url, portal + "/auth/craft/start");
  assert.equal(forwarded.redirect, "manual");
  assert.equal(await forwarded.text(), "action=connect");
  assert.equal(forwarded.headers.get("origin"), app);
  assert.equal(forwarded.headers.get("cookie"), session + "; __Host-craft-browser=browser-flow");
  assert.equal(forwarded.headers.get("x-forwarded-for"), fixtureIp);
  assert.equal(forwarded.headers.get("authorization"), null);
  assert.equal(forwarded.headers.get("cf-access-jwt-assertion"), null);
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/auth/craft/confirm");
  assert.equal(response.headers.getSetCookie().length, 2);
  assert.equal(response.headers.get("content-security-policy"), "default-src 'none'");
  assert.match(response.headers.get("cache-control"), /no-store/);
});

test("routes browser API and desktop requests to the gateway and keeps ordinary navigation on assets", async () => {
  const { calls, request } = setup();
  for (const path of ["/v1/session", "/v1/login_challenges/review?login_id=fixture"]) {
    const response = await request(path, { headers: { Cookie: session + "; session=legacy" } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /no-store/);
  }
  await request("/login/desktop");
  assert.deepEqual(calls.map(({ name }) => name), ["gateway", "gateway", "assets"]);
  assert.equal(calls[0].request.url, gateway + "/v1/session");
  assert.equal(calls[0].request.headers.get("cookie"), session + "; session=legacy");
  assert.equal(calls[1].request.url, gateway + "/v1/login_challenges/review?login_id=fixture");
});

test("keeps native proof, staff, and webhook routes outside browser ingress", async () => {
  const { calls, request } = setup();
  for (const path of ["/v1/internal/craft-identity/account-status", "/v1/moderation/users",
    "/v1/dev/fixture", "/v1/webhooks/fixture", "/auth/craft/private"]) {
    assert.equal((await request(path)).status, 404);
  }
  assert.deepEqual(calls, []);
});

test("fails closed on foreign origins, oversized forms, denied rate limits, and unavailable bindings", async () => {
  const { calls, env, request } = setup();
  assert.equal((await worker.fetch(new Request("https://app.getartcraft.com/auth/craft"), env)).status, 404);
  assert.equal((await request("/auth/craft/start", { method: "POST", headers: { Origin: "https://other.example" } })).status, 403);
  assert.equal((await request("/auth/craft/start", { method: "POST", headers: { Origin: app, "Content-Length": "8193" } })).status, 413);
  env.PORTAL_BROWSER_LIMIT = { limit: async () => ({ success: false }) };
  assert.equal((await request("/auth/craft")).status, 429);
  delete env.ARTCRAFT_GATEWAY;
  assert.equal((await request("/v1/session")).status, 503);
  assert.deepEqual(calls.map(({ name }) => name), ["start-limit"]);
});

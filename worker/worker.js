// Follow Up Cust: pelayan token Google (Cloudflare Worker, pelan percuma).
// Tujuan: simpan GOOGLE_CLIENT_SECRET di luar app (app di GitHub Pages terbuka kepada semua),
// supaya app boleh dapat refresh token ("kunci kekal") dan minta token akses baru tanpa tetingkap Google.
// Worker TIDAK menyimpan apa-apa: tiada data customer, tiada token. Ia hanya meneruskan permintaan ke Google.
//
// Tetapan (Cloudflare > Worker > Settings > Variables and Secrets):
//   GOOGLE_CLIENT_ID      (Text)    : OAuth Client ID yang sama dengan config.js
//   GOOGLE_CLIENT_SECRET  (Secret)  : client secret OAuth Client yang sama
//   ALLOWED_ORIGINS       (Text)    : https://mohdridzuan87.github.io,https://follow-up-customer.mohdridzuanjasni.workers.dev   (asingkan dengan koma)
//
// Laluan:
//   POST /exchange  { code }           -> { access_token, expires_in, refresh_token }
//   POST /refresh   { refresh_token }  -> { access_token, expires_in }
//   POST /revoke    { token }          -> { ok: true }
//   GET  /          -> { ok: true }    (semak Worker hidup)

const GOOGLE_TOKEN = "https://oauth2.googleapis.com/token";
const GOOGLE_REVOKE = "https://oauth2.googleapis.com/revoke";

function cors(origin, env) {
  const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = origin && (allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  return ok ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", "Vary": "Origin" } : null;
}

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });

async function google(url, params) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  let body = {};
  try { body = await r.json(); } catch (e) {}
  return { status: r.status, body };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const h = cors(origin, env);
    if (request.method === "OPTIONS") return h ? new Response(null, { status: 204, headers: h }) : new Response(null, { status: 403 });
    const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
    if (request.method === "GET" && path === "/") return json({ ok: true, app: "Follow Up Cust token server", configured: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) }, 200, h || {});
    if (!h) return json({ error: "origin_not_allowed" }, 403, {});
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, h);
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return json({ error: "server_not_configured" }, 500, h);

    let input = {};
    try { input = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400, h); }
    const base = { client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET };

    if (path === "/exchange") {
      if (!input.code) return json({ error: "missing_code" }, 400, h);
      // GIS popup code flow: redirect_uri mesti "postmessage".
      const g = await google(GOOGLE_TOKEN, { ...base, grant_type: "authorization_code", code: input.code, redirect_uri: "postmessage" });
      if (g.status !== 200) return json({ error: g.body.error || "exchange_failed", detail: g.body.error_description || "" }, g.status === 400 ? 400 : 502, h);
      return json({ access_token: g.body.access_token, expires_in: g.body.expires_in, refresh_token: g.body.refresh_token || "", scope: g.body.scope || "" }, 200, h);
    }
    if (path === "/refresh") {
      if (!input.refresh_token) return json({ error: "missing_refresh_token" }, 400, h);
      const g = await google(GOOGLE_TOKEN, { ...base, grant_type: "refresh_token", refresh_token: input.refresh_token });
      // invalid_grant = kunci kekal dibatalkan/tamat: app akan minta login semula.
      if (g.status !== 200) return json({ error: g.body.error || "refresh_failed" }, g.status === 400 ? 400 : 502, h);
      return json({ access_token: g.body.access_token, expires_in: g.body.expires_in }, 200, h);
    }
    if (path === "/revoke") {
      if (input.token) await google(GOOGLE_REVOKE, { token: input.token });
      return json({ ok: true }, 200, h);
    }
    return json({ error: "not_found" }, 404, h);
  }
};

// Follow Up Cust: pelayan notifikasi push (Cloudflare Worker, pelan percuma).
// Tujuan: hantar peringatan renewal roadtax/insurans dan birthday ke phone walaupun app TIDAK dibuka
// (termasuk iPhone), melalui Web Push (RFC 8030, VAPID RFC 8292, penyulitan RFC 8291).
//
// Apa yang disimpan dalam KV (akaun Cloudflare Wan sendiri): kunci VAPID Worker, alamat langganan push phone,
// dan senarai peringatan (nama customer, kereta, tarikh) yang dihantar oleh app. Tiada IC, telefon, emel atau alamat.
//
// Tetapan Cloudflare (tiada pemboleh ubah/secret diperlukan; kunci VAPID dijana sendiri oleh Worker):
//   KV namespace binding : FUC_KV
//   Cron Trigger         : 30 * * * *   (setiap 60 minit, pada minit :30)
//
// Laluan:
//   GET  /        -> { ok, configured }
//   GET  /vapid   -> { publicKey }                       (kunci awam untuk langganan push)
//   POST /sub     { subscription, min, tz, items }        (daftar/kemas kini peringatan; min = minit sejak tengah malam, lalai 570 = 09:30)
//   POST /unsub   { endpoint }                            (padam langganan)
//   POST /test    { endpoint }                            (hantar satu notifikasi ujian sekarang)

const SUBJECT = "https://mohdridzuan87.github.io/Follow-Up-Customer/";
const ALLOWED = ["https://mohdridzuan87.github.io", "https://follow-up-customer.mohdridzuanjasni.workers.dev"];
const MAX_ITEMS = 4000;
const GAP_MIN = 360;   // peringatan dihantar 2 kali sehari: kali kedua 6 jam selepas kali pertama
const LAST_MIN = 1290; // kali kedua tidak lewat dari 21:30
const enc = new TextEncoder();

// ---------- base64url ----------
export const b64u = (buf) => {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
export const unb64u = (s) => {
  s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "=";
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const concat = (...a) => { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let p = 0; for (const y of a) { o.set(y, p); p += y.length; } return o; };

// ---------- CORS ----------
function cors(origin) {
  const ok = origin && (ALLOWED.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  return ok ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", "Vary": "Origin" } : null;
}
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });

// ---------- VAPID ----------
async function getVapid(env) {
  let v = await env.FUC_KV.get("vapid", "json");
  if (v && v.priv && v.pub) return v;
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  v = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) };
  await env.FUC_KV.put("vapid", JSON.stringify(v));
  return v;
}
async function vapidHeader(endpoint, v) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT })));
  const key = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${v.pub}`;
}

// ---------- Penyulitan RFC 8291 (aes128gcm) ----------
const hkdf = async (salt, ikm, info, len) => {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
};
// opts.asKeyPair dan opts.salt hanya untuk ujian (vektor RFC); biasanya dijana rawak.
export async function encryptPayload(plain, uaPublicB64, authB64, opts = {}) {
  const uaPub = unb64u(uaPublicB64), auth = unb64u(authB64);
  const asKP = opts.asKeyPair || await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", asKP.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asKP.privateKey, 256));
  const salt = opts.salt || crypto.getRandomValues(new Uint8Array(16));
  const ikm = await hkdf(auth, ecdh, concat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, concat(plain, new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 0x10, 0]); // 4096
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

// ---------- Hantar push ----------
async function sendPush(sub, message, v) {
  const body = await encryptPayload(enc.encode(JSON.stringify(message)), sub.keys.p256dh, sub.keys.auth);
  return fetch(sub.endpoint, {
    method: "POST",
    headers: { "Authorization": await vapidHeader(sub.endpoint, v), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", "TTL": "86400", "Urgency": "high" },
    body
  });
}
const idOf = async (endpoint) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(endpoint)));
const validSub = (s) => s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.keys && typeof s.keys.p256dh === "string" && typeof s.keys.auth === "string";
const localParts = (tzMin, now) => {
  const d = new Date(now + tzMin * 60000);
  return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
};

// ---------- Cron: hantar peringatan yang sampai masa ----------
export async function runDue(env, now = Date.now(), send = sendPush) {
  const v = await getVapid(env), stats = { subs: 0, sent: 0, removed: 0 };
  let cursor;
  do {
    const page = await env.FUC_KV.list({ prefix: "s:", cursor });
    cursor = page.list_complete ? undefined : page.cursor;
    for (const k of page.keys) {
      const rec = await env.FUC_KV.get(k.name, "json"); if (!rec || !validSub(rec.sub)) continue;
      stats.subs++;
      const { date, min: nowMin } = localParts(rec.tz || 0, now);
      const m1 = rec.min != null ? rec.min : (rec.hour || 9) * 60; // rekod lama simpan "hour"
      if (nowMin < m1) continue;
      const m2 = Math.min(m1 + GAP_MIN, LAST_MIN), two = m2 > m1 && nowMin >= m2;
      const sent = rec.sent || {};
      let dirty = false;
      for (const it of rec.items || []) {
        if (it.notifyOn !== date) continue;
        const done1 = sent[it.key] === date, done2 = sent[it.key + "#2"] === date;
        const stage = !done1 ? 1 : (two && !done2 ? 2 : 0);
        if (!stage) continue;
        const r = await send(rec.sub, { title: it.title, body: it.body, tag: stage === 2 ? it.key + ":2" : it.key, url: it.url || "./" }, v).catch(() => null);
        if (r && (r.status === 404 || r.status === 410)) { await env.FUC_KV.delete(k.name); stats.removed++; dirty = false; break; }
        if (r && r.status >= 200 && r.status < 300) { if (stage === 1) sent[it.key] = date; if (stage === 2 || two) sent[it.key + "#2"] = date; stats.sent++; dirty = true; }
      }
      if (dirty) {
        for (const key in sent) if (sent[key] < date.slice(0, 4) + "-01-01") delete sent[key];
        rec.sent = sent; await env.FUC_KV.put(k.name, JSON.stringify(rec));
      }
    }
  } while (cursor);
  return stats;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const h = cors(origin);
    if (request.method === "OPTIONS") return h ? new Response(null, { status: 204, headers: h }) : new Response(null, { status: 403 });
    const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
    if (!env.FUC_KV) return json({ error: "kv_not_bound", hint: "Tambah KV binding bernama FUC_KV" }, 500, h || {});
    if (request.method === "GET" && path === "/") return json({ ok: true, app: "Follow Up Cust push server", configured: true }, 200, h || {});
    if (!h) return json({ error: "origin_not_allowed" }, 403, {});

    if (request.method === "GET" && path === "/vapid") return json({ publicKey: (await getVapid(env)).pub }, 200, h);
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, h);

    let input = {};
    try { input = await request.json(); } catch (e) { return json({ error: "bad_json" }, 400, h); }

    if (path === "/sub") {
      if (!validSub(input.subscription)) return json({ error: "bad_subscription" }, 400, h);
      const items = (Array.isArray(input.items) ? input.items : []).slice(0, MAX_ITEMS)
        .filter(it => it && typeof it.key === "string" && /^\d{4}-\d{2}-\d{2}$/.test(it.notifyOn || ""))
        .map(it => ({ key: it.key.slice(0, 120), notifyOn: it.notifyOn, title: String(it.title || "").slice(0, 120), body: String(it.body || "").slice(0, 300), url: String(it.url || "./").slice(0, 60) }));
      const id = "s:" + await idOf(input.subscription.endpoint);
      const old = await env.FUC_KV.get(id, "json");
      const tz = Math.max(-840, Math.min(840, Math.round(+input.tz || 0)));
      const min = Math.max(0, Math.min(1439, Math.round(input.min != null ? +input.min || 0 : (+input.hour || 9) * 60)));
      await env.FUC_KV.put(id, JSON.stringify({ sub: { endpoint: input.subscription.endpoint, keys: { p256dh: input.subscription.keys.p256dh, auth: input.subscription.keys.auth } }, min, tz, items, sent: (old && old.sent) || {}, updated: Date.now() }));
      return json({ ok: true, count: items.length }, 200, h);
    }
    if (path === "/unsub") {
      if (typeof input.endpoint === "string") await env.FUC_KV.delete("s:" + await idOf(input.endpoint));
      return json({ ok: true }, 200, h);
    }
    if (path === "/test") {
      const rec = typeof input.endpoint === "string" ? await env.FUC_KV.get("s:" + await idOf(input.endpoint), "json") : null;
      if (!rec) return json({ error: "not_subscribed" }, 404, h);
      const r = await sendPush(rec.sub, { title: String(input.title || "Follow Up Cust").slice(0, 80), body: String(input.body || "Notifikasi push berfungsi.").slice(0, 200), tag: "fuc-test", url: "./" }, await getVapid(env)).catch(() => null);
      if (r && (r.status === 404 || r.status === 410)) { await env.FUC_KV.delete("s:" + await idOf(input.endpoint)); return json({ error: "subscription_gone" }, 410, h); }
      return json({ ok: !!(r && r.status >= 200 && r.status < 300), status: r ? r.status : 0 }, 200, h);
    }
    return json({ error: "not_found" }, 404, h);
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(runDue(env)); }
};

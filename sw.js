// Cache ringkas supaya app boleh dibuka tanpa internet. Network dahulu untuk fail app.
// Juga: notifikasi renewal roadtax & insurans + birthday (Periodic Background Sync, Android Chrome bila app dipasang).
const C = "fuc-v18";
const REM = "fuc-rem"; // senarai peringatan yang ditulis oleh app (bukan fail app, jangan dipadam)
const FILES = ["./", "index.html", "app-logo.png", "app-icon-192.png", "app-icon-180.png", "manifest.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== REM).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("/__reminders.json")) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

const localISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
async function readJSON(key) { const c = await caches.open(REM); const r = await c.match(key); return r ? r.json() : null; }
async function writeJSON(key, v) { const c = await caches.open(REM); await c.put(key, new Response(JSON.stringify(v), { headers: { "Content-Type": "application/json" } })); }

// Tunjuk notifikasi untuk peringatan yang jatuh pada hari ini dan belum dinotifikasi.
async function notifyDue() {
  const data = await readJSON("__reminders.json"); if (!data || !data.on) return;
  const today = localISO(), hour = new Date().getHours();
  if (hour < (data.hour || 9)) return;
  const sent = (await readJSON("__sent.json")) || {};
  for (const it of data.items || []) {
    if (it.notifyOn !== today || sent[it.key]) continue;
    await self.registration.showNotification(it.title, { body: it.body, tag: it.key, icon: "app-icon-192.png", badge: "app-icon-192.png", data: { url: it.url } });
    sent[it.key] = today;
  }
  for (const k in sent) if (sent[k] < today.slice(0, 4) + "-01-01" && sent[k] !== today) delete sent[k];
  await writeJSON("__sent.json", sent);
}
self.addEventListener("periodicsync", e => { if (e.tag === "fuc-reminders") e.waitUntil(notifyDue()); });
self.addEventListener("message", e => { if (e.data === "fuc-check") e.waitUntil(notifyDue()); });
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope)) { w.navigate(url); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});

// Cache ringkas supaya app boleh dibuka tanpa internet. Network dahulu untuk fail app.
const C = "fuc-v3";
const FILES = ["./", "index.html", "style.css?v=3", "app.js?v=3", "drive.js?v=3", "config.js?v=3", "cars.js?v=3", "icon.svg", "manifest.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});

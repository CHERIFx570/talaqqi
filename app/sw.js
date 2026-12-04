/* Talaqqi — cache pour un démarrage rapide et l'utilisation hors ligne */
const V = "talaqqi-v6", AUD = "talaqqi-audio";
const SHELL = ["./", "index.html", "i18n.js", "content-en.js", "content.js", "levels.js", "extras.js", "config.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== AUD).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin && u.pathname.endsWith(".mp3")) {
    e.respondWith(caches.open(AUD).then(async c => (await c.match(r)) || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; })));
    return;
  }
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonts) return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: !fonts });
    const net = fetch(r).then(res => { if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }).catch(() => hit);
    if (hit && fonts) return hit;
    return hit ? (e.waitUntil(net), hit) : net;
  }));
});

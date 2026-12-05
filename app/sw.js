/* Talaqqi — service worker : démarrage instantané et utilisation hors ligne.
   - SHELL : l'application et tout le contenu pédagogique (textes, traductions, exercices) sont mis en cache à l'installation.
   - talaqqi-dl : les voix téléchargées volontairement par l'utilisateur (jamais supprimées par une mise à jour).
   - talaqqi-audio : les voix déjà écoutées (cache automatique). */
const V = "talaqqi-v10", AUD = "talaqqi-audio", DL = "talaqqi-dl", KEEP = [V, AUD, DL, "talaqqi-voix"];
const SHELL = ["./", "index.html", "i18n.js", "content-en.js", "content.js", "levels.js", "extras.js", "config.js",
  "manifest.webmanifest", "icon-192.png", "icon-512.png", "img/priere.jpg", "audio/index.json", "audio/sizes.json"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => !KEEP.includes(x)).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

async function audio(req) {
  const hit = (await (await caches.open(DL)).match(req, { ignoreSearch: true })) || (await (await caches.open(AUD)).match(req, { ignoreSearch: true }));
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(AUD)).put(req, res.clone());
    return res;
  } catch (e) { return new Response("", { status: 504, statusText: "offline" }); }
}

async function app(e, req, fonts) {
  const c = await caches.open(V);
  const hit = await c.match(req, { ignoreSearch: !fonts });
  const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; });
  if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
  try { return await net; }
  catch (err) {
    if (req.mode === "navigate") return (await c.match("index.html")) || (await c.match("./")) || Response.error();
    return Response.error();
  }
}

self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin && u.pathname.endsWith(".mp3")) { e.respondWith(audio(r)); return; }
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonts) return;
  if (u.origin === location.origin && !u.pathname.includes("/app/")) return;
  e.respondWith(app(e, r, fonts));
});

// ---- Rappels (notifications envoyées par le serveur relais)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "Talaqqi", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Talaqqi", { body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.tag || "talaqqi", renotify: false, data: { url: d.url || "./" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.includes("/app/") && "focus" in c) return c.focus();
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || "./");
  }));
});

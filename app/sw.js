/* Talaqqi — service worker : démarrage instantané et utilisation hors ligne.
   - SHELL : l'application et tout le contenu pédagogique (textes, traductions, exercices) sont mis en cache à l'installation.
   - talaqqi-dl : les voix téléchargées volontairement par l'utilisateur (jamais supprimées par une mise à jour).
   - talaqqi-audio : les voix déjà écoutées (cache automatique).
   - talaqqi-img : les illustrations, gardées d'une version à l'autre et téléchargées en arrière-plan pour le hors ligne
     (AVIF si le navigateur le lit, sinon WebP ; pas de préchargement si l'économiseur de données est activé). */
const V = "talaqqi-v80", AUD = "talaqqi-audio", DL = "talaqqi-dl", IMG = "talaqqi-img", KEEP = [V, AUD, DL, IMG, "talaqqi-voix", "talaqqi-rem", "talaqqi-share"];
const SHELL = ["./", "index.html", "js/app1.js", "js/app2.js", "js/app3.js", "quran-words.json", "i18n.js", "content-en.js", "content.js", "levels.js", "extras.js", "config.js",
  "manifest.webmanifest", "icon-192.png", "icon-512.png", "audio/index.json", "audio/sizes.json"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^talaqqi-v\d+$/.test(x) && !KEEP.includes(x)).map(x => caches.delete(x)))).then(() => self.clients.claim()));
  e.waitUntil(new Promise(r => setTimeout(r, 4000)).then(warmImages).catch(() => {}));
});

let AVIF = false, avifTested = null;
const testAvif = () => avifTested || (avifTested = fetch("img/t.avif").then(r => r.blob()).then(b => createImageBitmap(b)).then(() => { AVIF = true; }, () => {}));
const imgUrl = u => (AVIF ? u.replace(/\.webp$/, ".avif") : u);
// Les images sont servies depuis le cache (aucune donnée mobile consommée une fois reçues).
// Une image remplacée change d'empreinte dans img/index.json : seule celle-là est retéléchargée.
async function image(req) {
  await testAvif();
  const c = await caches.open(IMG), key = req.url.split("?")[0];
  const hit = await c.match(key);
  if (hit) return hit;
  try {
    let res = await fetch(imgUrl(key));
    if (!res.ok) res = await fetch(key);
    if (res.ok) c.put(key, res.clone());
    return res;
  } catch (e) { return Response.error(); }
}
async function warmImages() {
  await testAvif();
  const conn = self.navigator && navigator.connection;
  const light = !!(conn && (conn.saveData || /2g/.test(conn.effectiveType || "")));
  const idx = await (await fetch("img/index.json", { cache: "no-cache" })).json();
  const c = await caches.open(IMG), base = new URL("./", self.registration.scope).href;
  for (const [f, h] of Object.entries(idx)) {
    const key = new URL(f, base).href, hit = await c.match(key);
    if (hit && hit.headers.get("x-h") === h) continue;
    if (!hit && light) continue; // économiseur de données : on ne télécharge pas d'avance, on met seulement à jour
    try {
      let res = await fetch(imgUrl(key), { cache: "no-cache" });
      if (!res.ok) res = await fetch(key, { cache: "no-cache" });
      if (!res.ok) continue;
      const hd = new Headers(res.headers); hd.set("x-h", h);
      await c.put(key, new Response(await res.blob(), { headers: hd }));
    } catch (e) { return; }
  }
}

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
  // la page elle-même : réseau d'abord (2,5 s max), pour que chaque mise à jour du site soit vue tout de suite
  if (req.mode === "navigate") {
    try {
      const res = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(no, 2500))]);
      if (res.ok) { c.put("index.html", res.clone()); return res; }
    } catch (err) {}
    return (await c.match("index.html")) || (await c.match("./")) || fetch(req);
  }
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
  // Partage depuis WhatsApp (Exporter la discussion → Talaqqi) : on garde le fichier, puis on ouvre « Mon arabe du quotidien »
  if (e.request.method === "POST" && new URL(e.request.url).searchParams.get("share") === "1") {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData(), f = fd.get("chat"), txt = (fd.get("text") || "") + "";
        const c = await caches.open("talaqqi-share");
        if (f && f.size) await c.put("shared", new Response(f, { headers: { "x-name": encodeURIComponent(f.name || "chat.txt") } }));
        else if (txt) await c.put("shared", new Response(new Blob([txt], { type: "text/plain" }), { headers: { "x-name": "texte.txt" } }));
      } catch (err) {}
      return Response.redirect("./?share=1", 303);
    })());
    return;
  }
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin && u.pathname.endsWith(".mp3")) { e.respondWith(audio(r)); return; }
  if (u.origin === location.origin && /\/app\/img\/.+\.webp$/.test(u.pathname)) { e.respondWith(image(r)); return; }
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonts) return;
  if (u.origin === location.origin && !u.pathname.includes("/app/")) return;
  e.respondWith(app(e, r, fonts));
});

// ---- Rappels (notifications envoyées par le serveur relais)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "Talaqqi", body: e.data ? e.data.text() : "" }; }
  e.waitUntil((async () => {
    // Rappel du soir : on ajoute les 3 mots à revoir gardés par l'application
    if (/^talaqqi-(daily|streak|miss)/.test(d.tag || "")) {
      try { const r = await (await caches.open("talaqqi-rem")).match("w"); if (r) { const j = await r.json(); if (j.words && j.words.length) d.body = (d.body || "") + "\n📚 " + (j.lang === "en" ? "Tonight: " : "Ce soir : ") + j.words.join(" · "); } } catch (x) {}
    }
    await self.registration.showNotification(d.title || "Talaqqi", { body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.tag || "talaqqi", renotify: false, data: { url: d.url || "./" } });
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.includes("/app/") && "focus" in c) return c.focus();
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || "./");
  }));
});

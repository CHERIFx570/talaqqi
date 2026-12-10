// Talaqqi — rappels par notification (Web Push), sans service payant.
// Les clés VAPID sont créées automatiquement au premier appel et gardées dans le stockage KV « SYNC » (jamais dans le code).
const te = new TextEncoder();
export const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const ub64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
async function hkdf(salt, ikm, info, len) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, len * 8));
}

export async function vapidKeys(env) {
  let k = await env.SYNC.get("vapid", "json");
  if (k) return k;
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  k = { jwk: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(await crypto.subtle.exportKey("raw", kp.publicKey)) };
  await env.SYNC.put("vapid", JSON.stringify(k));
  return k;
}

async function vapidHeader(endpoint, k) {
  const h = b64u(te.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const p = b64u(te.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:talaqqi@users.noreply.github.com" })));
  const key = await crypto.subtle.importKey("jwk", k.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(h + "." + p));
  return `vapid t=${h}.${p}.${b64u(sig)}, k=${k.pub}`;
}

// Chiffrement du message (RFC 8291, « aes128gcm »)
export async function encrypt(sub, text) {
  const uaPub = ub64(sub.keys.p256dh), auth = ub64(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, cat(te.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  const head = new Uint8Array(86); head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65; head.set(asPub, 21);
  return cat(head, ct);
}

export async function sendPush(env, sub, msg) {
  const k = await vapidKeys(env);
  const r = await fetch(sub.endpoint, { method: "POST", body: await encrypt(sub, JSON.stringify(msg)),
    headers: { Authorization: await vapidHeader(sub.endpoint, k), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "43200", Urgency: "normal" } });
  return r.status;
}

// ---- Messages (style bienveillant, un peu d'humour, jamais culpabilisant)
const M = {
  fr: {
    daily: [["Ta leçon du jour est prête 📖", "5 minutes d'arabe, et ta journée est validée."], ["As-salāmu ʿalaykum, {n} !", "Ton arabe du jour : une leçon courte, prête à démarrer."], ["C'est l'heure de ton arabe ✨", "Un petit pas chaque jour, c'est comme ça qu'on finit par parler."], ["Nouveaux mots au programme 📚", "Ta leçon d'aujourd'hui t'apprend des mots utiles dès ce soir."]],
    nudge: [["Ta leçon n'est pas encore faite 📘", "Elle ne prend que 5 minutes. Le meilleur moment, c'est maintenant."], ["{n}, 5 minutes pour ton arabe ? ⏱️", "Une leçon rapide, et ton objectif du jour est atteint."], ["Ton objectif du jour t'attend 🎯", "Ouvre Talaqqi : la leçon démarre toute seule."]],
    guilt: [["Ta journée d'arabe n'est pas encore validée ⏳", "Sans pratique, les mots appris s'oublient vite. Une leçon suffit."], ["Tes mots commencent à s'effacer 🧠", "Une révision rapide aujourd'hui les garde en mémoire."], ["{n}, ne laisse pas filer cette journée", "Ceux qui progressent en arabe pratiquent un peu chaque jour. 5 minutes ?"], ["Il est encore temps aujourd'hui 💪", "Une seule leçon, et ta régularité reste intacte."]],
    streak: [["Ta série de {s} jours est en danger 🔥", "Une seule leçon ce soir pour la garder."], ["Ne perds pas {s} jours d'efforts !", "Il te reste peu de temps : 5 minutes suffisent."], ["Dernière chance pour ta série 🔥", "Ta série de {s} jours s'arrête à minuit. Une leçon et elle continue."]],
    miss: [["Ton arabe te manque ? 🌙", "Ça fait {d} jours. On reprend doucement, avec une leçon courte."], ["Tes mots d'arabe t'attendent 📚", "Après {d} jours, une petite révision suffit pour les retrouver."], ["Prêt à reprendre, {n} ?", "Même une minute aujourd'hui, c'est déjà une victoire."]]
  },
  en: {
    daily: [["Your daily lesson is ready 📖", "5 minutes of Arabic and your day is done."], ["As-salamu alaykum, {n}!", "Today's Arabic: a short lesson, ready to start."], ["Time for your Arabic ✨", "A small step every day is how you end up speaking."], ["New words on today's menu 📚", "Today's lesson teaches you words you can use tonight."]],
    nudge: [["Your lesson isn't done yet 📘", "It only takes 5 minutes. The best time is now."], ["{n}, 5 minutes for your Arabic? ⏱️", "One quick lesson and your daily goal is reached."], ["Your daily goal is waiting 🎯", "Open Talaqqi: the lesson starts by itself."]],
    guilt: [["Your Arabic day isn't done yet ⏳", "Without practice, new words fade fast. One lesson is enough."], ["Your words are starting to fade 🧠", "A quick review today keeps them in memory."], ["{n}, don't let today slip away", "People who make progress practise a little every day. 5 minutes?"], ["There's still time today 💪", "Just one lesson and your consistency stays intact."]],
    streak: [["Your {s}-day streak is in danger 🔥", "Just one lesson tonight to keep it."], ["Don't lose {s} days of effort!", "Time is short: 5 minutes is enough."], ["Last chance for your streak 🔥", "Your {s}-day streak ends at midnight. One lesson keeps it going."]],
    miss: [["Missing your Arabic? 🌙", "It's been {d} days. Let's restart gently with a short lesson."], ["Your Arabic words are waiting 📚", "After {d} days, a quick review brings them back."], ["Ready to restart, {n}?", "Even one minute today is already a win."]]
  }
};

const pick = (a, seed) => a[seed % a.length];
const fill = (s, v) => s.replace("{n}", v.n || "").replace("{s}", v.s).replace("{d}", v.d);
const localDay = (ms, off) => new Date(ms + off * 60000).toISOString().slice(0, 10);

// Choix du message pour un abonné à l'heure courante (fonction pure, testée)
export function choose(rec, now) {
  const off = rec.tz || 0, hour = new Date(now + off * 60000).getUTCHours(), today = localDay(now, off);
  if (rec.last === today) return null;                       // déjà pratiqué aujourd'hui
  if (hour < 8 || hour >= 22) return null;                   // jamais la nuit
  const sent = rec.sent || {}, n = sent[today] || 0; if (n >= 6) return null;  // 6 rappels par jour au maximum
  const lang = M[rec.lang] ? rec.lang : "fr", seed = Math.floor(now / 86400000) + n;
  const gap = rec.last ? Math.round((Date.parse(today) - Date.parse(rec.last)) / 86400000) : 99;
  const H = rec.hour ?? 19;
  let kind = null;
  // Comme Duolingo : rappel à l'heure choisie, relance 3 h plus tard, alerte de série à 21 h ;
  // après plusieurs jours d'absence, un seul message de « manque » aux jours 2, 3, 5, 7, 14, 21 et 30.
  if (rec.last && gap >= 2) { if (hour === H && [2, 3, 5, 7, 14, 21, 30].includes(gap)) kind = "miss"; }
  else if (hour < H) return null;
  else if (hour === H || n === 0) kind = "daily";
  else if (hour >= 20) kind = rec.streak > 0 && gap === 1 ? "streak" : "guilt";        // le soir, toutes les heures : la série en danger
  else if ((hour - H) % 2 === 0 && n < 4) kind = n >= 2 ? "guilt" : "nudge";                    // la journée, toutes les 2 h, de plus en plus insistant
  else return null;                                              // puis chaque heure, de plus en plus insistant (ton de plus en plus pressant)
  if (!kind) return null;
  const [title, body] = pick(M[lang][kind], seed);
  const v = { n: rec.name || "", s: rec.streak || 0, d: gap };
  return { kind, today, msg: { title: fill(title, v), body: fill(body, v), url: "./", tag: "talaqqi-" + kind } };
}

export async function cron(env, now = Date.now()) {
  let cursor, sent = 0;
  do {
    const page = await env.SYNC.list({ prefix: "p:", cursor });
    for (const k of page.keys) {
      const rec = await env.SYNC.get(k.name, "json"); if (!rec) continue;
      const c = choose(rec, now); if (!c) continue;
      try {
        const st = await sendPush(env, rec.sub, c.msg);
        if (st === 404 || st === 410) { await env.SYNC.delete(k.name); continue; }
        rec.sent = { [c.today]: ((rec.sent || {})[c.today] || 0) + 1 };
        await env.SYNC.put(k.name, JSON.stringify(rec)); sent++;
      } catch (e) {}
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return sent;
}

export async function pushRoute(req, env, path, json) {
  if (!env.SYNC) return json({ error: "push off" }, 503);
  if (path === "/push/key") return json({ key: (await vapidKeys(env)).pub });
  let d; try { d = await req.json(); } catch (e) { return json({ error: "bad json" }, 400); }
  const sub = d.sub || {}; if (!/^https:\/\//.test(sub.endpoint || "") || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json({ error: "bad sub" }, 400);
  // seulement les vrais services de notification (Google, Mozilla, Apple, Microsoft) : le serveur n'enverra jamais rien ailleurs
  let host = ""; try { host = new URL(sub.endpoint).hostname; } catch (e) {}
  if (!/(^|\.)(fcm\.googleapis\.com|android\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(host) || sub.endpoint.length > 1000 || String(sub.keys.p256dh).length > 200 || String(sub.keys.auth).length > 100) return json({ error: "bad sub" }, 400);
  const id = "p:" + b64u(await crypto.subtle.digest("SHA-256", te.encode(sub.endpoint))).slice(0, 32);
  if (path === "/push/unsub") { await env.SYNC.delete(id); return json({ ok: true }); }
  const old = (await env.SYNC.get(id, "json")) || {};
  const clean = { sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
    lang: d.lang === "en" ? "en" : "fr", hour: Math.max(0, Math.min(23, +d.hour || 19)), tz: Math.max(-840, Math.min(840, +d.tz || 0)),
    name: String(d.name || "").slice(0, 30), last: /^\d{4}-\d{2}-\d{2}$/.test(d.last || "") ? d.last : old.last || "", streak: Math.max(0, Math.min(5000, +d.streak || 0)), sent: old.sent || {} };
  await env.SYNC.put(id, JSON.stringify(clean));
  if (path === "/push/test") { const lang = clean.lang; await sendPush(env, clean.sub, { title: lang === "en" ? "Reminders are on ✓" : "Rappels activés ✓", body: lang === "en" ? "Talaqqi will remind you to practise every day." : "Talaqqi te rappellera ta leçon chaque jour.", url: "./", tag: "talaqqi-test" }); }
  return json({ ok: true });
}

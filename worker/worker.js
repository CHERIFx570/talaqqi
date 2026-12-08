// Talaqqi — serveur relais (garde la clé Gemini en secret dans GEMINI_KEY)
import { pushRoute, cron } from "./push.js";
const ALLOWED = ["https://cherifx570.github.io"];
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = ALLOWED.includes(origin);
    const cors = { "Access-Control-Allow-Origin": ok ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin",
      "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const path = new URL(req.url).pathname;
    // Limiteur de débit par adresse IP (Cloudflare Rate Limiting, gratuit) : bloque les robots qui martèlent le serveur
    const ip = req.headers.get("CF-Connecting-IP") || "?";
    const limit = async (rl, k) => { try { return !rl || (await rl.limit({ key: k + ":" + ip })).success; } catch (e) { return true; } };
    const isAI = path.startsWith("/v1beta/");
    if (!(await limit(isAI ? env.RL_AI : env.RL_GEN, isAI ? "ai" : path.split("/")[1] || "root"))) return new Response(JSON.stringify({ error: "slow down" }), { status: 429, headers: { ...cors, "Retry-After": "60", "Content-Type": "application/json" } });
    if (ok && path.startsWith("/push/") && (req.method === "POST" || path === "/push/key")) return pushRoute(req, env, path, (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } }));
    if (path === "/chariow") return chariow(req, env, cors);   // appelé par Chariow (code secret + signature)
    if (path === "/feedback" && req.method === "GET") return feedbackList(req, env);
    if (ok && path === "/feedback") return feedback(req, env, cors, ip);
    if (ok && path === "/premium") return premium(req, env, cors, ip);
    if (ok && path === "/ref") return referral(req, env, cors, ip);
    if (req.method !== "POST" || !ok) return new Response("Talaqqi OK", { status: 403, headers: cors });
    if (path === "/sync") return sync(req, env, cors);
    if (path === "/league") return league(req, env, cors);
    if (!/^\/v1beta\/models\/gemini-[a-z0-9.\-]{1,40}:generateContent$/.test(path) || /pro|ultra|exp|think|image|veo/.test(path)) return new Response("Not found", { status: 404, headers: cors });
    if (!env.GEMINI_KEY) return new Response("Missing key", { status: 500, headers: cors });
    let body = await req.text();
    if (body.length > 1500000) return new Response("Too large", { status: 413, headers: cors });
    try { const j = JSON.parse(body); delete j.tools; delete j.cachedContent; j.generationConfig = Object.assign({}, j.generationConfig); j.generationConfig.maxOutputTokens = Math.min(+j.generationConfig.maxOutputTokens || 8192, 8192); j.generationConfig.candidateCount = 1; body = JSON.stringify(j); } catch (e) { return new Response("Bad request", { status: 400, headers: cors }); }
    const r = await fetch("https://generativelanguage.googleapis.com" + path, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body });
    return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": r.headers.get("Content-Type") || "application/json" } });
  },
  // toutes les heures : envoie les rappels aux apprenants qui n'ont pas encore pratiqué aujourd'hui
  async scheduled(event, env, ctx) { if (env.SYNC) ctx.waitUntil(cron(env)); }
};

// ---- Synchronisation de la progression (stockage Cloudflare KV « SYNC »). Identifiant + clé secrète générés sur l'appareil.
const safeJSON = t => JSON.parse(t, (k, v) => (k === "__proto__" || k === "constructor" || k === "prototype") ? undefined : v);
async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
async function sync(req, env, cors) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "sync off" }, 503);
  const body = await req.text(); if (body.length > 1500000) return json({ error: "too large" }, 413);
  let d; try { d = safeJSON(body); } catch (e) { return json({ error: "bad json" }, 400); }
  if (!/^[0-9a-f]{16}$/.test(d.id || "") || !/^[0-9a-f]{32}$/.test(d.key || "")) return json({ error: "bad id" }, 400);
  const kh = await sha("talaqqi|" + d.key);
  const rec = await env.SYNC.get("u:" + d.id, "json");
  if (rec && rec.kh !== kh) return json({ error: "forbidden" }, 403);
  const state = mergeState(rec ? rec.state : {}, d.state || {});
  await env.SYNC.put("u:" + d.id, JSON.stringify({ kh, state, at: Date.now() }));
  return json({ state });
}
// même règle de fusion que dans l'application (app/index.html)
function mergeState(a,b){a=a||{};b=b||{};const o={};
 o.prog=Object.assign({},a.prog);for(const k in(b.prog||{})){const x=o.prog[k],y=b.prog[k];if(k.startsWith("exam_")){o.prog[k]=!x?y:!y?x:(y.pass&&!x.pass)||(y.pass===x.pass&&y.score>x.score)?y:x}else{const m=Object.assign({},x);for(const s in y)m[s]=m[s]||y[s];o.prog[k]=m}}
 const sa=a.stats||{},sb=b.stats||{};const dev={};for(const src of[sa.dev||{},sb.dev||{}])for(const d in src){dev[d]=dev[d]||{};for(const day in src[d])dev[d][day]=Math.max(dev[d][day]||0,src[d][day])}
 const days={};let xp=0;for(const d in dev)for(const day in dev[d]){days[day]=(days[day]||0)+dev[d][day];xp+=dev[d][day]}o.stats={xp,days,dev};
 o.deckdel=Object.assign({},a.deckdel);for(const w in(b.deckdel||{}))o.deckdel[w]=Math.max(o.deckdel[w]||0,b.deckdel[w]);
 o.deck={};for(const src of[a.deck||{},b.deck||{}])for(const w in src){const c=o.deck[w];if(!c||(src[w].upd||0)>(c.upd||0))o.deck[w]=src[w]}
 for(const w in o.deck)if(o.deckdel[w]&&o.deckdel[w]>=(o.deck[w].upd||0))delete o.deck[w];
 o.stories=Object.assign({},a.stories,b.stories);o.fav=Object.assign({},a.fav,b.fav);
 o.profile=((b.profile||{}).upd||0)>((a.profile||{}).upd||0)?b.profile:a.profile;return o}

// ---- Classement de la semaine et défis entre amis (stockage KV « SYNC », une clé par semaine).
function weekKey(d = new Date()) { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day); return t.toISOString().slice(0, 10); }
async function league(req, env, cors) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "off" }, 503);
  const body = await req.text(); if (body.length > 4000) return json({ error: "too large" }, 413);
  let d; try { d = safeJSON(body); } catch (e) { return json({ error: "bad json" }, 400); }
  if (!/^[0-9a-f]{16}$/.test(d.id || "") || !/^[0-9a-f]{32}$/.test(d.key || "")) return json({ error: "bad id" }, 400);
  const wk = weekKey(), K = "lg:" + wk;
  const map = (await env.SYNC.get(K, "json")) || {};
  const kh = (await sha("league|" + d.key)).slice(0, 24);
  const me = map[d.id];
  if (!me && Object.keys(map).length >= 3000) return json({ error: "full" }, 503);
  if (me && me.kh !== kh) return json({ error: "forbidden" }, 403);
  const name = String(d.name || "").replace(/[<>&"]/g, "").trim().slice(0, 20) || "?";
  const xp = Math.max(0, Math.min(6000, Math.round(+d.xp || 0)));
  const share = d.public !== false;
  if (!me || me.xp !== xp || me.n !== name || me.p !== share) { map[d.id] = { n: name, xp: Math.max(xp, me ? me.xp : 0), kh, p: share, at: Date.now() }; await env.SYNC.put(K, JSON.stringify(map), { expirationTtl: 60 * 60 * 24 * 21 }); }
  const all = Object.entries(map).sort((a, b) => b[1].xp - a[1].xp);
  const rank = all.findIndex(([id]) => id === d.id) + 1;
  const top = all.filter(([id, v]) => v.p || id === d.id).slice(0, 30).map(([id, v]) => ({ n: v.n, xp: v.xp, me: id === d.id, f: (d.friends || []).includes(id.slice(0, 8)) }));
  const fr = (Array.isArray(d.friends) ? d.friends.slice(0, 50) : []).filter(x => /^[0-9a-f]{8}$/.test(x));
  const friends = all.filter(([id]) => fr.includes(id.slice(0, 8)) || id === d.id).map(([id, v]) => ({ c: id.slice(0, 8), n: v.n, xp: v.xp, me: id === d.id }));
  return json({ week: wk, rank, total: all.length, top, friends });
}

/* Parrainage : un ami s'inscrit (join) puis termine sa 1re leçon (active). Clé KV "ref:<code du parrain>". */
async function referral(req, env, cors, ip) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "off" }, 503);
  const url = new URL(req.url);
  if (req.method === "GET") {
    const c = url.searchParams.get("c") || "";
    if (!/^[0-9a-f]{8}$/.test(c)) return json({ error: "bad code" }, 400);
    const m = (await env.SYNC.get("ref:" + c, "json")) || {};
    const v = Object.values(m);
    return json({ joined: v.length, active: v.filter(x => x.a).length });
  }
  let d; try { d = safeJSON(await req.text()); } catch (e) { return json({ error: "bad json" }, 400); }
  if (!/^[0-9a-f]{8}$/.test(d.by || "") || !/^[0-9a-f]{16}$/.test(d.me || "") || d.me.slice(0, 8) === d.by) return json({ error: "bad" }, 400);
  const K = "ref:" + d.by, m = (await env.SYNC.get(K, "json")) || {};
  if (Object.keys(m).length >= 500 && !m[d.me]) return json({ ok: true });
  const iph = (await sha("refip|" + ip)).slice(0, 12);
  if (!m[d.me] && Object.values(m).some(x => x.ip === iph)) return json({ ok: true });   // même connexion = même personne
  const r = m[d.me] || { j: Date.now(), ip: iph };
  if (d.ev === "active" && !r.a && Date.now() - r.j > 60e3) r.a = Date.now();      // au moins 1 min entre l'inscription et la 1re leçon
  m[d.me] = r; await env.SYNC.put(K, JSON.stringify(m));
  return json({ ok: true });
}

/* ===== Paiements Chariow =====
   Chariow envoie un webhook à  /chariow?t=<code secret>  après chaque vente (seule l'empreinte du code est écrite ici).
   On garde : e-mail de l'acheteur → formule + date de fin. L'application vérifie avec /premium?e=<e-mail>. */
const CHARIOW_H = "79fb2575a2eeb76cf150731e8514a68d3322be5c1abfdcf5f718117a73cbb7fb";
const PLAN_DAYS = { quarter: 92, month: 31, family: 366, year: 366 };
/* Signature Chariow (norme « Standard Webhooks ») : vérifiée dès que le secret whsec_… est rangé dans Cloudflare sous le nom CHARIOW_SECRET */
async function verifySig(req, raw, secret) {
  const id = req.headers.get("webhook-id") || req.headers.get("svix-id"), ts = req.headers.get("webhook-timestamp") || req.headers.get("svix-timestamp"), sig = req.headers.get("webhook-signature") || req.headers.get("svix-signature") || req.headers.get("x-chariow-signature") || "";
  if (!sig) return false;
  if (ts && Math.abs(Date.now() / 1000 - +ts) > 600) return false;                          // message trop vieux : rejoué
  const keyB = Uint8Array.from(atob(secret.replace(/^whsec_/, "")), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", keyB, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const te = new TextEncoder();
  const cand = [id && ts ? id + "." + ts + "." + raw : null, raw].filter(Boolean);
  for (const m of cand) { const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, te.encode(m)));
    const b64 = btoa(String.fromCharCode(...mac)), hex = [...mac].map(x => x.toString(16).padStart(2, "0")).join("");
    for (const part of sig.split(/[ ,]+/)) { const v = part.replace(/^v1[=,]?/, ""); if (v && (eq(v, b64) || eq(v.toLowerCase(), hex))) return true; } }
  return false;
}
function eq(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }   // comparaison à temps constant
const PID = { prd_ita6emal: "month", prd_42f80v80: "quarter", prd_7odstlw8: "year", prd_uykzc4vd: "family" };
async function chariow(req, env, cors) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "off" }, 503);
  const t = new URL(req.url).searchParams.get("t") || "";
  if (!eq(await sha(t), CHARIOW_H)) return json({ error: "forbidden" }, 403);
  if (req.method === "GET") return json((await env.SYNC.get("chariow:last", "json")) || {});   // pour vérifier le format reçu
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const raw = await req.text(); if (raw.length > 50000) return json({ error: "too large" }, 413);
  const hdr = [...req.headers.keys()].filter(h => /sig|webhook|svix|chariow|timestamp/i.test(h));
  const signed = env.CHARIOW_SECRET ? await verifySig(req, raw, env.CHARIOW_SECRET) : null;
  await env.SYNC.put("chariow:last", JSON.stringify({ at: Date.now(), headers: hdr, signed, body: raw.slice(0, 20000) }), { expirationTtl: 60 * 60 * 24 * 30 });
  if (signed === false && env.CHARIOW_ENFORCE === "1") return json({ error: "bad signature" }, 401);   // activé une fois le format de signature confirmé sur une vraie vente
  let d; try { d = safeJSON(raw); } catch (e) { return json({ error: "bad json" }, 400); }
  const ev = String(d.event || d.type || "").toLowerCase();
  const sale = d.sale || {}, saleId = String(sale.id || d.id || "").slice(0, 64);
  const email = String((d.customer && d.customer.email) || "").trim().toLowerCase();
  const ph = String((d.customer && d.customer.phone) || "").replace(/\D/g, "").slice(-8);
  const keys = [];
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) keys.push("prem:" + (await sha("prem|" + email)).slice(0, 32));
  if (ph.length === 8) keys.push("premp:" + (await sha("premp|" + ph)).slice(0, 32));
  if (!keys.length) return json({ ok: true, note: "no customer" });
  if (/revok|refund|rembours|cancel|annul|expir/.test(ev)) {                                   // licence révoquée / remboursée : on coupe
    for (const K of keys) { const r = await env.SYNC.get(K, "json"); if (r) { r.until = Math.min(r.until || 0, Date.now()); r.cancel = Date.now(); await env.SYNC.put(K, JSON.stringify(r)); } }
    return json({ ok: true });
  }
  if (ev !== "successful.sale" || String(sale.status || "completed") !== "completed") return json({ ok: true, note: "ignored" });
  const plan = PID[d.product && d.product.id];
  if (!plan) return json({ ok: true, note: "unknown product" });                             // seulement nos 4 produits
  if (saleId) { const sk = "sale:" + (await sha("sale|" + saleId)).slice(0, 32); if (await env.SYNC.get(sk)) return json({ ok: true, note: "already" }); await env.SYNC.put(sk, "1", { expirationTtl: 60 * 60 * 24 * 400 }); }   // une vente = une seule fois
  for (const K of keys) {
    const old = (await env.SYNC.get(K, "json")) || {};
    const until = Math.max(Date.now(), old.until || 0) + PLAN_DAYS[plan] * 864e5;
    await env.SYNC.put(K, JSON.stringify({ plan, until, at: Date.now(), devs: old.devs || [] }));
  }
  return json({ ok: true });
}
/* Activation dans l'appli : par numéro (p) ou e-mail (e), liée à l'appareil (d). Nombre d'appareils limité par formule. */
const MAX_DEV = { month: 2, quarter: 2, year: 3, family: 6 };
async function premium(req, env, cors, ip) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "off" }, 503);
  const q = new URL(req.url).searchParams, ph = (q.get("p") || "").replace(/\D/g, "").slice(-8), e = (q.get("e") || "").trim().toLowerCase(), dev = q.get("d") || "";
  let K;
  if (ph.length === 8) K = "premp:" + (await sha("premp|" + ph)).slice(0, 32);
  else if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && e.length < 120) K = "prem:" + (await sha("prem|" + e)).slice(0, 32);
  else return json({ error: "bad" }, 400);
  if (!/^[0-9a-z]{6,32}$/.test(dev)) return json({ error: "bad device" }, 400);
  const r = await env.SYNC.get(K, "json");
  if (!r || !(r.until > Date.now())) return json({ none: true });
  const devs = r.devs || [];
  if (!devs.includes(dev)) { if (devs.length >= (MAX_DEV[r.plan] || 2)) return json({ limit: true, max: MAX_DEV[r.plan] || 2 }); devs.push(dev); r.devs = devs; await env.SYNC.put(K, JSON.stringify(r)); }
  return json({ plan: r.plan, until: r.until });
}

/* ===== Avis des utilisateurs =====
   L'appli envoie POST /feedback ; Cherif lit tout sur /feedback?t=<code secret> (seule l'empreinte du code est ici). */
const FEEDBACK_H = "60644ff88c022eae31b575df1ced557c36fc35fec54b38fece5f51855d21dc76";
async function feedback(req, env, cors, ip) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC || req.method !== "POST") return json({ error: "off" }, 405);
  const raw = await req.text(); if (raw.length > 4000) return json({ error: "too large" }, 413);
  let d; try { d = safeJSON(raw); } catch (e) { return json({ error: "bad json" }, 400); }
  const text = String(d.text || "").trim().slice(0, 1500); if (text.length < 3) return json({ error: "empty" }, 400);
  const iph = (await sha("fbip|" + ip)).slice(0, 16), day = new Date().toISOString().slice(0, 10), ck = "fbn:" + day + ":" + iph;
  const n = +((await env.SYNC.get(ck)) || 0); if (n >= 5) return json({ ok: true });       // 5 messages par jour et par connexion, au-delà on ignore
  await env.SYNC.put(ck, String(n + 1), { expirationTtl: 60 * 60 * 26 });
  const rec = { at: Date.now(), k: String(d.kind || "").slice(0, 12), r: Math.max(0, Math.min(5, +d.rating || 0)), text, name: String(d.name || "").slice(0, 40), lang: String(d.lang || "").slice(0, 2), ver: String(d.ver || "").slice(0, 20), lvl: String(d.lvl || "").slice(0, 10), prem: !!d.prem };
  await env.SYNC.put("fb:" + (9e15 - Date.now()).toString().padStart(16, "0") + ":" + iph.slice(0, 6), JSON.stringify(rec), { expirationTtl: 60 * 60 * 24 * 365 });
  return json({ ok: true });
}
async function feedbackList(req, env) {
  const t = new URL(req.url).searchParams.get("t") || "";
  if (!env.SYNC || !eq(await sha(t), FEEDBACK_H)) return new Response("Forbidden", { status: 403 });
  const l = await env.SYNC.list({ prefix: "fb:", limit: 200 });
  const items = (await Promise.all(l.keys.map(k => env.SYNC.get(k.name, "json")))).filter(Boolean);
  const e = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const ic = { sug: "💡", bug: "🐞", love: "❤️" };
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Avis Talaqqi</title>
<style>body{font:15px/1.5 system-ui,sans-serif;background:#F3F6FB;color:#0B1B33;margin:0;padding:16px;max-width:720px;margin:auto}h1{color:#1A5FE0}.c{background:#fff;border-radius:14px;padding:12px 14px;margin:10px 0;box-shadow:0 4px 14px rgba(15,40,80,.07)}.m{color:#4B5F80;font-size:13px}p{white-space:pre-wrap;margin:6px 0 0}</style>
<h1>Avis des utilisateurs (${items.length})</h1>${items.map(x => `<div class="c"><b>${ic[x.k] || "💬"} ${x.r ? "★".repeat(x.r) : ""}</b> <span class="m">${e(new Date(x.at).toLocaleString("fr-FR", { timeZone: "Africa/Lome" }))} · ${e(x.name || "Anonyme")} · ${e(x.lvl)} · ${x.prem ? "Premium" : "Gratuit"} · ${e(x.lang)}</span><p>${e(x.text)}</p></div>`).join("") || "<p>Aucun avis pour l'instant.</p>"}`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'", "X-Robots-Tag": "noindex", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

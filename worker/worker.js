// Talaqqi — serveur relais (garde la clé Gemini en secret dans GEMINI_KEY)
import { pushRoute, cron } from "./push.js";
const ALLOWED = ["https://cherifx570.github.io"];
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = ALLOWED.includes(origin);
    const cors = { "Access-Control-Allow-Origin": ok ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const path = new URL(req.url).pathname;
    if (ok && path.startsWith("/push/") && (req.method === "POST" || path === "/push/key")) return pushRoute(req, env, path, (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } }));
    if (path === "/chariow") return chariow(req, env, cors);   // appelé par Chariow (protégé par le code secret)
    if (ok && path === "/premium") return premium(req, env, cors);
    if (ok && path === "/ref") return referral(req, env, cors);
    if (req.method !== "POST" || !ok) return new Response("Talaqqi OK", { status: 403, headers: cors });
    if (path === "/sync") return sync(req, env, cors);
    if (path === "/league") return league(req, env, cors);
    if (!/^\/v1beta\/models\/gemini-[a-z0-9.\-]+:generateContent$/.test(path)) return new Response("Not found", { status: 404, headers: cors });
    if (!env.GEMINI_KEY) return new Response("Missing key", { status: 500, headers: cors });
    const body = await req.text();
    if (body.length > 2000000) return new Response("Too large", { status: 413, headers: cors });
    const r = await fetch("https://generativelanguage.googleapis.com" + path, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body });
    return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": r.headers.get("Content-Type") || "application/json" } });
  },
  // toutes les heures : envoie les rappels aux apprenants qui n'ont pas encore pratiqué aujourd'hui
  async scheduled(event, env, ctx) { if (env.SYNC) ctx.waitUntil(cron(env)); }
};

// ---- Synchronisation de la progression (stockage Cloudflare KV « SYNC »). Identifiant + clé secrète générés sur l'appareil.
async function sha(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
async function sync(req, env, cors) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "sync off" }, 503);
  const body = await req.text(); if (body.length > 1500000) return json({ error: "too large" }, 413);
  let d; try { d = JSON.parse(body); } catch (e) { return json({ error: "bad json" }, 400); }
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
  let d; try { d = JSON.parse(body); } catch (e) { return json({ error: "bad json" }, 400); }
  if (!/^[0-9a-f]{16}$/.test(d.id || "") || !/^[0-9a-f]{32}$/.test(d.key || "")) return json({ error: "bad id" }, 400);
  const wk = weekKey(), K = "lg:" + wk;
  const map = (await env.SYNC.get(K, "json")) || {};
  const kh = (await sha("league|" + d.key)).slice(0, 24);
  const me = map[d.id];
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
async function referral(req, env, cors) {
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
  let d; try { d = JSON.parse(await req.text()); } catch (e) { return json({ error: "bad json" }, 400); }
  if (!/^[0-9a-f]{8}$/.test(d.by || "") || !/^[0-9a-f]{16}$/.test(d.me || "") || d.me.slice(0, 8) === d.by) return json({ error: "bad" }, 400);
  const K = "ref:" + d.by, m = (await env.SYNC.get(K, "json")) || {};
  if (Object.keys(m).length >= 500 && !m[d.me]) return json({ ok: true });
  const r = m[d.me] || { j: Date.now() };
  if (d.ev === "active" && !r.a) r.a = Date.now();
  m[d.me] = r; await env.SYNC.put(K, JSON.stringify(m));
  return json({ ok: true });
}

/* ===== Paiements Chariow =====
   Chariow envoie un webhook à  /chariow?t=<code secret>  après chaque vente (seule l'empreinte du code est écrite ici).
   On garde : e-mail de l'acheteur → formule + date de fin. L'application vérifie avec /premium?e=<e-mail>. */
const CHARIOW_H = "79fb2575a2eeb76cf150731e8514a68d3322be5c1abfdcf5f718117a73cbb7fb";
const PLAN_DAYS = { quarter: 92, month: 31, family: 366, year: 366 };
function findAll(o, keys, out = []) { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (keys.includes(k.toLowerCase()) && typeof v === "string") out.push(v); else findAll(v, keys, out); } return out; }
async function chariow(req, env, cors) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "off" }, 503);
  const t = new URL(req.url).searchParams.get("t") || "";
  if ((await sha(t)) !== CHARIOW_H) return json({ error: "forbidden" }, 403);
  if (req.method === "GET") return json((await env.SYNC.get("chariow:last", "json")) || {});   // pour vérifier le format reçu
  const raw = await req.text(); if (raw.length > 50000) return json({ error: "too large" }, 413);
  let d; try { d = JSON.parse(raw); } catch (e) { return json({ error: "bad json" }, 400); }
  await env.SYNC.put("chariow:last", raw, { expirationTtl: 60 * 60 * 24 * 30 });
  const txt = JSON.stringify(d).toLowerCase();
  const ev = String(d.event || d.type || d.event_type || "").toLowerCase();
  const email = (findAll(d, ["email", "customer_email", "buyer_email"]).find(x => /@/.test(x)) || "").trim().toLowerCase();
  if (!email) return json({ ok: true, note: "no email" });
  const K = "prem:" + (await sha("prem|" + email)).slice(0, 32);
  if (/cancel|annul|refund|rembours|fail|échou|echou|revok|révoq|expir|abandon/.test(ev)) { const r = await env.SYNC.get(K, "json"); if (r) { r.cancel = Date.now(); await env.SYNC.put(K, JSON.stringify(r)); } return json({ ok: true }); }
  const PID = { prd_ita6emal: "month", prd_42f80v80: "quarter", prd_7odstlw8: "year", prd_uykzc4vd: "family" };
  const plan = PID[d.product && d.product.id] || (/famil/.test(txt) ? "family" : /annuel|annual|yearly|12 mois|1 an/.test(txt) ? "year" : /3 mois|trimestr|quarter|3 months/.test(txt) ? "quarter" : "month");
  const old = (await env.SYNC.get(K, "json")) || {};
  const until = Math.max(Date.now(), old.until || 0) + PLAN_DAYS[plan] * 864e5;
  const rec = JSON.stringify({ plan, until, at: Date.now() });
  await env.SYNC.put(K, rec);
  const ph = String((d.customer && d.customer.phone) || "").replace(/\D/g, "").slice(-8);
  if (ph.length === 8) await env.SYNC.put("premp:" + (await sha("premp|" + ph)).slice(0, 32), rec);
  return json({ ok: true });
}
async function premium(req, env, cors) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, "Content-Type": "application/json" } });
  if (!env.SYNC) return json({ error: "off" }, 503);
  const q = new URL(req.url).searchParams, ph = (q.get("p") || "").replace(/\D/g, "").slice(-8);
  if (ph.length === 8) { const r = await env.SYNC.get("premp:" + (await sha("premp|" + ph)).slice(0, 32), "json"); return json(r ? { plan: r.plan, until: r.until } : { none: true }); }
  const e = (q.get("e") || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return json({ error: "bad email" }, 400);
  const r = await env.SYNC.get("prem:" + (await sha("prem|" + e)).slice(0, 32), "json");
  return json(r ? { plan: r.plan, until: r.until } : { none: true });
}

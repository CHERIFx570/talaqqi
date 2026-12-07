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
    if (req.method !== "POST" || !ok) return new Response("Talaqqi OK", { status: 403, headers: cors });
    if (path === "/sync") return sync(req, env, cors);
    if (path === "/league") return league(req, env, cors);
    if (path === "/ref") return referral(req, env, cors);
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

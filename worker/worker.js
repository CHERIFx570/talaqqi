// Talaqqi — serveur relais Cloudflare Worker (gratuit).
// Il garde la clé Gemini en secret (variable GEMINI_KEY) : les utilisateurs n'ont rien à configurer.
const ALLOWED = ["https://cherifx570.github.io"];
const MODELS = /^(gemini-[a-z0-9.\-]+)$/;
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = { "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || !ALLOWED.includes(origin)) return new Response("Forbidden", { status: 403, headers: cors });
    const m = new URL(req.url).pathname.match(/^\/v1beta\/models\/([^/:]+):generateContent$/);
    if (!m || !MODELS.test(m[1])) return new Response("Not found", { status: 404, headers: cors });
    const body = await req.text();
    if (body.length > 2_000_000) return new Response("Too large", { status: 413, headers: cors });
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m[1] + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body });
    return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": r.headers.get("Content-Type") || "application/json" } });
  }
};

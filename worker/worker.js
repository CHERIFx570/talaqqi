// Talaqqi — serveur relais (garde la clé Gemini en secret dans GEMINI_KEY)
const ALLOWED = ["https://cherifx570.github.io"];
export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const ok = ALLOWED.includes(origin);
    const cors = { "Access-Control-Allow-Origin": ok ? origin : ALLOWED[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST" || !ok) return new Response("Talaqqi OK", { status: 403, headers: cors });
    const path = new URL(req.url).pathname;
    if (!/^\/v1beta\/models\/gemini-[a-z0-9.\-]+:generateContent$/.test(path)) return new Response("Not found", { status: 404, headers: cors });
    if (!env.GEMINI_KEY) return new Response("Missing key", { status: 500, headers: cors });
    const body = await req.text();
    if (body.length > 2000000) return new Response("Too large", { status: 413, headers: cors });
    const r = await fetch("https://generativelanguage.googleapis.com" + path, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY }, body });
    return new Response(r.body, { status: r.status, headers: { ...cors, "Content-Type": r.headers.get("Content-Type") || "application/json" } });
  }
};

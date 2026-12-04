// Liste toutes les phrases à enregistrer (voix pré-générées). Utilisé par la GitHub Action « voix ».
global.window = {};
for (const f of ["content-en.js", "content.js", "levels.js", "extras.js"]) require("../app/" + f);
const h = s => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(16).padStart(8, "0"); };
const VOICE = { t: "ar-SA-HamedNeural", s: "ar-QA-MoazNeural", a: "ar-AE-HamdanNeural", b: "ar-KW-FahedNeural", f: "fr-FR-HenriNeural", e: "en-US-GuyNeural" };
const out = new Map();
const add = (k, text) => { if (!text) return; const file = k + h(text) + ".mp3"; out.set(file, { file, voice: VOICE[k], text }); };
const T = window.TALAQQI, X = window.TALAQQI_EXTRAS;
for (const l of T.levels) for (const u of l.units) {
  for (const f of u.film) add(f.w, f.ar);
  for (const x of u.items) { add("t", x.spoken || x.ar); add("t", x.ar); add("f", x.fr); add("e", x.en); }
}
for (const c of T.letters) { add("t", c.spoken); add("t", c.ar); }
for (const s of X.stories) { for (const l of s.lines) { add("t", l.ar); add("f", l.fr); add("e", l.en); } for (const w of s.words) add("t", w.ar); }
for (const k in X.openers) { const o = X.openers[k]; add("a", o.ar); o.ideas.forEach(i => add("t", i)); }
for (const r of X.roots) for (const w of r.w) add("t", w[0]);
process.stdout.write(JSON.stringify([...out.values()]));

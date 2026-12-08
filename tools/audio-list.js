// Liste toutes les phrases à enregistrer (voix pré-générées). Utilisé par la GitHub Action « voix ».
global.window = {};
for (const f of ["content-en.js", "content.js", "levels.js", "extras.js"]) require("../app/" + f);
const h = s => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(16).padStart(8, "0"); };
// Voix : l'enseignant (t) grave et posé ; l'élève Bilal (s) plus jeune ; Youssef (a) et Ahmad (b) bien distincts.
const VOICE = {
  t: { voice: "ar-SA-HamedNeural", rate: "-12%", pitch: "-4Hz" },
  s: { voice: "ar-QA-MoazNeural", rate: "+6%", pitch: "+8Hz" }, // voix du Golfe : ج prononcé « j » (la voix égyptienne disait « g »)
  a: { voice: "ar-AE-HamdanNeural", rate: "-6%", pitch: "+0Hz" },
  b: { voice: "ar-JO-TaimNeural", rate: "-4%", pitch: "+0Hz" },
  f: { voice: "fr-FR-HenriNeural", rate: "-5%", pitch: "+0Hz" },
  e: { voice: "en-US-GuyNeural", rate: "-5%", pitch: "+0Hz" }
};
// même « sel » que dans l'application (VSALT) : change le nom du fichier quand le réglage de voix change
const SALT = { t: "v2|", s: "v7|", a: "v2|", b: "v4|" };
const out = new Map();
const add = (k, text) => { if (!text) return; const salt = SALT[k] ? SALT[k] + (text.includes("ٱ") ? "w|" : "") + (/(^|[\s.،,!؟?:«»"(]|وَ|فَ)مِنْ?(?=$|[\s.،,!؟?:«»")])/.test(text) ? "m|" : "") : ""; const file = k + h(salt + text) + ".mp3"; out.set(file, Object.assign({ file, text }, VOICE[k])); };
const T = window.TALAQQI, X = window.TALAQQI_EXTRAS;
for (const l of T.levels) for (const u of l.units) {
  for (const f of u.film) add(f.w, f.ar);
  for (const x of u.items) { add("t", x.spoken || x.ar); add("t", x.ar); add("f", x.fr); add("e", x.en); }
}
for (const c of T.letters) { add("t", c.spoken); add("t", c.ar); }
for (const s of X.stories) { for (const l of s.lines) { add("t", l.ar); add("f", l.fr); add("e", l.en); } for (const w of s.words) add("t", w.ar); }
for (const k in X.openers) { const o = X.openers[k]; add("a", o.ar); o.ideas.forEach(i => add("t", i)); }
for (const r of X.roots) for (const w of r.w) { add("t", w[0]); if (w[6]) add("t", w[6]); }
for (const s of X.stories) for (const l of s.lines) for (const w of l.ar.replace(/[.،,!؟?:«»]/g, " ").split(/\s+/).filter(Boolean)) add("t", w);
// les 300 mots du Coran (même nettoyage que l'application : sans les petits signes de pause coraniques)
const fs = require("fs"), path = require("path"), APP = path.join(__dirname, "..", "app");
try { for (const [ar] of JSON.parse(fs.readFileSync(path.join(APP, "quran-words.json"), "utf8"))) add("t", ar.replace(/[\u06D6-\u06ED]/g, "")); } catch (e) {}
// mots et invocations du mode Ramadan (définis dans index.html)
try { const html = fs.readFileSync(path.join(APP, "index.html"), "utf8");
  for (const name of ["RAM_W", "RAM_D"]) { const m = html.match(new RegExp("const " + name + "=(\\[[\\s\\S]*?\\]\\]);")); if (m) for (const r of eval(m[1])) add("t", r[0]); } } catch (e) {}
process.stdout.write(JSON.stringify([...out.values()]));

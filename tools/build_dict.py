#!/usr/bin/env python3
"""Grand dictionnaire Talaqqi : mots arabes du Wiktionnaire français (licence CC BY-SA 4.0, via kaikki.org/wiktextract).
Lancé par GitHub (workflow « dictionnaire ») : télécharge, filtre, écrit app/dict-big.json = [[arabe, translittération, sens français], ...]."""
import json, re, sys, urllib.request, gzip, io
URLS = [
    "https://kaikki.org/frwiktionary/Arabe/kaikki.org-dictionary-Arabe.jsonl",
    "https://kaikki.org/frwiktionary/Arabe/kaikki.org-dictionary-Arabe.json",
    "https://kaikki.org/frwiktionary/Arabe/kaikki.org-dictionary-Arabe-words.jsonl",
]
AR = re.compile(r"[ء-ي]")
SKIP_POS = {"name", "proper noun", "nom propre", "symbol", "character", "letter", "lettre", "suffix", "prefix", "affix", "abbrev", "phrase"}
def fetch():
    for u in URLS:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "talaqqi-dict/1.0"})
            raw = urllib.request.urlopen(req, timeout=300).read()
            if raw[:2] == b"\x1f\x8b": raw = gzip.decompress(raw)
            print("OK", u, len(raw) // 1024, "Ko"); return raw.decode("utf-8", "replace")
        except Exception as e:
            print("échec", u, e)
    sys.exit("aucune source disponible")
BAD = re.compile(r"^(forme|pluriel|féminin|masculin|variante|duel|singulier|accompli|inaccompli|participe|nom d.action|racine|graphie|orthographe|abréviation|translittération|voir)", re.I)
def short(g):
    g = g.replace("*", " ").replace("\n", " ")
    g = re.sub(r"\s*\([^)]*\)", "", g)
    g = re.sub(r"\s+", " ", g).strip(" .;:")
    if BAD.match(g) or AR.search(g): return ""
    return g[:70]
out, seen = [], set()
for line in fetch().splitlines():
    try: e = json.loads(line)
    except Exception: continue
    w = e.get("word", "")
    if not AR.search(w) or " " in w.strip() or (e.get("pos") or "").lower() in SKIP_POS: continue
    lang = (e.get("lang_code") or e.get("lang") or "").lower()
    if lang and lang not in ("ar", "arabe", "arabic"): continue
    ar = w
    for f in e.get("forms", []) or []:
        fw = f.get("form", "")
        if AR.search(fw) and re.search(r"[ً-ْ]", fw) and re.sub(r"[ً-ْٰ]", "", fw) == re.sub(r"[ً-ْٰ]", "", w):
            ar = fw; break
    tr = ""
    for s in e.get("sounds", []) or []:
        if s.get("roman") or s.get("tags") and "romanization" in s.get("tags", []): tr = s.get("roman") or s.get("ipa", ""); break
    if not tr:
        for f in e.get("forms", []) or []:
            if "romanization" in (f.get("tags") or []) or "transliteration" in (f.get("tags") or []): tr = f.get("form", ""); break
    gl = []
    for s in e.get("senses", []) or []:
        for g in s.get("glosses", []) or []:
            g = short(g)
            if g and g not in gl: gl.append(g)
    if not gl: continue
    fr = " ; ".join(gl[:2])
    key = re.sub(r"[ً-ْٰ]", "", ar)
    if (key, fr) in seen: continue
    seen.add((key, fr)); out.append([ar, tr[:40], fr])
out.sort(key=lambda x: len(x[0]))
json.dump(out, open("app/dict-big.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("mots :", len(out), "| exemples :", out[:3], out[len(out)//2:len(out)//2+3])

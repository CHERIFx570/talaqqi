# Génère les fichiers mp3 manquants avec les voix neuronales Microsoft (edge-tts), puis écrit app/audio/index.json
import asyncio, json, os, sys
import edge_tts
items = json.load(open(sys.argv[1], encoding="utf-8"))
D = "app/audio"; os.makedirs(D, exist_ok=True)
sem = asyncio.Semaphore(4)
import re
def prep(t):
    # alif waṣla (ٱ) : prononcé « a » (article) ou « i » en début de phrase, muet au milieu de la phrase
    t = re.sub(r'(^|[.،,!؟?:«»\n]\s*)ٱ(?=ل)', r'\1اَ', t)
    t = re.sub(r'(^|[.،,!؟?:«»\n]\s*)ٱ', r'\1اِ', t)
    # « مِنْ » seul : la voix le lit mou (« mén ») → on écrit « مِينْ » pour un « i » net
    t = re.sub(r'(^|[\s.،,!؟?:«»"(]|وَ|فَ)مِنْ?(?=$|[\s.،,!؟?:«»")])', r'\1مِينْ', t)
    return t.replace('ٱ', 'ا')
async def one(it):
    p = os.path.join(D, it["file"])
    if os.path.exists(p) and os.path.getsize(p) > 500: return True
    for attempt in range(4):
        voice = it["voice"] if attempt < 3 else "ar-SA-HamedNeural"
        try:
            async with sem:
                await edge_tts.Communicate(prep(it["text"]), voice, rate=it.get("rate", "-10%"), pitch=it.get("pitch", "+0Hz")).save(p)
            if os.path.getsize(p) > 500: return True
        except Exception as e:
            print("retry", it["file"], e); await asyncio.sleep(3 * (attempt + 1))
    return False
async def main():
    res = await asyncio.gather(*[one(i) for i in items])
    keep = {i["file"] for i, ok in zip(items, res) if ok}
    for f in os.listdir(D):
        if f.endswith(".mp3") and f not in {i["file"] for i in items}: os.remove(os.path.join(D, f))
    json.dump(sorted(keep), open(os.path.join(D, "index.json"), "w"), separators=(",", ":"))
    json.dump({f: os.path.getsize(os.path.join(D, f)) for f in sorted(keep)}, open(os.path.join(D, "sizes.json"), "w"), separators=(",", ":"))
    print("ok", len(keep), "/", len(items))
asyncio.run(main())

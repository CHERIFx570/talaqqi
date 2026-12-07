"""Test d'écoute : plusieurs façons d'écrire « مِنْ » pour trouver celle que la voix lit bien « min » (et non « man »)."""
import asyncio, os, edge_tts
V = [("1", "مِنْ أَيْنَ أَنْتَ؟"), ("2", "مِن أَيْنَ أَنْتَ؟"), ("3", "مِنِ أَيْنَ أَنْتَ؟"), ("4", "مِينْ أَيْنَ أَنْتَ؟"), ("5", "مِنْ اَيْنَ أَنْتَ؟"),
     ("6", "أَنَا مِنْ تُوغُو."), ("7", "أَنَا مِن تُوغُو."), ("8", "أَنَا مِينْ تُوغُو.")]
D = "app/test-voix"; os.makedirs(D, exist_ok=True)
async def main():
    for k, t in V:
        await edge_tts.Communicate(t, "ar-SA-HamedNeural", rate="-12%", pitch="-4Hz").save(f"{D}/{k}.mp3")
    rows = "".join(f'<p><b>{k}.</b> <span dir="rtl" style="font-size:26px">{t}</span><br><audio controls src="{k}.mp3"></audio></p>' for k, t in V)
    open(f"{D}/index.html", "w").write(f'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Test voix</title><body style="font-family:sans-serif;padding:16px"><h2>Quel numéro dit bien « min » (et pas « man ») ?</h2>{rows}</body>')
asyncio.run(main())

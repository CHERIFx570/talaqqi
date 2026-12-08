"""Voix off de la publicité Talaqqi n°1 (une phrase par scène, pour caler le montage)."""
import asyncio, os, edge_tts
L = [
 "Tu veux enfin comprendre l'arabe ? Lire le Coran, parler, et être compris ?",
 "Talaki, c'est ton professeur d'arabe, directement dans ton téléphone.",
 "De l'alphabet jusqu'aux vraies conversations. Tous les niveaux.",
 "Chaque jour, une leçon courte, avec des voix arabes authentiques.",
 "Tu parles, l'application t'écoute, et corrige ta prononciation.",
 "Tu peux même appeler l'Oustaz, ton professeur, pour discuter en arabe.",
 "Tu apprends les trois cents mots qui reviennent le plus dans le Coran.",
 "Exercices express, histoires illustrées, et un dictionnaire de plus de huit mille mots.",
 "Elle te rappelle de réviser au bon moment, et tu gardes ta série.",
 "Commence gratuitement. Ensuite, touche Premium : un mois à deux mille neuf cents francs, ou trois mois à six mille cinq cents francs seulement.",
 "Paie par Mobile Money ou par carte, et ton accès s'ouvre tout de suite.",
 "Talaki. Ouvre le lien, et commence aujourd'hui.",
]
D = "ad/voix"; os.makedirs(D, exist_ok=True)
async def main():
    for i, t in enumerate(L, 1):
        await edge_tts.Communicate(t, "fr-FR-HenriNeural", rate="+4%", pitch="-2Hz").save(f"{D}/{i:02d}.mp3")
asyncio.run(main())

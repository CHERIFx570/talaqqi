# Serveur relais Talaqqi (Cloudflare Worker, gratuit)

Ce petit serveur garde la clé Gemini **en secret**. Une fois installé, tous les utilisateurs
ont le tuteur, le scanner et le traducteur sans rien configurer.

1. Créer un compte gratuit sur https://dash.cloudflare.com/sign-up (Cherif tape lui-même son e-mail et son mot de passe).
2. Workers & Pages → Create → Worker → nom : `talaqqi` → Deploy.
3. Edit code → remplacer tout par le contenu de `worker.js` → Deploy.
4. Settings → Variables and Secrets → Add → type **Secret**, nom `GEMINI_KEY`, valeur : la clé Gemini (Cherif la colle lui-même).
5. Copier l'adresse du worker (ex. `https://talaqqi.xxx.workers.dev`) dans `app/config.js` → `window.TALAQQI_PROXY`.

## Synchronisation et rappels (installés le 4 décembre 2026)
- Stockage KV « talaqqi-sync » relié au serveur (variable `SYNC`) dans `wrangler.jsonc`.
- Toutes les heures, le serveur envoie les rappels (au maximum 2 par jour et par personne, seulement si l'apprenant n'a pas encore pratiqué).
- Les clés des notifications (VAPID) sont créées automatiquement par le serveur et gardées dans le stockage KV : aucune clé à saisir.

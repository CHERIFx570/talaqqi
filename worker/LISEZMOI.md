# Serveur relais Talaqqi (Cloudflare Worker, gratuit)

Ce petit serveur garde la clé Gemini **en secret**. Une fois installé, tous les utilisateurs
ont le tuteur, le scanner et le traducteur sans rien configurer.

1. Créer un compte gratuit sur https://dash.cloudflare.com/sign-up (Cherif tape lui-même son e-mail et son mot de passe).
2. Workers & Pages → Create → Worker → nom : `talaqqi` → Deploy.
3. Edit code → remplacer tout par le contenu de `worker.js` → Deploy.
4. Settings → Variables and Secrets → Add → type **Secret**, nom `GEMINI_KEY`, valeur : la clé Gemini (Cherif la colle lui-même).
5. Copier l'adresse du worker (ex. `https://talaqqi.xxx.workers.dev`) dans `app/config.js` → `window.TALAQQI_PROXY`.

## Synchronisation entre appareils (étape à faire plus tard, avec l'accord de Cherif)
1. Cloudflare → Storage & databases → Workers KV → Create namespace « talaqqi-sync ».
2. Worker talaqqi → Settings → Bindings → Add binding → KV namespace, nom de variable `SYNC`, espace « talaqqi-sync ».
3. Dans `app/config.js`, mettre `window.TALAQQI_SYNC = true;` puis publier.
Le code du worker (route `/sync`) est déjà prêt ; sans le stockage KV, il répond « sync off » et l'application continue d'enregistrer sur le téléphone.

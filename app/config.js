/* Adresse du serveur relais (Cloudflare Worker) qui garde la clé Gemini en secret.
   Laisser vide tant que le serveur n'est pas installé. Exemple : "https://talaqqi.mon-compte.workers.dev" */
window.TALAQQI_PROXY = "https://talaqqi.cherifecomelitepro.workers.dev";
/* Synchronisation entre appareils : passe à true une fois le stockage « SYNC » (Cloudflare KV) relié au serveur relais. */
window.TALAQQI_SYNC = false;

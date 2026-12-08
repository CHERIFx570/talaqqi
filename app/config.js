/* Adresse du serveur relais (Cloudflare Worker) qui garde la clé Gemini en secret.
   Laisser vide tant que le serveur n'est pas installé. Exemple : "https://talaqqi.mon-compte.workers.dev" */
window.TALAQQI_PROXY = "https://talaqqi.cherifecomelitepro.workers.dev";
/* Synchronisation entre appareils : passe à true une fois le stockage « SYNC » (Cloudflare KV) relié au serveur relais. */
window.TALAQQI_SYNC = true;
/* Paiement Chariow : colle ici le lien de paiement de chaque formule (laisser vide = mode essai gratuit). */
window.TALAQQI_CHARIOW = { quarter: "https://talaqqi.mychariow.com/prd_42f80v80", month: "https://talaqqi.mychariow.com/prd_ita6emal", family: "https://talaqqi.mychariow.com/prd_uykzc4vd", year: "https://talaqqi.mychariow.com/prd_7odstlw8" };
for (const k in window.TALAQQI_CHARIOW) if (!window.TALAQQI_CHARIOW[k]) delete window.TALAQQI_CHARIOW[k];

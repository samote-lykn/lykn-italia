// ============================================================
//  CONFIGURAZIONE DEL SITO — è l'unico file da modificare
// ============================================================
//
// La config Firebase NON è un segreto: è pensata per stare nel codice
// del browser. La sicurezza la fanno le regole in firestore.rules.
//
// Finché manca PUBLIC_FIREBASE_API_KEY in .env, il sito viene generato in
// MODALITÀ DEMO con dati finti.

// Valori di Firebase: sul computer vengono dal file .env (vedi .env.example),
// nella pubblicazione dalle "Variables" del repository GitHub (Settings → Secrets and variables → Actions).
// Nel codice del browser Astro inserisce solo le variabili che iniziano con PUBLIC_.
const E = import.meta.env ?? (typeof process !== "undefined" ? process.env : {});
// In alternativa alle sei variabili separate: PUBLIC_FIREBASE_CONFIG con tutto l'oggetto firebaseConfig su una riga,
// come JSON oppure copiato così com'è dalla console ({ apiKey: "…", authDomain: "…", … }).
const FB = (() => {
  const raw = (E.PUBLIC_FIREBASE_CONFIG || "").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    try { // oggetto JavaScript: chiavi senza virgolette, apici singoli, virgola finale
      return JSON.parse(raw.replace(/;\s*$/, "").replace(/'/g, '"').replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":').replace(/,\s*}/g, "}"));
    } catch {
      console.warn("PUBLIC_FIREBASE_CONFIG non è leggibile: controlla che sia l'oggetto firebaseConfig su una riga.");
      return {};
    }
  }
})();

export const CONFIG = {
  // Nome della band (compare come testo, mai con il logo ufficiale: R-FAN-2).
  bandName: "LYKN",
  // Nome del fan site (D17).
  siteName: "LYKN Italia",
  // Motto della fanpage: in testata e nel footer.
  motto: ["Baby, Back in line.", "LYKN NEVER DIE!"],
  // Persone che si possono segnare su un evento (filtro "Persone presenti", D23).
  // "lykn" = tutto il gruppo: filtrando per un membro compaiono anche gli eventi del gruppo (D24).
  people: [["lykn", "LYKN"], ["nut", "Nut"], ["hong", "Hong"], ["tui", "Tui"], ["william", "William"], ["lego", "Lego"]],
  // Canali ufficiali (spec §20, R-V17-4..7). I campi "Canale ufficiale" del pannello, se compilati, hanno la precedenza.
  // ATTENZIONE: gli account dei membri vengono da siti di fan: verificali (spunta blu) prima di pubblicare.
  official: {
    band: {
      x: "https://x.com/LYKNofficial",
      instagram: "https://www.instagram.com/lykn_official/",
      tiktok: "https://www.tiktok.com/@lyknofficial",
      facebook: "https://www.facebook.com/LYKN",
      spotify: "https://open.spotify.com/intl-it/artist/16JoSyjAZcwB1b8SvkTSXj",
    },
    members: {
      nut: { x: "https://x.com/nnutdan", instagram: "https://www.instagram.com/nnutdan/", tiktok: "https://www.tiktok.com/@nnutdan", spotify: "https://open.spotify.com/artist/5I2NGkEmjjEJHvyiNHu5da" },
      hong: { x: "https://x.com/hongshihoshi03", instagram: "https://www.instagram.com/hongshihoshi/", tiktok: "https://www.tiktok.com/@hongshihoshi", spotify: "https://open.spotify.com/artist/0zuRIHsCTiWEwJFlt8iXTq" },
      tui: { x: "https://x.com/TuiChayatorn", instagram: "https://www.instagram.com/m.tuiiii/", tiktok: "https://www.tiktok.com/@m.tuiiii", spotify: "https://open.spotify.com/artist/6KetfJx33troRK1HfaurAG" },
      william: { x: "https://x.com/Williamjkp1", instagram: "https://www.instagram.com/williamjkp/", tiktok: "https://www.tiktok.com/@jkpwilliam", spotify: "https://open.spotify.com/artist/51sFFBq8BCtciQk7VqsDTJ" },
      lego: { x: "https://x.com/realxlg", instagram: "https://www.instagram.com/le_tsgo_eating/", tiktok: "https://www.tiktok.com/@lgeat", spotify: "https://open.spotify.com/artist/3GSFe2yYu6yHS0hI1k4ElL" },
    },
  },
  // Descrizione usata da Google e dalle anteprime social quando una pagina non ne ha una sua.
  description: "Fan site italiano non ufficiale dei LYKN: date dei concerti, video, musica, biografia e bacheca dei fan.",

  // Indirizzo del sito, senza "/" finale.
  //  - con dominio personalizzato: siteUrl "https://nomeband.it", base "/"
  //  - senza dominio:              siteUrl "https://UTENTE.github.io", base "/NOME-REPO/"
  siteUrl: "https://samote-lykn.github.io",
  base: "/lykn-italia/",

  // Repository GitHub "utente/nome-repo": serve al pulsante "Pubblica ora" del pannello.
  githubRepo: "samote-lykn/lykn-italia",

  firebase: {
    apiKey: FB.apiKey || E.PUBLIC_FIREBASE_API_KEY || "INSERISCI_API_KEY",
    authDomain: FB.authDomain || E.PUBLIC_FIREBASE_AUTH_DOMAIN || "INSERISCI.firebaseapp.com",
    projectId: FB.projectId || E.PUBLIC_FIREBASE_PROJECT_ID || "INSERISCI",
    storageBucket: FB.storageBucket || E.PUBLIC_FIREBASE_STORAGE_BUCKET || "INSERISCI.appspot.com",
    messagingSenderId: FB.messagingSenderId || E.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
    appId: FB.appId || E.PUBLIC_FIREBASE_APP_ID || "INSERISCI_APP_ID",
  },

  // §39 Firebase App Check con reCAPTCHA v3: chiave del SITO (pubblica). Vuota = App Check spento.
  appCheck: { siteKey: (E.PUBLIC_RECAPTCHA_SITE_KEY || "").trim() },

  // Statistiche visite (gratis, senza cookie → niente banner GDPR).
  // provider: "goatcounter" | "cloudflare" | null
  analytics: { provider: "goatcounter", id: "lyknitalia" },

};

export const DEMO_MODE = CONFIG.firebase.apiKey.startsWith("INSERISCI");

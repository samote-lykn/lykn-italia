// ============================================================
//  SITE CONFIGURATION — the only file to edit
// ============================================================
//
// The Firebase config is NOT a secret: it is meant to live in the
// browser code. Security comes from the rules in firestore.rules.
//
// While PUBLIC_FIREBASE_API_KEY is missing in .env, the site is built in
// DEMO MODE with made-up data.

// Firebase values: on your computer they come from .env (see .env.example),
// when publishing from the "Variables" of the GitHub repository (Settings → Secrets and variables → Actions).
// In the browser code Astro includes only the variables that start with PUBLIC_.
const E = import.meta.env ?? (typeof process !== "undefined" ? process.env : {});
// Instead of the six separate variables: PUBLIC_FIREBASE_CONFIG with the whole firebaseConfig object on one line,
// as JSON or copied as it is from the console ({ apiKey: "…", authDomain: "…", … }).
const FB = (() => {
  const raw = (E.PUBLIC_FIREBASE_CONFIG || "").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    try { // JavaScript object: unquoted keys, single quotes, trailing comma
      return JSON.parse(raw.replace(/;\s*$/, "").replace(/'/g, '"').replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":').replace(/,\s*}/g, "}"));
    } catch {
      console.warn("PUBLIC_FIREBASE_CONFIG can't be read: check that it is the firebaseConfig object on one line.");
      return {};
    }
  }
})();

export const CONFIG = {
  // Band name (shown as text, never with the official logo: R-FAN-2).
  bandName: "LYKN",
  // Fan site name (D17).
  siteName: "LYKN Italia",
  // Fanpage motto: in the header and the footer.
  motto: ["Baby, Back in line.", "LYKN NEVER DIE!"],
  // People who can be marked on an event ("Persone presenti" filter, D23).
  // "lykn" = the whole group: filtering by a member also shows the group events (D24).
  people: [["lykn", "LYKN"], ["nut", "Nut"], ["hong", "Hong"], ["tui", "Tui"], ["william", "William"], ["lego", "Lego"]],
  // Official channels (spec §20, R-V17-4..7). The panel's "Canale ufficiale" fields, when filled in, win.
  // WARNING: the members' accounts come from fan sites: check them (blue tick) before publishing.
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
  // Description used by Google and social previews when a page has none of its own.
  description: "Fan site italiano non ufficiale dei LYKN: date dei concerti, video, musica, biografia e bacheca dei fan.",

  // Site address, without the final "/".
  //  - with a custom domain:    siteUrl "https://bandname.com", base "/"
  //  - without a domain:        siteUrl "https://USER.github.io", base "/REPO-NAME/"
  siteUrl: "https://samote-lykn.github.io",
  base: "/lykn-italia/",

  // GitHub repository "user/repo-name": used by the panel's "Pubblica ora" button.
  githubRepo: "samote-lykn/lykn-italia",

  firebase: {
    apiKey: FB.apiKey || E.PUBLIC_FIREBASE_API_KEY || "INSERT_API_KEY",
    authDomain: FB.authDomain || E.PUBLIC_FIREBASE_AUTH_DOMAIN || "INSERT.firebaseapp.com",
    projectId: FB.projectId || E.PUBLIC_FIREBASE_PROJECT_ID || "INSERT",
    storageBucket: FB.storageBucket || E.PUBLIC_FIREBASE_STORAGE_BUCKET || "INSERT.appspot.com",
    messagingSenderId: FB.messagingSenderId || E.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
    appId: FB.appId || E.PUBLIC_FIREBASE_APP_ID || "INSERT_APP_ID",
  },

  // §39 Firebase App Check with reCAPTCHA v3: SITE key (public). Empty = App Check off.
  appCheck: { siteKey: (E.PUBLIC_RECAPTCHA_SITE_KEY || "").trim() },

  // Visit statistics (free, no cookies → no GDPR banner).
  // provider: "goatcounter" | "cloudflare" | null
  analytics: { provider: "goatcounter", id: "lyknitalia" },

};

export const DEMO_MODE = CONFIG.firebase.apiKey.startsWith("INSERT");

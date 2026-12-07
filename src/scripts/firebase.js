// Carica Firebase nel browser solo quando serve (commenti, "Ci sarò!", pannello admin).
import { CONFIG } from "../../site.config.mjs";

const FB = "https://www.gstatic.com/firebasejs/11.0.2";
let _fb = null;

export async function firebase() {
  if (_fb) return _fb;
  const [{ initializeApp }, fs, au] = await Promise.all([
    import(/* @vite-ignore */ `${FB}/firebase-app.js`),
    import(/* @vite-ignore */ `${FB}/firebase-firestore.js`),
    import(/* @vite-ignore */ `${FB}/firebase-auth.js`),
  ]);
  const app = initializeApp(CONFIG.firebase);
  // §39 R-BOT-6: lasciapassare App Check (reCAPTCHA v3, invisibile) prima di usare il database
  if (CONFIG.appCheck?.siteKey) {
    const ac = await import(/* @vite-ignore */ `${FB}/firebase-app-check.js`);
    ac.initializeAppCheck(app, { provider: new ac.ReCaptchaV3Provider(CONFIG.appCheck.siteKey), isTokenAutoRefreshEnabled: true });
  }
  _fb = { fs, au, db: fs.getFirestore(app), auth: au.getAuth(app) };
  return _fb;
}

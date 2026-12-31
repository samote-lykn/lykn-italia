// Loads Firebase in the browser only when needed (comments, admin panel).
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
  // §39 R-BOT-6: App Check pass (reCAPTCHA v3, invisible) before using the database
  if (CONFIG.appCheck?.siteKey) {
    const ac = await import(/* @vite-ignore */ `${FB}/firebase-app-check.js`);
    ac.initializeAppCheck(app, { provider: new ac.ReCaptchaV3Provider(CONFIG.appCheck.siteKey), isTokenAutoRefreshEnabled: true });
  }
  _fb = { fs, au, db: fs.getFirestore(app), auth: au.getAuth(app) };
  return _fb;
}

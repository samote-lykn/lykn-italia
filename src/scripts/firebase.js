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
  _fb = { fs, au, db: fs.getFirestore(app), auth: au.getAuth(app) };
  return _fb;
}

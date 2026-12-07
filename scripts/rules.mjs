// Genera firestore.deploy.rules da firestore.rules, mettendo l'UID dell'admin preso da .env (ADMIN_UID).
// Così l'UID non è scritto nei file del repository. Uso: npm run rules
// Poi: incolla firestore.deploy.rules in Firebase Console → Firestore → Regole → Pubblica
// (oppure: firebase deploy --only firestore).
import { readFileSync, writeFileSync } from "node:fs";

const uid = (process.env.ADMIN_UID || "").trim();
if (!/^[A-Za-z0-9]{20,40}$/.test(uid)) {
  console.error("ADMIN_UID mancante o non valido. Crea il file .env (vedi .env.example) con: ADMIN_UID=il-tuo-uid");
  process.exit(1);
}
const src = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
if (!src.includes("INSERISCI_UID_ADMIN")) {
  console.error("In firestore.rules non c'è il segnaposto INSERISCI_UID_ADMIN.");
  process.exit(1);
}
writeFileSync(new URL("../firestore.deploy.rules", import.meta.url), src.replaceAll("INSERISCI_UID_ADMIN", uid));
console.log("Creato firestore.deploy.rules: incollalo in Firestore → Regole → Pubblica.");

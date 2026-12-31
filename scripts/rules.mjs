// Creates firestore.deploy.rules from firestore.rules, with the admin UID taken from .env (ADMIN_UID).
// This way the UID isn't written in the repository files. Usage: npm run rules
// Then: paste firestore.deploy.rules in Firebase Console → Firestore → Rules → Publish
// (or: firebase deploy --only firestore).
import { readFileSync, writeFileSync } from "node:fs";

const uid = (process.env.ADMIN_UID || "").trim();
if (!/^[A-Za-z0-9]{20,40}$/.test(uid)) {
  console.error("ADMIN_UID is missing or not valid. Create the .env file (see .env.example) with: ADMIN_UID=your-uid");
  process.exit(1);
}
const src = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
if (!src.includes("INSERT_ADMIN_UID")) {
  console.error("firestore.rules doesn't contain the INSERT_ADMIN_UID placeholder.");
  process.exit(1);
}
writeFileSync(new URL("../firestore.deploy.rules", import.meta.url), src.replaceAll("INSERT_ADMIN_UID", uid));
console.log("Created firestore.deploy.rules: paste it in Firestore → Rules → Publish.");

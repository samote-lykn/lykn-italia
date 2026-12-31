// Run by GitHub Actions every hour: prints build=true only if Firestore has something
// more recent than the last publication (settings/meta.updatedAt vs the online build.json).
import { appendFileSync } from "node:fs";
import { CONFIG, DEMO_MODE } from "../site.config.mjs";
import { appCheckHeaders } from "../src/lib/appcheck-rest.js";

async function decide() {
  if (DEMO_MODE) return false;
  try {
    const metaUrl = `https://firestore.googleapis.com/v1/projects/${CONFIG.firebase.projectId}/databases/(default)/documents/settings/meta?key=${CONFIG.firebase.apiKey}`;
    const meta = await (await fetch(metaUrl, { headers: await appCheckHeaders(CONFIG.firebase) })).json();
    const updatedAt = meta.fields?.updatedAt?.timestampValue;
    if (!updatedAt) return false;
    const live = await (await fetch(new URL(CONFIG.base + "build.json", CONFIG.siteUrl), { cache: "no-store" })).json();
    return !live.updatedAt || new Date(updatedAt) > new Date(live.updatedAt);
  } catch (err) {
    console.log("Check failed, building again to be safe:", err.message);
    return true;
  }
}

const build = await decide();
console.log(`build=${build}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `build=${build}\n`);

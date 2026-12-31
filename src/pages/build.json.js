// Used by GitHub Actions to decide whether a new build is needed (D9).
import { getMeta } from "../lib/data.js";
export async function GET() {
  const meta = await getMeta();
  return new Response(JSON.stringify({ updatedAt: meta.updatedAt ? new Date(meta.updatedAt).toISOString() : null, builtAt: new Date().toISOString() }), {
    headers: { "Content-Type": "application/json" },
  });
}

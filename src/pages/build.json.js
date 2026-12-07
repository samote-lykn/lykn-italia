// Usato da GitHub Actions per decidere se serve una nuova build (D9).
import { getMeta } from "../lib/data.js";
export async function GET() {
  const meta = await getMeta();
  return new Response(JSON.stringify({ updatedAt: meta.updatedAt ? new Date(meta.updatedAt).toISOString() : null, builtAt: new Date().toISOString() }), {
    headers: { "Content-Type": "application/json" },
  });
}

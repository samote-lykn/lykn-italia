// §39 R-BOT-7: App Check pass for the reads made by the build and by the hourly check
// (Node, Firestore REST API). Uses the debug token APPCHECK_DEBUG_TOKEN (GitHub secret or .env):
// exchanges it once for an App Check token valid for an hour. Without a debug token it adds nothing.
let pending = null;
const debugToken = () =>
  (import.meta.env?.APPCHECK_DEBUG_TOKEN || (typeof process !== "undefined" ? process.env.APPCHECK_DEBUG_TOKEN : "") || "").trim();

/** Headers to add to the REST requests to Firestore. */
export function appCheckHeaders(fb) {
  const dbg = debugToken();
  if (!dbg) return Promise.resolve({});
  pending ||= fetch(`https://firebaseappcheck.googleapis.com/v1/projects/${fb.projectId}/apps/${fb.appId}:exchangeDebugToken?key=${fb.apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ debugToken: dbg }),
  }).then(async (res) => {
    if (!res.ok) throw new Error(`App Check: scambio del token di debug non riuscito (HTTP ${res.status}) ${await res.text()}`);
    const { token } = await res.json();
    return { "X-Firebase-AppCheck": token };
  });
  return pending;
}

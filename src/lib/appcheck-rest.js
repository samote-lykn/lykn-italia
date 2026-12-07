// §39 R-BOT-7: lasciapassare App Check per le letture fatte dalla build e dal controllo orario
// (Node, API REST di Firestore). Usa il token di debug APPCHECK_DEBUG_TOKEN (segreto di GitHub o .env):
// lo scambia una volta con un token App Check valido un'ora. Senza token di debug non aggiunge niente.
let pending = null;
const debugToken = () =>
  (import.meta.env?.APPCHECK_DEBUG_TOKEN || (typeof process !== "undefined" ? process.env.APPCHECK_DEBUG_TOKEN : "") || "").trim();

/** Intestazioni da aggiungere alle richieste REST a Firestore. */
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

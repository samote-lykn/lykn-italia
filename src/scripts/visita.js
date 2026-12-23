// "Novità dall'ultima visita" (spec §42, R-DIA-10). Nel browser resta solo la data del sito visto l'ultima volta:
// un evento è nuovo se è stato aggiunto dopo. Si usa la data di pubblicazione, non l'ora della visita, perché un evento
// inserito nel pannello compare sul sito solo alla pubblicazione successiva.
const PAUSA = 30 * 60000; // dopo mezz'ora senza pagine aperte comincia una nuova visita
const build = document.documentElement.dataset.build || "";

function leggi() {
  let v = null;
  try { v = JSON.parse(localStorage.getItem("visita")); } catch {}
  const now = Date.now();
  if (!v?.vista) v = { prima: "", vista: build, ora: now };
  else if (now - v.ora > PAUSA) v = { prima: v.vista, vista: build, ora: now };
  else v = { prima: v.prima || "", vista: build, ora: now };
  try { localStorage.setItem("visita", JSON.stringify(v)); } catch {}
  return v.prima;
}
/** Data del sito visto nella visita precedente, o "" alla prima visita (nessuna stella). */
export const primaVisita = leggi();
export const eNuovo = (createdAt) => Boolean(primaVisita && createdAt && createdAt > primaVisita);

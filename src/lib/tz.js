// Fusi orari degli eventi (spec §23). Condiviso tra la build e il browser.
// Un evento ha "date" (l'istante preciso) e "tz" (il fuso del luogo, quello in cui è stata scritta l'ora).
export const ROME = "Europe/Rome";
export const BANGKOK = "Asia/Bangkok";
export const QUICK_TZ = [BANGKOK, ROME]; // le scelte rapide nel pannello e nel modello Excel

/** Fuso di un evento: quelli inseriti prima della v1.10 sono in ora italiana (R-TZ-4). */
export const evTz = (ev) => (ev && ev.tz) || ROME;

const LOC = { it: "it-IT", en: "en-GB" };
const cache = new Map();
const KINDS = {
  date: { weekday: "short", day: "numeric", month: "long", year: "numeric" },
  short: { day: "numeric", month: "long", year: "numeric" },
  mon: { month: "short" },
  day: { day: "2-digit" },
};
/** Intl.DateTimeFormat in un fuso, con cache. */
export function dtf(lang, kind, tz = ROME) {
  const k = `${lang}|${kind}|${tz}`;
  if (!cache.has(k)) {
    const o = kind === "time"
      ? (lang === "en" ? { hour: "numeric", minute: "2-digit", hour12: true } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      : kind === "key" ? { year: "numeric", month: "2-digit", day: "2-digit" } : KINDS[kind];
    cache.set(k, new Intl.DateTimeFormat(kind === "key" ? "sv-SE" : LOC[lang] || LOC.it, { ...o, timeZone: tz }));
  }
  return cache.get(k);
}
export const fmtIn = (d, lang, kind, tz) => (d ? dtf(lang, kind, tz).format(d) : "");
/** Giorno "YYYY-MM-DD" nel fuso indicato. */
export const dayKeyIn = (d, tz = ROME) => dtf("it", "key", tz).format(d);

/** Minuti di scarto dal GMT di un fuso in un dato istante (es. Bangkok = 420). */
export function offsetMin(d, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(d).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return Math.round((asUtc - Math.floor(d.getTime() / 1000) * 1000) / 60000);
}

/** "2026-12-16" + "20:00" nel fuso tz → istante (Date). Calcolo fatto all'inserimento (R-TZ-1). */
export function zonedToDate(ymd, hm, tz) {
  const [y, mo, da] = ymd.split("-").map(Number);
  const [h, mi] = hm.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  let t = guess - offsetMin(new Date(guess), tz) * 60000;
  t = guess - offsetMin(new Date(t), tz) * 60000; // secondo giro per i cambi dell'ora legale
  return new Date(t);
}
/** Istante → "YYYY-MM-DDTHH:mm" nel fuso (per il campo datetime-local del pannello). */
export function toZonedInput(d, tz) {
  return `${dayKeyIn(d, tz)}T${dtf("it", "time", tz).format(d)}`;
}
/** ISO con lo scarto del fuso, per i dati di Google: 2026-12-16T20:00:00+07:00 (R-TZ-11). */
export function isoIn(d, tz) {
  const off = offsetMin(d, tz);
  const sign = off < 0 ? "-" : "+";
  const a = Math.abs(off);
  return `${toZonedInput(d, tz)}:00${sign}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}
/** "GMT+7", "GMT−5", "GMT+5:30" */
export function gmtLabel(tz, d = new Date()) {
  const off = offsetMin(d, tz);
  const a = Math.abs(off);
  return `GMT${off < 0 ? "−" : "+"}${Math.floor(a / 60)}${a % 60 ? ":" + String(a % 60).padStart(2, "0") : ""}`;
}
/** Nome della città di un fuso: "America/New_York" → "New York". */
export const cityOf = (tz) => tz.split("/").pop().replace(/_/g, " ");
/** Nome del fuso accanto agli orari (R-TZ-9): "ora italiana", "ora di Bangkok", "New York time"… */
export function tzName(tz, lang = "it") {
  if (tz === ROME) return lang === "en" ? "Italian time" : "ora italiana";
  return lang === "en" ? `${cityOf(tz)} time` : `ora di ${cityOf(tz)}`;
}
/** Fuso del dispositivo di chi visita (scelta "Automatico", D44). */
export const deviceTz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ROME; } catch { return ROME; }
};
/** Elenco completo dei fusi (se il browser lo conosce). */
export const allTz = () => {
  try { return Intl.supportedValuesOf("timeZone"); } catch { return [ROME, BANGKOK, "Europe/London", "America/New_York", "Asia/Tokyo"]; }
};
export const isTz = (tz) => {
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
};

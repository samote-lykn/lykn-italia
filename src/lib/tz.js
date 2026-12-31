// Event time zones (spec §23). Shared between the build and the browser.
// An event has "date" (the exact instant) and "tz" (the venue's zone, the one the time was written in).
export const ROME = "Europe/Rome";
export const BANGKOK = "Asia/Bangkok";
export const QUICK_TZ = [BANGKOK, ROME]; // the quick choices in the panel and in the Excel template

/** Zone of an event: those entered before v1.10 are in Italian time (R-TZ-4). */
export const evTz = (ev) => (ev && ev.tz) || ROME;

const LOC = { it: "it-IT", en: "en-GB" };
const cache = new Map();
const KINDS = {
  date: { weekday: "short", day: "numeric", month: "long", year: "numeric" },
  short: { day: "numeric", month: "long", year: "numeric" },
  mon: { month: "short" },
  day: { day: "2-digit" },
};
/** Intl.DateTimeFormat in a zone, with cache. */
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
/** Day "YYYY-MM-DD" in the given zone. */
export const dayKeyIn = (d, tz = ROME) => dtf("it", "key", tz).format(d);

/** Minutes of GMT offset of a zone at a given instant (e.g. Bangkok = 420). */
export function offsetMin(d, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(d).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return Math.round((asUtc - Math.floor(d.getTime() / 1000) * 1000) / 60000);
}

/** "2026-12-16" + "20:00" in zone tz → instant (Date). Computed when entered (R-TZ-1). */
export function zonedToDate(ymd, hm, tz) {
  const [y, mo, da] = ymd.split("-").map(Number);
  const [h, mi] = hm.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  let t = guess - offsetMin(new Date(guess), tz) * 60000;
  t = guess - offsetMin(new Date(t), tz) * 60000; // second pass for daylight saving changes
  return new Date(t);
}
/** Instant → "YYYY-MM-DDTHH:mm" in the zone (for the panel's datetime-local field). */
export function toZonedInput(d, tz) {
  return `${dayKeyIn(d, tz)}T${dtf("it", "time", tz).format(d)}`;
}
/** ISO with the zone offset, for Google's data: 2026-12-16T20:00:00+07:00 (R-TZ-11). */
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
/** City name of a zone: "America/New_York" → "New York". */
export const cityOf = (tz) => tz.split("/").pop().replace(/_/g, " ");
/** Zone name next to the times (R-TZ-9): "ora italiana", "ora di Bangkok", "New York time"… */
export function tzName(tz, lang = "it") {
  if (tz === ROME) return lang === "en" ? "Italian time" : "ora italiana";
  return lang === "en" ? `${cityOf(tz)} time` : `ora di ${cityOf(tz)}`;
}
/** Zone of the visitor's device ("Automatico" choice, D44). */
export const deviceTz = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ROME; } catch { return ROME; }
};
/** Full list of zones (if the browser knows it). */
export const allTz = () => {
  try { return Intl.supportedValuesOf("timeZone"); } catch { return [ROME, BANGKOK, "Europe/London", "America/New_York", "Asia/Tokyo"]; }
};
export const isTz = (tz) => {
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
};

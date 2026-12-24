// Riconosce se una riga importata parla di un evento già nel pannello (spec §43, R-AGG-1…4). Solo confronti, nessun salvataggio.
import { CONFIG } from "../../site.config.mjs";
import { dayKeyIn, evTz } from "./tz.js";

const GROUP = "lykn";
const MEMBERS = (CONFIG.people || []).map(([id]) => id).filter((id) => id !== GROUP);
const norm = (s) => String(s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
const HOLDER = /(^|[^\p{L}\p{N}])(da annunciare|da definire|da confermare|tba|tbd|tbc|to be (announced|confirmed|defined))(?![\p{L}\p{N}])/u;
// parole che non distinguono un evento dall'altro: articoli, "live" e i nomi delle persone (già confrontate a parte)
const COMMON = new Set([...MEMBERS, GROUP, "live", "the", "a", "an", "and", "with", "of", "at", "in", "on", "x", "e", "ed", "di", "del", "della", "dei", "con", "il", "la", "lo", "i", "gli", "le", "da", "per"]);

/** Titolo segnaposto: "Evento da annunciare – Nut", "TBA"… */
export const isPlaceholder = (title) => HOLDER.test(norm(title));

const words = (s) => {
  const all = norm(s).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
  const own = all.filter((w) => !COMMON.has(w));
  return new Set(own.length ? own : all);
};
function distance(a, b) { // Levenshtein, per gli errori di battitura
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
}
export const sameTitle = (a, b) => norm(a).replace(/\s+/g, " ") === norm(b).replace(/\s+/g, " ");

/** Titoli simili: almeno metà delle parole in comune, uno contenuto nell'altro, o quasi le stesse lettere. */
export function similarTitle(a, b) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return false;
  const common = [...A].filter((w) => B.has(w)).length, small = Math.min(A.size, B.size);
  if ((2 * common) / (A.size + B.size) >= 0.5) return true;
  if (common === small && (small > 1 || [...(A.size < B.size ? A : B)][0].length > 4)) return true;
  const x = [...A].sort().join(""), y = [...B].sort().join("");
  return 1 - distance(x, y) / Math.max(x.length, y.length) >= 0.8;
}

// "LYKN" e i cinque membri uno per uno sono la stessa cosa (R-AGG-2)
const peopleKey = (p = []) => (p.includes(GROUP) || MEMBERS.every((m) => p.includes(m)) ? GROUP : [...p].sort().join(","));

/** Eventi del pannello a cui può corrispondere la riga, dal più probabile. day: giorno della riga (AAAA-MM-GG). */
export function findMatches(ev, day, existing) {
  const mine = peopleKey(ev.people);
  return existing.filter((e) => e.date && dayKeyIn(e.date, evTz(e)) === day).map((e) => {
    if (sameTitle(e.title, ev.title)) return [3, e];
    const theirs = peopleKey(e.people), similar = similarTitle(e.title, ev.title);
    if (mine === theirs || !theirs) {
      if (similar) return [2, e];
      if (isPlaceholder(e.title) || isPlaceholder(ev.title)) return [1, e];
    } else if (!mine && similar) return [2, e];
    return [0, e];
  }).filter(([n]) => n).sort((a, b) => b[0] - a[0]).map(([, e]) => e);
}

const TEXT = ["title", "kind", "venue", "address", "city", "country", "ticketUrl", "description", "imageUrl", "imageAlt", "titleEn", "descriptionEn"];
/**
 * Solo i campi che cambiano sovrascrivendo old con ev (R-AGG-8): le celle vuote non cancellano niente.
 * Unica eccezione: il titolo inglese segnaposto sparisce quando arriva il titolo vero.
 */
export function patchFor(old, ev, { statusGiven = true } = {}) {
  const out = {};
  for (const k of TEXT) if (ev[k] && ev[k] !== String(old[k] ?? "").trim()) out[k] = ev[k];
  if (statusGiven && ev.status !== (old.status || "scheduled")) out.status = ev.status;
  if (ev.people.length && peopleKey(ev.people) !== peopleKey(old.people)) out.people = ev.people;
  if (!ev.noTime && (old.noTime || +ev.date !== +old.date || ev.tz !== evTz(old))) Object.assign(out, { date: ev.date, tz: ev.tz, noTime: false });
  if (out.title && !ev.titleEn && isPlaceholder(old.titleEn)) out.titleEn = "";
  return out;
}

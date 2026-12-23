// Calendario mensile degli eventi (spec §16.2). Stessa funzione per la build (HTML statico) e per il browser.
// I pallini mostrano chi c'è (R-CAL-2): un colore per membro, una stella per tutto il gruppo, un cerchio vuoto se non è indicato nessuno.
import { T, LOCALE } from "./i18n.js";

const pad = (n) => String(n).padStart(2, "0");
const cap = (s) => s[0].toUpperCase() + s.slice(1);

const monthNames = {}, weekNames = {};
function months(lang) {
  return (monthNames[lang] ||= Array.from({ length: 12 }, (_, m) =>
    new Intl.DateTimeFormat(LOCALE[lang], { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, m, 1)))));
}
function week(lang) {
  // 1 gennaio 2024 è un lunedì
  return (weekNames[lang] ||= Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.UTC(2024, 0, 1 + i));
    const f = (o) => new Intl.DateTimeFormat(LOCALE[lang], { weekday: o, timeZone: "UTC" }).format(d).replace(".", "");
    return [f("short"), f("long")];
  }));
}

export const monthLabel = (y, m, lang = "it") => `${cap(months(lang)[m])} ${y}`;
export const monthKey = (y, m) => `${y}-${pad(m + 1)}`;

/** events: [{ d: "YYYY-MM-DD", p: ["nut", …] }] → { "YYYY-MM-DD": [...] } */
export function groupByDay(events) {
  const out = {};
  for (const e of events) (out[e.d] ||= []).push(e);
  return out;
}

/** Pallini di un giorno, senza ripetizioni: "lykn" (gruppo), poi i membri nell'ordine di people, poi "none". */
export function dotsOf(evs, people) {
  const ids = new Set(evs.flatMap((e) => (e.p && e.p.length ? e.p : ["none"])));
  const order = [...people.map(([id]) => id), "none"];
  return order.filter((id) => ids.has(id));
}

/**
 * Tabella del mese m (0–11) dell'anno y. today = "YYYY-MM-DD" (Roma). base = URL della pagina Live.
 * opts: { buttons: giorni come pulsanti (nel browser aprono l'elenco del giorno), lang, people: [[id, nome]], colors: { id: "#hex" } }
 */
export function monthHtml(y, m, byDay, today, base, { lang = "it", people = [], colors = {}, buttons = false } = {}) {
  const t = T(lang);
  const names = Object.fromEntries(people);
  const startDow = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7; // lunedì = 0
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  let html = `<table class="cal-grid"><caption class="sr-only">${t("cal.caption", { m: monthLabel(y, m, lang) })}</caption><thead><tr>`;
  html += week(lang).map(([s, l]) => `<th scope="col" abbr="${l}">${s}</th>`).join("");
  html += "</tr></thead><tbody><tr>";
  let col = 0;
  for (; col < startDow; col++) html += "<td></td>";
  for (let d = 1; d <= days; d++) {
    const key = `${y}-${pad(m + 1)}-${pad(d)}`;
    const evs = byDay[key] || [];
    const cls = ["day", key < today && "past", key === today && "today"].filter(Boolean).join(" ");
    const cur = key === today ? ' aria-current="date"' : "";
    if (evs.length) {
      const ids = dotsOf(evs, people);
      const dots = ids.map((id) => id === "lykn" ? '<i class="dot g"></i>' : id === "none" ? '<i class="dot n"></i>' : `<i class="dot" style="--c:${colors[id] || "#5a9bf0"}"></i>`).join("");
      const who = ids.filter((id) => id !== "none").map((id) => names[id] || id);
      const label = [`${d} ${months(lang)[m]}`, evs.length === 1 ? t("cal.ev1") : t("cal.evN", { n: evs.length }), who.length && t("cal.with", { list: who.join(", ") })].filter(Boolean).join(", ");
      const inner = `data-key="${key}"${cur} aria-label="${label}"><span class="n">${d}</span><span class="dots" aria-hidden="true">${dots}</span>`;
      html += buttons ? `<td><button type="button" class="${cls} has" aria-pressed="false" ${inner}</button></td>` : `<td><a class="${cls} has" href="${base}?giorno=${key}" ${inner}</a></td>`;
    } else {
      html += `<td><span class="${cls}"${cur}><span class="n">${d}</span></span></td>`;
    }
    if (++col % 7 === 0 && d < days) html += "</tr><tr>";
  }
  for (; col % 7 !== 0; col++) html += "<td></td>";
  return html + "</tr></tbody></table>";
}

/** Primo mese dopo (y, m) che ha eventi, oppure null. */
export function nextMonthWithEvents(y, m, events) {
  const after = monthKey(y, m);
  const keys = [...new Set(events.map((e) => e.d.slice(0, 7)))].filter((k) => k > after).sort();
  if (!keys.length) return null;
  const [yy, mm] = keys[0].split("-").map(Number);
  return { y: yy, m: mm - 1 };
}

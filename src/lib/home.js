// Home (spec §42): biglietto, mascotte, prossimi 7 giorni e prossima data di ogni membro.
// Stessa funzione per la build (HTML già pronto) e per il browser: il sito si rigenera solo quando cambiano i dati,
// quindi "oggi" lo decide sempre l'orologio di chi guarda.
import { T, LOCALE, lp } from "./i18n.js";
import { dayKeyIn, evTz, fmtIn, tzName } from "./tz.js";
import { esc, icsFor } from "./util.js";

const GROUP = "lykn";
const LUNGO = 3 * 3600000; // durata predefinita di un evento, come nel file .ics
const dayNum = (key) => Math.round(Date.parse(key + "T12:00:00Z") / 86400000);
const keyPlus = (key, n) => new Date(Date.parse(key + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
const dayDate = (key) => new Date(key + "T12:00:00Z");
const fmt = (lang, o) => new Intl.DateTimeFormat(LOCALE[lang], { ...o, timeZone: "UTC" });

/** Evento → dati leggeri per il browser. */
export const compact = (e, kind) => ({
  id: e.id, s: e.slug, ti: e.title, k: kind, t: e.date.toISOString(), z: evTz(e), p: e.people || [],
  ...(e.noTime && { nt: 1 }), ...(e.venue && { v: e.venue }), ...(e.city && { c: e.city }), ...(e.address && { a: e.address }),
  ...(e.ticketUrl && { u: e.ticketUrl }), ...(e.createdAt && { n: e.createdAt.toISOString() }), ...(e.status === "postponed" && { r: 1 }),
});

/** Giorno dell'evento per chi guarda: senza orario resta quello del luogo (R-NT-6). */
export const dayOf = (e, tz) => dayKeyIn(new Date(e.t), e.nt ? e.z : tz);
const place = (e) => [e.v, e.c].filter(Boolean).join(", ");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** "ore 14:00 (ora italiana)" oppure "orario da definire". */
export function hourText(e, tz, lang) {
  const t = T(lang);
  return e.nt ? t("cd.notime") : t("h.at", { time: fmtIn(new Date(e.t), lang, "time", tz), tz: tzName(tz, lang) });
}
export function inDays(key, today, lang) {
  const t = T(lang), n = dayNum(key) - dayNum(today);
  return n <= 0 ? t("h.today") : n === 1 ? t("h.tomorrow") : t("h.in", { n });
}
const who = (e, names, lang) => {
  const ids = e.p.includes(GROUP) ? [GROUP] : e.p;
  const l = ids.map((id) => names[id]).filter(Boolean);
  return l.length > 1 ? l.slice(0, -1).join(", ") + T(lang)("cal.and") + l.at(-1) : l[0] || "";
};

/** Scheda piccola di un evento (settimana ed elenco del giorno). isNew: aggiunto dopo l'ultima visita (R-DIA-10). */
export function evHtml(e, { tz, lang, base, isNew = false, i = null }) {
  const t = T(lang);
  const line = [cap(hourText(e, tz, lang)), place(e)].filter(Boolean).join(", ");
  return `<a class="ev ${e.k}${isNew ? " nuovo" : ""}${i === null ? "" : " attacca"}"${i === null ? "" : ` style="--i:${i}"`} href="${base}${esc(e.s)}/"><span>${esc(e.ti)}</span>${e.r ? `<small>${t("status.postponed")}</small>` : ""}<small>${esc(line)}</small>${isNew ? `<small>${t("h.new")}</small>` : ""}</a>`;
}

/**
 * Tutto ciò che dipende dall'ora. events: eventi compatti in ordine di data; people: [[id, nome]].
 * → { ticket, mood: "sveglio"|"canta"|"dorme", voice, week, next: { id: testo } }
 */
export function homeView(events, { now = new Date(), tz, lang, people, base, isNew = () => false, animate = false }) {
  const t = T(lang);
  const names = Object.fromEntries(people);
  const today = dayKeyIn(now, tz);
  const live = events.map((e) => ({ ...e, d: dayOf(e, tz) }))
    .filter((e) => (e.nt ? e.d >= today : Date.parse(e.t) + LUNGO > now.getTime()));
  // nello stesso giorno prima gli eventi con un orario
  live.sort((a, b) => a.d.localeCompare(b.d) || (a.nt || 0) - (b.nt || 0) || a.t.localeCompare(b.t));
  const todays = live.filter((e) => e.d <= today);
  const concert = todays.find((e) => e.k === "concert");
  const first = concert || live[0];
  const second = live[live.indexOf(first) + 1] || live.find((e) => e !== first);
  const when = (e) => `${inDays(e.d, today, lang)}, ${fmt(lang, { weekday: "long", day: "numeric", month: "long" }).format(dayDate(e.d))}`;

  let ticket;
  if (first) {
    const ics = icsFor({ id: first.id, title: first.ti, date: new Date(first.t), noTime: first.nt, tz: first.z, venue: first.v, address: first.a, city: first.c });
    ticket = `
      <div class="pezzo corpo"><p class="giorno">${esc(when(first))}</p><h2 id="biglietto-titolo">${esc(first.ti)}</h2>
        <p>${esc([cap(hourText(first, tz, lang)), place(first)].filter(Boolean).join(", "))}${first.r ? ` <span class="badge">${t("status.postponed")}</span>` : ""}</p>
        <div class="azioni">${first.u ? `<a class="btn" href="${esc(first.u)}" target="_blank" rel="noopener">${t(first.k === "fanclub" ? "btn.join" : "btn.tickets")}</a>` : ""}<a class="btn" href="${esc(ics)}" download="${esc(first.s)}.ics" data-salva><span class="t-text-swap">${t("btn.addCal")}</span></a><button type="button" class="btn tk-open" data-ticket-open="${esc(first.s)}" aria-haspopup="dialog">${t("btn.ticket")}</button><a class="btn" href="${base}${esc(first.s)}/">${t("btn.details")}</a></div></div>
      ${second ? `<div class="pezzo talloncino"><p>${t("h.then")}</p><p class="tra">${esc(inDays(second.d, today, lang))}</p><h3><a href="${base}${esc(second.s)}/">${esc(second.ti)}</a></h3><p>${esc([cap(fmt(lang, { weekday: "long", day: "numeric" }).format(dayDate(second.d))), place(second)].filter(Boolean).join(", "))}</p></div>` : ""}`;
  } else {
    ticket = `<div class="pezzo corpo"><h2 id="biglietto-titolo">${t("next.none")}</h2><div class="azioni"><a class="btn" href="${base}">${t("btn.pastDates")}</a></div></div>`;
  }

  const mood = concert ? "canta" : todays.length ? "sveglio" : "dorme";
  const voice = concert ? t("h.sing") : todays.length ? (who(first, names, lang) ? t("h.awake", { who: who(first, names, lang) }) : t("h.awakeAny")) : t("h.sleep");

  const wd = fmt(lang, { weekday: "short" });
  let n = 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = keyPlus(today, i);
    // la settimana mostra anche gli eventi di oggi già finiti
    const evs = events.filter((e) => dayOf(e, tz) === key);
    return `<li><p class="data"><b>${+key.slice(8)}</b> ${i ? wd.format(dayDate(key)).replace(".", "") : t("h.today").toLowerCase()}</p><div>${evs.length
      ? evs.map((e) => evHtml(e, { tz, lang, base, isNew: isNew(e), i: animate ? n++ : null })).join("") : `<p class="libero">${t("h.free")}</p>`}</div></li>`;
  }).join("");

  const next = {};
  for (const [id] of people) {
    const e = live.find((x) => x.p.includes(id) || x.p.includes(GROUP));
    next[id] = e ? `${inDays(e.d, today, lang)}, ${fmt(lang, { weekday: "short", day: "numeric", month: "short" }).format(dayDate(e.d))}` : t("h.noDate");
  }
  return { ticket, solo: !second, mood, voice, week, next, fresh: live.filter(isNew).length };
}
export const eventsBase = (u, lang) => u(lp(lang, "/eventi/"));

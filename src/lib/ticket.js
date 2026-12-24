// Testi del ticket ricordo (spec §49), dall'evento compatto di home.js: stesso ticket dalla home e dalla pagina dell'evento.
import { T, LOCALE, KIND_KEY } from "./i18n.js";
import { BANGKOK, fmtIn } from "./tz.js";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** e: evento compatto · info: { people: [[id, nome]], site, logo, url } */
export function ticketData(e, info, lang) {
  const t = T(lang), date = new Date(e.t);
  // sempre ora thailandese (R-TCK-7); senza orario non si converte: vale il giorno scritto nell'evento
  const tz = e.nt ? e.z : BANGKOK;
  const f = (o) => new Intl.DateTimeFormat(LOCALE[lang], { ...o, timeZone: tz }).format(date);
  const people = info.people.filter(([id]) => e.p.includes(id)).map(([, name]) => name);
  return {
    slug: e.s, title: e.ti, kind: t(KIND_KEY[e.k]), day: f({ day: "numeric" }), month: f({ month: "short", year: "numeric" }),
    cols: [
      { label: t("tk.when"), value: cap(f({ weekday: "long", day: "numeric", month: "long" })), note: e.nt ? t("tk.noTime") : t("tk.time", { time: fmtIn(date, lang, "time", tz) }) },
      (e.v || e.c) && { label: t("tk.where"), value: e.v || e.c, note: e.v ? e.c || "" : "" },
      people.length && { label: t("tk.with"), value: people.join(", ") },
    ].filter(Boolean),
    warn: t("tk.warn"), owner: t("tk.owner"), site: info.site, logo: info.logo, credits: t("tk.credits", { url: info.url }),
  };
}

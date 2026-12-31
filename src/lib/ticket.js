// Texts of the keepsake ticket (spec §49), from the compact event of home.js: same ticket from the home and the event page.
import { T, LOCALE, KIND_KEY } from "./i18n.js";
import { BANGKOK, fmtIn } from "./tz.js";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** e: compact event · info: { people: [[id, name]], site, logo, url } */
export function ticketData(e, info, lang) {
  const t = T(lang), date = new Date(e.t);
  // always Thai time (R-TCK-7); without a time there is no conversion: the day written in the event counts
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

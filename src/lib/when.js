// Testo "quando" di un evento nel fuso giusto (spec §23). Usato dalla build e dal selettore del fuso nel browser.
import { T } from "./i18n.js";
import { fmtIn, dayKeyIn, tzName } from "./tz.js";

/**
 * d: istante dell'evento · evTz: fuso del luogo · viewTz: fuso scelto da chi guarda (nella build = evTz)
 * full: pagina dell'evento → prima l'ora del luogo, poi quella scelta se diversa (R-TZ-10, D47)
 */
export function whenText(d, evTz, viewTz, lang = "it", full = false, noTime = false) {
  const t = T(lang);
  // §30 R-NT-5: senza orario non si converte, la data è quella del luogo
  if (noTime) return t("when.notime", { date: fmtIn(d, lang, "date", evTz) });
  const main = full ? evTz : viewTz;
  let s = t("when", { date: fmtIn(d, lang, "date", main), time: fmtIn(d, lang, "time", main), tz: tzName(main, lang) });
  if (full && viewTz !== evTz) {
    const sameTime = fmtIn(d, lang, "time", viewTz) === fmtIn(d, lang, "time", evTz) && dayKeyIn(d, viewTz) === dayKeyIn(d, evTz);
    if (!sameTime) {
      const date = dayKeyIn(d, viewTz) === dayKeyIn(d, evTz) ? "" : fmtIn(d, lang, "short", viewTz) + ", ";
      s += " · " + t("when.alt", { date, time: fmtIn(d, lang, "time", viewTz), tz: tzName(viewTz, lang) });
    }
  }
  return s;
}

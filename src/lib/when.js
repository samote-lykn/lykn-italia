// "When" text of an event in the right zone (spec §23). Used by the build and by the zone picker in the browser.
import { T } from "./i18n.js";
import { fmtIn, dayKeyIn, tzName } from "./tz.js";

/**
 * d: instant of the event · evTz: venue's zone · viewTz: zone chosen by the viewer (in the build = evTz)
 * full: event page → the venue's time first, then the chosen one if different (R-TZ-10, D47)
 */
export function whenText(d, evTz, viewTz, lang = "it", full = false, noTime = false) {
  const t = T(lang);
  // §30 R-NT-5: without a time there is no conversion, the date is the venue's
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

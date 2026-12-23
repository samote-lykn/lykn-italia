// Calendario da seguire (§42 R-DIA-11), rigenerato a ogni pubblicazione. La versione inglese sta in en/calendario.ics.js.
import { getEvents } from "../lib/data.js";
import { icsFeed } from "../lib/util.js";
import { abs } from "../lib/seo.js";
import { L, lp } from "../lib/i18n.js";
import { CONFIG } from "../../site.config.mjs";

export async function feed(lang) {
  const from = Date.now() - 60 * 86400000; // gli eventi degli ultimi due mesi restano
  const events = (await getEvents()).filter((e) => e.date.getTime() > from).map((e) => [L(e, lang), abs(lp(lang, `/eventi/${e.slug}/`))]);
  return new Response(icsFeed(events, CONFIG.siteName), { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
}
export const GET = () => feed("it");

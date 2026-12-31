// Calendar to follow (§42 R-DIA-11), rebuilt at every publication. The English version is in en/calendar.ics.js.
import { getEvents } from "../lib/data.js";
import { icsFeed } from "../lib/util.js";
import { abs } from "../lib/seo.js";
import { L, lp } from "../lib/i18n.js";
import { CONFIG } from "../../site.config.mjs";

export async function feed(lang) {
  const from = Date.now() - 60 * 86400000; // the events of the last two months stay
  const events = (await getEvents()).filter((e) => e.date.getTime() > from).map((e) => [L(e, lang), abs(lp(lang, `/events/${e.slug}/`))]);
  return new Response(icsFeed(events, CONFIG.siteName), { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
}
export const GET = () => feed("it");

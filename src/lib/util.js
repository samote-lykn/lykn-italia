// Helper functions: HTML escaping, formatted text, dates, video embeds, .ics
import { fmtIn, dayKeyIn, ROME } from "./tz.js";

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Plain text → HTML: paragraphs on empty lines, **bold**, automatic links. */
export function richText(s = "") {
  return esc(s)
    .split(/\n{2,}/)
    .map((p) =>
      "<p>" +
      p
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>')
        .replace(/\n/g, "<br>") +
      "</p>"
    )
    .join("");
}

// Date and time formats in the page language (R-I18N-6). The zone is optional: without it, Italian time.
// For events the venue's zone is passed (spec §23, R-TZ-12); in the browser the zone picker changes it.
export const fmtDate = (d, lang = "it", tz = ROME) => fmtIn(d, lang, "date", tz);
/** Day "YYYY-MM-DD" (used by calendar and filters). */
export const dayKey = (d, tz = ROME) => dayKeyIn(d, tz);
export const fmtTime = (d, lang = "it", tz = ROME) => fmtIn(d, lang, "time", tz);
export const fmtDay = (d, lang = "it", tz = ROME) => ({
  dd: dayKey(d, tz).slice(8, 10),
  mon: fmtIn(d, lang, "mon", tz).replace(".", ""),
});

/** Recognises YouTube / Instagram / TikTok and returns an iframe, otherwise null. */
export function embedFor(url = "") {
  let m;
  if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)))
    return { platform: "youtube", vertical: url.includes("/shorts/"), src: `https://www.youtube-nocookie.com/embed/${m[1]}` };
  if ((m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/)))
    return { platform: "instagram", vertical: true, src: `https://www.instagram.com/${m[1]}/${m[2]}/embed` };
  if ((m = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/)))
    return { platform: "tiktok", vertical: true, src: `https://www.tiktok.com/embed/v2/${m[1]}` };
  if ((m = url.match(/open\.spotify\.com\/(?:intl-\w+\/)?(album|track|playlist|artist)\/(\w+)/)))
    return { platform: "spotify", audio: true, tall: m[1] !== "track", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}` };
  return null;
}

export function platformOf(url = "") {
  if (/youtu/.test(url)) return "YouTube";
  if (/instagram/.test(url)) return "Instagram";
  if (/tiktok/.test(url)) return "TikTok";
  if (/spotify/.test(url)) return "Spotify";
  if (/bandcamp/.test(url)) return "Bandcamp";
  if (/music\.apple/.test(url)) return "Apple Music";
  if (/soundcloud/.test(url)) return "SoundCloud";
  return "Link";
}

/** .ics file for "add to calendar" (default length 3h). */
// §30 R-NT-8: without a time the event is "all day" (venue's day, end = next day)
const allDay = (ev) => {
  const k = dayKeyIn(ev.date, ev.tz || ROME);
  const next = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10) + 1)).toISOString().slice(0, 10);
  return [k.replace(/-/g, ""), next.replace(/-/g, "")];
};
/** The VEVENT lines of an event. url: event page, only in the calendar to follow. */
function vevent(ev, stamp, url) {
  const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(ev.date.getTime() + 3 * 3600000);
  const [d0, d1] = ev.noTime ? allDay(ev) : [];
  const txt = (s) => String(s ?? "").replace(/[,;\\]/g, (c) => "\\" + c).replace(/\r?\n/g, "\\n");
  return [
    "BEGIN:VEVENT",
    `UID:${ev.id}@band-site`, `DTSTAMP:${f(stamp)}`, ...(ev.noTime ? [`DTSTART;VALUE=DATE:${d0}`, `DTEND;VALUE=DATE:${d1}`] : [`DTSTART:${f(ev.date)}`, `DTEND:${f(end)}`]),
    `SUMMARY:${txt(ev.title)}`, `LOCATION:${txt([ev.venue, ev.address, ev.city].filter(Boolean).join(", "))}`,
    `DESCRIPTION:${txt(ev.description)}`, ...(url ? [`URL:${url}`] : []), ...(ev.status === "cancelled" ? ["STATUS:CANCELLED"] : []), "END:VEVENT",
  ];
}
// RFC 5545: lines of 75 bytes at most, longer ones continue with a space
const fold = (line) => {
  const enc = new TextEncoder();
  let out = "", n = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > 74) { out += "\r\n "; n = 1; }
    out += ch; n += b;
  }
  return out;
};
const vcalendar = (head, body) => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//band-site//IT", ...head, ...body, "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";

export function icsFor(ev) {
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(vcalendar([], vevent(ev, new Date())));
}
/** Calendar to follow (§42 R-DIA-11): all the events in a single file. events: [[event, url]]. */
export function icsFeed(events, name) {
  const now = new Date();
  return vcalendar(["METHOD:PUBLISH", `X-WR-CALNAME:${name}`, "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H"], events.flatMap(([ev, url]) => vevent(ev, now, url)));
}

export function gcalFor(ev) {
  const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(ev.date.getTime() + 3 * 3600000);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: ev.noTime ? allDay(ev).join("/") : `${f(ev.date)}/${f(end)}`,
    location: [ev.venue, ev.address, ev.city].filter(Boolean).join(", "),
    details: ev.description || "",
  });
  return "https://calendar.google.com/calendar/render?" + p;
}

export const slugify = (s = "") =>
  String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

/** Slug of an event: date-city-venue, e.g. 2026-12-16-milano-circolo-arci */
export function eventSlug(ev) {
  const d = ev.date instanceof Date ? ev.date : new Date(ev.date);
  const ymd = dayKeyIn(d, ev.tz || ROME); // the date at the event's venue (R-TZ-6)
  return [ymd, slugify(ev.city), slugify(ev.venue || ev.title)].filter(Boolean).join("-");
}

/** Cuts a text for the meta description (~155 characters, at a word end). */
export function excerpt(s = "", n = 155) {
  const t = String(s).replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  return t.slice(0, t.lastIndexOf(" ", n - 1)) + "…";
}

/** Date without the weekday, for SEO titles and descriptions: "16 dicembre 2026". */
export const fmtDateShort = (d, lang = "it", tz = ROME) => fmtIn(d, lang, "short", tz);

// colour of each member's card, chosen in the panel (D15), in the light tones of §42; the names are saved in the database
export const TINTS = { oro: "#F2B90F", blu: "#5A9BF0", rosso: "#E5535A", rosa: "#F48DB6", viola: "#A98BE8", verde: "#4BB98A", default: "#5A9BF0" };

// initial colours, used when the Bio section is off and the member pages aren't there
export const BASE_COLORS = { nut: "rosso", hong: "verde", tui: "oro", william: "blu", lego: "rosa" };

/** Colour of each person's dot in the calendar (R-CAL-2): the colour of the member's card (Bio page with the same slug). */
export function personColors(people = [], pages = []) {
  const out = {};
  for (const [id] of people) {
    if (id === "lykn") continue;
    const page = pages.find((p) => p.type === "member" && p.slug === id);
    out[id] = TINTS[page?.color] || TINTS[BASE_COLORS[id]] || TINTS.default;
  }
  return out;
}

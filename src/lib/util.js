// Funzioni di supporto: escape HTML, testo formattato, date, embed video, .ics
import { fmtIn, dayKeyIn, ROME } from "./tz.js";

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Testo semplice → HTML: paragrafi su riga vuota, **grassetto**, link automatici. */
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

// Formati di data e ora nella lingua della pagina (R-I18N-6). Il fuso è facoltativo: senza, ora italiana.
// Per gli eventi si passa il fuso del luogo (spec §23, R-TZ-12); nel browser lo cambia il selettore del fuso.
export const fmtDate = (d, lang = "it", tz = ROME) => fmtIn(d, lang, "date", tz);
/** Giorno "YYYY-MM-DD" (usato da calendario e filtri). */
export const dayKey = (d, tz = ROME) => dayKeyIn(d, tz);
export const fmtTime = (d, lang = "it", tz = ROME) => fmtIn(d, lang, "time", tz);
export const fmtDay = (d, lang = "it", tz = ROME) => ({
  dd: dayKey(d, tz).slice(8, 10),
  mon: fmtIn(d, lang, "mon", tz).replace(".", ""),
});

/** Riconosce YouTube / Instagram / TikTok e restituisce un iframe, altrimenti null. */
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

/** File .ics per "aggiungi al calendario" (durata predefinita 3h). */
// §30 R-NT-8: senza orario l'evento è "tutto il giorno" (giorno del luogo, fine = giorno dopo)
const allDay = (ev) => {
  const k = dayKeyIn(ev.date, ev.tz || ROME);
  const next = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10) + 1)).toISOString().slice(0, 10);
  return [k.replace(/-/g, ""), next.replace(/-/g, "")];
};
export function icsFor(ev) {
  const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(ev.date.getTime() + 3 * 3600000);
  const [d0, d1] = ev.noTime ? allDay(ev) : [];
  const txt = (s = "") => s.replace(/[,;\\]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//band-site//IT", "BEGIN:VEVENT",
    `UID:${ev.id}@band-site`, `DTSTAMP:${f(new Date())}`, ...(ev.noTime ? [`DTSTART;VALUE=DATE:${d0}`, `DTEND;VALUE=DATE:${d1}`] : [`DTSTART:${f(ev.date)}`, `DTEND:${f(end)}`]),
    `SUMMARY:${txt(ev.title)}`, `LOCATION:${txt([ev.venue, ev.address, ev.city].filter(Boolean).join(", "))}`,
    `DESCRIPTION:${txt(ev.description)}`, "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(body);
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

/** Slug di un evento: data-città-locale, es. 2026-12-16-milano-circolo-arci */
export function eventSlug(ev) {
  const d = ev.date instanceof Date ? ev.date : new Date(ev.date);
  const ymd = dayKeyIn(d, ev.tz || ROME); // la data del luogo dell'evento (R-TZ-6)
  return [ymd, slugify(ev.city), slugify(ev.venue || ev.title)].filter(Boolean).join("-");
}

/** Taglia un testo per la meta description (~155 caratteri, a fine parola). */
export function excerpt(s = "", n = 155) {
  const t = String(s).replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  return t.slice(0, t.lastIndexOf(" ", n - 1)) + "…";
}

/** Data senza giorno della settimana, per titoli e descrizioni SEO: "16 dicembre 2026". */
export const fmtDateShort = (d, lang = "it", tz = ROME) => fmtIn(d, lang, "short", tz);

// colore della carta di ogni membro, scelto nel pannello (D15), nei toni della palette "Notte azzurra"
export const TINTS = { oro: "#C9A24A", blu: "#4C9BE8", rosso: "#D45A73", viola: "#8E6BE0", verde: "#3BB89A", default: "#4C9BE8" };

/** Colore del pallino di ogni persona nel calendario (R-CAL-2): il colore della carta del membro (pagina Bio con lo stesso slug). */
export function personColors(people = [], pages = []) {
  const out = {};
  for (const [id] of people) {
    if (id === "lykn") continue;
    const page = pages.find((p) => p.type === "member" && p.slug === id);
    out[id] = TINTS[page?.color] || TINTS.default;
  }
  return out;
}

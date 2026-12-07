// Dati strutturati schema.org (JSON-LD) e URL assoluti.
import { isoIn, evTz, dayKeyIn } from "./tz.js";
import { CONFIG } from "../../site.config.mjs";
import { lp, T, kindOf } from "./i18n.js";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Percorso interno con il base path, es. u("/eventi/") → "/nome-band/eventi/" */
export const u = (p = "/") => BASE + p;
/** URL assoluto, es. abs("/eventi/") → "https://nomeband.it/eventi/" */
export const abs = (p = "/") => new URL(u(p), CONFIG.siteUrl).href;
/** URL assoluto per un'immagine (lascia stare quelle già assolute). */
export const absImg = (src) => (!src ? "" : /^https?:\/\//.test(src) ? src : abs(src.startsWith("/") ? src : "/" + src));

const SOCIALS = ["instagram", "youtube", "tiktok", "spotify", "facebook"];
/**
 * Canali ufficiali della band (R-FAN-5, R-V17-4/6): il campo del pannello se compilato, altrimenti site.config.mjs.
 * Restituisce [[chiave, etichetta, url]]; l'etichetta "label" (sito dell'etichetta) la traduce chi la mostra.
 */
export function bandChannels(settings = {}) {
  const c = CONFIG.official?.band || {};
  return [
    ["x", "X", settings.officialX || c.x],
    ["instagram", "Instagram", settings.officialInstagram || c.instagram],
    ["tiktok", "TikTok", settings.officialTiktok || c.tiktok],
    ["facebook", "Facebook", settings.officialFacebook || c.facebook],
    ["youtube", "YouTube", settings.officialYoutube || c.youtube],
    ["spotify", "Spotify", settings.officialSpotify || c.spotify],
    ["label", "label", settings.officialLabel || c.label],
  ].filter(([, , url]) => url);
}
/**
 * Account personali di un membro (R-V17-5, R-V17-8): i campi della sua pagina Bio nel pannello,
 * altrimenti site.config.mjs (cercato per slug della pagina = id di CONFIG.people).
 */
export function memberChannels(page = {}) {
  const c = CONFIG.official?.members?.[page.slug] || {};
  return [
    ["x", "X", page.socialX || c.x],
    ["instagram", "Instagram", page.socialInstagram || c.instagram],
    ["tiktok", "TikTok", page.socialTiktok || c.tiktok],
    ["spotify", "Spotify", page.socialSpotify || c.spotify], // §36 R-SPOT-12
  ].filter(([, , url]) => url);
}
const officialLinks = (settings = {}) => bandChannels(settings).map(([, , url]) => url);

/*
 * R-FAN-10: il sito è un WebSite pubblicato dalla fanpage (Organization).
 * La band è un MusicGroup con sameAs verso i profili ufficiali: non dichiariamo mai che questo sito è suo.
 */
export function fanClub(settings = {}) {
  return {
    "@type": "Organization",
    "@id": abs("/") + "#fanclub",
    name: CONFIG.siteName,
    url: abs("/"),
    logo: abs("/logo-512.png"), // §33 R-LOGO-6
    ...(settings.contactEmail && { email: settings.contactEmail }),
    ...(SOCIALS.some((k) => settings[k]) && { sameAs: SOCIALS.map((k) => settings[k]).filter(Boolean) }),
  };
}

export function website(settings = {}, lang = "it") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: CONFIG.siteName,
    url: abs(lp(lang, "/")),
    inLanguage: lang,
    description: T(lang)("site.desc", { band: CONFIG.bandName }),
    publisher: fanClub(settings),
    about: { "@id": abs("/") + "#band" },
  };
}

export function bandRef(settings) {
  const sameAs = officialLinks(settings);
  return { "@type": "MusicGroup", "@id": abs("/") + "#band", name: CONFIG.bandName, ...(sameAs.length && { sameAs }) };
}

export function musicGroup(settings, members = [], lang = "it") {
  const sameAs = officialLinks(settings);
  return {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    "@id": abs("/") + "#band",
    name: CONFIG.bandName,
    ...(sameAs.length && { url: sameAs[0], sameAs }),
    ...(members.length && {
      member: members.map((m) => ({
        "@type": "OrganizationRole",
        member: { "@type": "Person", name: m.title, url: abs(lp(lang, `/bio/${m.slug}/`)), ...(memberChannels(m).length && { sameAs: memberChannels(m).map(([, , u]) => u) }) },
        ...(m.role && { roleName: m.role }),
      })),
    }),
  };
}

const STATUS = { scheduled: "EventScheduled", cancelled: "EventCancelled", postponed: "EventPostponed" };

export function musicEvent(ev, settings, lang = "it") {
  const end = new Date(ev.date.getTime() + 3 * 3600000);
  const image = absImg(ev.imageUrl);
  const kind = kindOf(ev);
  const fanEvent = kind === "fanclub";
  return {
    "@context": "https://schema.org",
    // R-EV-12: concerto = MusicEvent con la band come performer; evento ufficiale = Event con la band come performer;
    // evento della fanpage = Event organizzato da noi
    "@type": kind === "concert" ? "MusicEvent" : "Event",
    name: fanEvent ? ev.title : `${CONFIG.bandName} — ${ev.title}`,
    // con lo scarto del fuso del luogo (spec §23, R-TZ-11), es. 2026-12-16T20:00:00+07:00
    // §30 R-NT-9: senza orario solo la data (es. 2026-12-09)
    ...(ev.noTime ? { startDate: dayKeyIn(ev.date, evTz(ev)) } : { startDate: isoIn(ev.date, evTz(ev)), endDate: isoIn(end, evTz(ev)) }),
    eventStatus: `https://schema.org/${STATUS[ev.status] || "EventScheduled"}`,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: abs(lp(lang, `/eventi/${ev.slug}/`)),
    ...(ev.description && { description: ev.description }),
    ...(image && { image: [image] }),
    location: {
      "@type": "Place",
      name: ev.venue || ev.city || ev.title,
      address: {
        "@type": "PostalAddress",
        ...(ev.address && { streetAddress: ev.address }),
        ...(ev.city && { addressLocality: ev.city }),
        addressCountry: (ev.country || "IT").toUpperCase(),
      },
    },
    ...(fanEvent ? { organizer: fanClub(settings) } : { performer: bandRef(settings) }),
    ...(ev.ticketUrl && { offers: { "@type": "Offer", url: ev.ticketUrl, availability: "https://schema.org/InStock" } }),
  };
}

const RELEASE = { album: "AlbumRelease", ep: "EPRelease", single: "SingleRelease" };

export function release(r, lang = "it") {
  const base = {
    "@context": "https://schema.org",
    name: r.title,
    ...(r.titleTh && { alternateName: r.titleTh }), // §36 R-SPOT-7
    url: abs(lp(lang, `/musica/${r.slug}/`)),
    byArtist: r.artist && r.artist !== "lykn"
      ? { "@type": "Person", name: (CONFIG.people || []).find(([id]) => id === r.artist)?.[1] || r.artist, memberOf: bandRef() }
      : bandRef(),
    ...(r.featuring && { contributor: r.featuring.split(/,| e | and | & /).map((n) => ({ "@type": "Person", name: n.trim() })).filter((p) => p.name) }),
    ...(r.date && { datePublished: r.date.toISOString().slice(0, 10) }),
    ...(r.coverUrl && { image: absImg(r.coverUrl) }),
    ...(r.description && { description: r.description }),
    sameAs: [r.spotifyUrl, r.youtubeUrl, r.otherUrl].filter(Boolean),
  };
  return r.type === "single"
    ? { ...base, "@type": "MusicRecording" }
    : { ...base, "@type": "MusicAlbum", albumReleaseType: `https://schema.org/${RELEASE[r.type] || "AlbumRelease"}`,
        ...(r.tracks && { track: String(r.tracks).split("\n").map((x) => x.trim()).filter(Boolean).map((name, i) => ({ "@type": "MusicRecording", name, position: i + 1 })) }) };
}

export function blogPosting(p, settings, lang = "it") {
  const image = absImg(p.imageUrl);
  const url = abs(lp(lang, `/news/${p.slug}/`));
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    inLanguage: p.untranslated ? "it" : lang,
    url,
    mainEntityOfPage: url,
    ...(p.date && { datePublished: p.date.toISOString(), dateModified: p.date.toISOString() }),
    ...(image && { image: [image] }),
    author: fanClub(settings),
    publisher: fanClub(settings),
  };
}

/** crumbs: [["Live", "/eventi/"], ["Titolo", "/eventi/slug/"]] — la Home viene aggiunta da sola. */
export function breadcrumbs(crumbs, lang = "it") {
  const all = [[T(lang)("home"), "/"], ...crumbs].map(([n, p]) => [n, lp(lang, p)]);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

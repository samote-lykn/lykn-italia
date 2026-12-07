// Pannello admin (spec §24): login unico, menu a tutto schermo, dashboard, liste con filtri, modifica in un riquadro a parte.
// Dopo ogni salvataggio aggiorna settings/meta.updatedAt: la build oraria lo usa per sapere se rigenerare il sito.
import { CONFIG, DEMO_MODE } from "../../site.config.mjs";
import { firebase } from "./firebase.js";
import { esc, fmtDate, slugify, eventSlug, TINTS, personColors } from "../lib/util.js";
import { ROME, BANGKOK, QUICK_TZ, evTz, zonedToDate, toZonedInput, tzName, allTz, gmtLabel, cityOf, fmtIn } from "../lib/tz.js";
import { defaultRecipients, recipientsDoc, RECIPIENTS_DOC, GROUP } from "../lib/recipients.js";
import { ib, il, ico, bt, lt } from "./admin-icons.js";
import { SITE_SECTIONS, isOn } from "../lib/sections.js";

const $main = document.getElementById("main-in");
const $sec = document.getElementById("sec");
const $tools = document.getElementById("top-tools");
const BASE = import.meta.env.BASE_URL;

const SEO_FIELDS = [
  ["seoTitle", "Titolo SEO (facoltativo, max 60 caratteri: vuoto = automatico)", "text", false, 60],
  ["seoDescription", "Descrizione SEO (facoltativa, max 155 caratteri: vuoto = automatica)", "textarea-short", false, 155],
];
// Versione inglese (spec §18.3, R-I18N-9): tutti facoltativi. Se vuoti, la pagina inglese mostra il testo italiano.
const EN = (label) => `🇬🇧 ${label} in inglese (facoltativo)`;
const SEO_EN = [
  ["seoTitleEn", EN("Titolo SEO"), "text", false, 60],
  ["seoDescriptionEn", EN("Descrizione SEO"), "textarea-short", false, 155],
];

const PEOPLE = CONFIG.people || [];
const MEMBERS = PEOPLE.filter(([id]) => id !== "lykn"); // i cinque membri, senza il gruppo
const personName = (id) => PEOPLE.find(([p]) => p === id)?.[1] || id;
const has = (text, q) => String(text || "").toLowerCase().includes(q.trim().toLowerCase());

// Piattaforma dei video (R-ADM-6)
const PLATFORMS = [["youtube", "YouTube"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["other", "Altro"]];
const platformOf = (url = "") => /youtu\.?be/i.test(url) ? "youtube" : /instagram\.com/i.test(url) ? "instagram" : /tiktok\.com/i.test(url) ? "tiktok" : "other";
const ytId = (url = "") => url.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/)?.[1];

const MONTH_YEAR = new Intl.DateTimeFormat("it", { month: "long", year: "numeric", timeZone: ROME });
const dateLabel = (d) => !d.date ? "" : d.precision === "year" ? String(d.date.getFullYear()) : d.precision === "month" ? MONTH_YEAR.format(d.date) : fmtDate(d.date);

// Contenuti a cui manca la versione inglese (dashboard, R-ADM-15)
function missingEn(col, d) {
  if (col === "events") return !d.titleEn || (!!d.description && !d.descriptionEn);
  if (col === "posts") return !d.titleEn || !d.bodyEn;
  if (col === "releases") return !!d.description && !d.descriptionEn;
  if (col === "screen" || col === "photocards") return !d.titleEn || (!!d.description && !d.descriptionEn);
  return false;
}

// Definizione delle sezioni editabili. Aggiungere un campo qui = compare nel riquadro di modifica.
// slug: come generarlo alla creazione. Dopo resta fisso (R-SEO-3).
// Discografia: icone dei link presenti nella riga (Spotify, YouTube, altro), cliccabili
const REL_LINKS = [["spotifyUrl", "spotify", "Spotify"], ["youtubeUrl", "youtube", "YouTube"], ["otherUrl", "link", "altro link"]];
const relLinks = (d) => {
  const a = REL_LINKS.filter(([k]) => d[k]).map(([k, i, n]) => `<a class="rel-link ${i}" href="${esc(d[k])}" target="_blank" rel="noopener" aria-label="Apri &quot;${esc(d.title)}&quot; su ${n}" title="${n}">${ico(i)}</a>`);
  return a.length ? ` <span class="rel-links">${a.join("")}</span>` : "";
};

const SECTIONS = {
  events: {
    label: "Eventi", one: "evento", nuovo: "Nuovo evento", orderBy: ["date", "desc"], slug: eventSlug, path: "eventi",
    row: (d) => `${fmtDate(d.date, "it", evTz(d))}, ${d.noTime ? "orario da definire" : fmtIn(d.date, "it", "time", evTz(d))} <span class="muted">(${tzName(evTz(d))})</span> — <strong>${esc(d.title)}</strong> <span class="muted">${esc(d.city || "")}${(d.people || []).length ? " · " + esc(d.people.map(personName).join(", ")) : ""}${d.status && d.status !== "scheduled" ? " · " + esc(d.status) : ""}</span>`,
    fields: [
      ["title", "Titolo", "text", true], ["date", "Data e ora (come te la passano)", "datetime-tz", true],
      ["kind", "Tipologia", "select:concert=Concerto|official=Evento ufficiale (fan meeting, dirette, TV…)|fanclub=Evento fanpage", true],
      ["people", "Persone presenti (per tutto il gruppo basta LYKN)", "people"],
      ["status", "Stato", "select:scheduled=In programma|postponed=Rinviato|cancelled=Annullato", true],
      ["venue", "Locale"], ["address", "Indirizzo"], ["city", "Città"],
      ["country", "Paese (codice di 2 lettere, es. TH, IT; vuoto = IT)"],
      ["ticketUrl", "Link biglietti (solo rivenditori ufficiali)", "url"], ["description", "Descrizione", "textarea"],
      ["imageUrl", "Locandina (URL, usata anche per l'anteprima social)", "url"], ["imageAlt", "Descrizione della locandina (testo alternativo)"],
      ...SEO_FIELDS,
      ["titleEn", EN("Titolo")], ["descriptionEn", EN("Descrizione"), "textarea"], ["imageAltEn", EN("Descrizione della locandina")],
      ...SEO_EN,
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(`${d.title} ${d.city} ${d.venue}`, v) },
      { k: "person", type: "people", label: "Persone", test: (d, v) => (d.people || []).includes(v) },
      { k: "day", type: "date", label: "Giorno", test: (d, v) => fmtIn(d.date, "it", "key", evTz(d)) === v },
      { k: "noEn", type: "check", label: "Solo senza inglese", test: (d) => missingEn("events", d) },
    ],
  },
  videos: {
    label: "Video", one: "video", nuovo: "Nuovo video", orderBy: ["date", "desc"],
    fields: [
      ["title", "Titolo", "text", true],
      ["url", "Link (YouTube, Instagram post/reel, TikTok video)", "url", true],
      ["date", "Data", "datetime", true],
      ["people", "Persone presenti (facoltativo; per tutto il gruppo basta LYKN)", "people"],
      ["description", "Descrizione", "textarea"],
      ["titleEn", EN("Titolo")], ["descriptionEn", EN("Descrizione"), "textarea"],
    ],
    filters: [
      { k: "platform", type: "select", label: "Piattaforma", options: () => PLATFORMS, test: (d, v) => platformOf(d.url) === v },
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(d.title, v) },
      { k: "person", type: "people", label: "Persone", test: (d, v) => (d.people || []).includes(v) },
    ],
  },
  releases: {
    label: "Discografia", one: "uscita", nuovo: "Nuova uscita", orderBy: ["date", "desc"], slug: (d) => slugify(d.title), path: "musica",
    row: (d) => `${d.date ? d.date.getFullYear() : ""} — <strong>${esc(d.title)}</strong>${d.titleTh ? ` <span lang="th">${esc(d.titleTh)}</span>` : ""} <span class="muted">${esc({ album: "Album", ep: "EP", single: "Singolo" }[d.type] || d.type || "")}${d.artist && d.artist !== "lykn" ? ` · ${esc(PEOPLE.find(([id]) => id === d.artist)?.[1] || d.artist)}` : ""}</span>${relLinks(d)}`,
    fields: [
      ["title", "Titolo (inglese ufficiale, es. You Shine I Choose)", "text", true],
      ["titleTh", "Titolo thai (es. ล็อกมง; vuoto se il titolo è solo inglese)"],
      ["artist", "Artista (LYKN o il membro, per i singoli solisti)", `select:${PEOPLE.map(([id, n]) => `${id}=${n}`).join("|")}`, true],
      ["featuring", "Con (artisti ospiti, es. Bow Maylada)"],
      ["type", "Tipo", "select:album=Album|ep=EP|single=Singolo", true],
      ["date", "Data di uscita", "datetime", true],
      ["coverUrl", "Copertina (URL)", "url"], ["imageAlt", "Descrizione della copertina (testo alternativo)"],
      ["spotifyUrl", "Link Spotify (album, traccia o playlist)", "url"],
      ["youtubeUrl", "Link YouTube (video o playlist; nella timeline compare accanto a Spotify)", "url"],
      ["otherUrl", "Altro link (Bandcamp, Apple Music…)", "url"],
      ["concepts", "Foto concept (per il gioco \"Collega la foto alla canzone\" e la pagina dell'uscita; non la copertina)", "rows:url=Foto (URL):url|alt=Descrizione|altEn=🇬🇧 Descrizione in inglese"],
      ["tracks", "Brani (album ed EP: uno per riga)", "textarea"],
      ["description", "Descrizione", "textarea"],
      ...SEO_FIELDS,
      ["descriptionEn", EN("Descrizione"), "textarea"], ["imageAltEn", EN("Descrizione della copertina")],
      ...SEO_EN,
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(d.title, v) || has(d.titleTh, v) },
      { k: "year", type: "select", label: "Anno di uscita", options: (docs) => [...new Set(docs.map((d) => d.date?.getFullYear()).filter(Boolean))].sort((a, b) => b - a).map((y) => [String(y), String(y)]), test: (d, v) => String(d.date?.getFullYear()) === v },
      { k: "type", type: "select", label: "Tipologia", options: () => [["album", "Album"], ["ep", "EP"], ["single", "Singolo"]], test: (d, v) => d.type === v },
      { k: "artist", type: "select", label: "Artista", options: () => PEOPLE.map(([id, n]) => [id, n]), test: (d, v) => (d.artist || "lykn") === v },
      { k: "links", type: "select", label: "Link mancanti", options: () => [["spotify", "Senza Spotify"], ["youtube", "Senza YouTube"], ["both", "Senza Spotify né YouTube"], ["any", "Senza almeno uno dei due"]],
        test: (d, v) => ({ spotify: !d.spotifyUrl, youtube: !d.youtubeUrl, both: !d.spotifyUrl && !d.youtubeUrl, any: !d.spotifyUrl || !d.youtubeUrl })[v] },
      { k: "noEn", type: "check", label: "Solo senza inglese", test: (d) => missingEn("releases", d) },
    ],
  },
  posts: {
    label: "News", one: "news", nuovo: "Nuova news", orderBy: ["date", "desc"], slug: (d) => slugify(d.title), path: "news",
    row: (d) => `${fmtDate(d.date)} — <strong>${esc(d.title)}</strong>`,
    fields: [
      ["title", "Titolo", "text", true], ["date", "Data", "datetime", true],
      ["imageUrl", "Immagine (URL)", "url"], ["imageAlt", "Descrizione dell'immagine (testo alternativo)"],
      ["body", "Testo (riga vuota = nuovo paragrafo, **grassetto**)", "textarea", true],
      ...SEO_FIELDS,
      ["titleEn", EN("Titolo")], ["bodyEn", EN("Testo"), "textarea"], ["imageAltEn", EN("Descrizione dell'immagine")],
      ...SEO_EN,
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(d.title, v) },
      { k: "month", type: "month", label: "Mese", test: (d, v) => d.date && fmtIn(d.date, "it", "key", ROME).slice(0, 7) === v },
      { k: "noEn", type: "check", label: "Solo senza inglese", test: (d) => missingEn("posts", d) },
    ],
  },
  pages: {
    label: "Biografia", one: "pagina", nuovo: "Nuova pagina", orderBy: ["order", "asc"], slug: (d) => slugify(d.title), path: "bio",
    row: (d) => `#${d.order} — <strong>${esc(d.title)}</strong> <span class="muted">${d.type === "member" ? "membro · " + esc(d.role || "") : "pagina band"}</span>`,
    fields: [
      ["title", "Titolo / Nome", "text", true],
      ["type", "Tipo", "select:band=Pagina band|member=Membro", true],
      ["role", "Ruolo (solo membri, es. Voce)"],
      ["color", "Colore della carta (solo membri)", "select:=Nessuno|oro=Oro|blu=Blu|rosso=Rosso|viola=Viola|verde=Verde"],
      ["order", "Ordine", "number"],
      ["imageUrl", "Foto principale (URL)", "url"], ["imageAlt", "Descrizione della foto (testo alternativo)"],
      ["blocks", "Blocchi della biografia", "blocks"],
      ["personaText", "Gioco \"Che membro sei?\": descrizione del risultato (solo membri, 2 righe)", "textarea-short"],
      ["socialX", "Profilo X personale (solo membri; vuoto = quello in site.config.mjs)", "url"],
      ["socialInstagram", "Profilo Instagram personale (solo membri)", "url"], ["socialTiktok", "Profilo TikTok personale (solo membri)", "url"], ["socialSpotify", "Profilo Spotify personale (solo membri)", "url"],
      ...SEO_FIELDS,
      ["titleEn", EN("Titolo (solo se diverso, es. \"I LYKN\" → \"LYKN\")")], ["roleEn", EN("Ruolo")],
      ["imageAltEn", EN("Descrizione della foto")], ["personaTextEn", EN("Descrizione del risultato \"Che membro sei?\""), "textarea-short"],
      ...SEO_EN,
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(d.title, v) },
      { k: "type", type: "select", label: "Tipo", options: () => [["band", "Pagina band"], ["member", "Membro"]], test: (d, v) => d.type === v },
    ],
  },
  // Timeline dell'evoluzione dei LYKN (spec §25.3, R-EVO-2)
  timeline: {
    label: "Timeline", one: "tappa", nuovo: "Nuova tappa", orderBy: ["date", "asc"],
    row: (d) => `${dateLabel(d)} — <strong>${esc(d.title)}</strong>${d.url ? ' <span class="muted">· link</span>' : ""}`,
    fields: [
      ["title", "Titolo della tappa", "text", true],
      ["date", "Data (se sai solo l'anno metti il 1° gennaio)", "date", true],
      ["precision", "Come mostrare la data sul sito", "select:year=Solo l'anno|month=Mese e anno|day=Giorno completo", true],
      ["description", "Testo breve", "textarea-short"],
      ["imageUrl", "Immagine (URL, facoltativa)", "url"], ["imageAlt", "Descrizione dell'immagine (testo alternativo)"],
      ["url", "Link per approfondire (facoltativo)", "url"],
      ["people", "Persone coinvolte (facoltativo)", "people"],
      ["titleEn", EN("Titolo")], ["descriptionEn", EN("Testo breve"), "textarea-short"], ["imageAltEn", EN("Descrizione dell'immagine")],
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(`${d.title} ${d.description}`, v) },
      { k: "year", type: "select", label: "Anno", options: (docs) => [...new Set(docs.map((d) => d.date?.getFullYear()).filter(Boolean))].sort().map((y) => [String(y), String(y)]), test: (d, v) => String(d.date?.getFullYear()) === v },
    ],
  },
  // Premi e nomination (spec §25.4, R-AWD-3)
  awards: {
    label: "Premi", one: "premio", nuovo: "Nuovo premio", orderBy: ["year", "desc"],
    row: (d) => `${esc(d.year)} — <strong>${esc(d.title)}</strong> <span class="muted">${esc(d.category || "")} · ${d.result === "won" ? "🏆 Vinto" : "Nomination"}${(d.people || []).length ? " · " + esc(d.people.map(personName).join(", ")) : ""}</span>`,
    fields: [
      ["title", "Nome del premio (es. \"Nome del premio 2025\")", "text", true],
      ["category", "Categoria (es. Miglior gruppo)"],
      ["year", "Anno", "number", true],
      ["result", "Esito", "select:won=🏆 Vinto|nominated=Nomination", true],
      ["people", "A chi va (LYKN per tutto il gruppo, oppure un membro)", "people"],
      ["url", "Fonte (link all'annuncio ufficiale)", "url"],
      ["titleEn", EN("Nome del premio")], ["categoryEn", EN("Categoria")],
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(`${d.title} ${d.category}`, v) },
      { k: "year", type: "select", label: "Anno", options: (docs) => [...new Set(docs.map((d) => d.year).filter(Boolean))].sort((a, b) => b - a).map((y) => [String(y), String(y)]), test: (d, v) => String(d.year) === v },
      { k: "result", type: "select", label: "Esito", options: () => [["won", "Vinti"], ["nominated", "Nomination"]], test: (d, v) => (d.result === "won" ? "won" : "nominated") === v },
      { k: "person", type: "people", label: "Persone", test: (d, v) => (d.people || []).includes(v) },
    ],
  },
  // Cinema (spec §27.1, R-CIN-1/2)
  screen: {
    label: "Cinema", one: "titolo", nuovo: "Nuovo titolo", orderBy: ["date", "desc"],
    row: (d) => `${d.date ? d.date.getFullYear() : ""} — <strong>${esc(d.title)}</strong> <span class="muted">${d.kind === "film" ? "Film" : "Serie"}${(d.cast || []).length ? " · " + esc(d.cast.map((c) => personName(c.person)).join(", ")) : ""}</span>`,
    fields: [
      ["kind", "Tipo", "select:series=Serie|film=Film", true],
      ["title", "Titolo", "text", true],
      ["date", "Data di uscita", "date", true],
      ["imageUrl", "Locandina (URL)", "url"], ["imageAlt", "Descrizione della locandina (testo alternativo)"],
      ["description", "Trama breve (facoltativa)", "textarea-short"],
      ["platforms", "Dove vederlo", "rows:label=Piattaforma (es. Netflix, YouTube GMMTV)|url=Indirizzo:url"],
      ["cast", "Membri nel cast", "cast"],
      ["titleEn", EN("Titolo")], ["descriptionEn", EN("Trama breve"), "textarea-short"], ["imageAltEn", EN("Descrizione della locandina")],
    ],
    validate: (v) => (v.cast.length ? "" : "Segna almeno un membro presente nel cast."),
    filters: [
      { k: "q", type: "text", label: "Titolo", test: (d, v) => has(d.title, v) },
      { k: "kind", type: "select", label: "Tipo", options: () => [["series", "Serie"], ["film", "Film"]], test: (d, v) => (d.kind || "series") === v },
      { k: "person", type: "people", label: "Membro", test: (d, v) => (d.cast || []).some((c) => c.person === v) },
      { k: "noEn", type: "check", label: "Solo senza inglese", test: (d) => missingEn("screen", d) },
    ],
  },
  // Photocard (spec §27.2, R-PC-1/2)
  photocards: {
    label: "Photocard", one: "edizione", nuovo: "Nuova edizione", orderBy: ["year", "desc"],
    row: (d) => `${esc(d.year || "")} — <strong>${esc(d.title)}</strong> <span class="muted">${esc([d.city, d.country].filter(Boolean).join(", "))} · ${d.scope === "gmmtv" ? "GMMTV" : "Solo LYKN"} · ${pcTotal(d)} card</span>`,
    fields: [
      ["title", "Nome dell'edizione", "text", true],
      ["year", "Anno di uscita", "number", true],
      ["country", "Stato (codice di 2 lettere, es. TH, IT)"], ["city", "Città"],
      ["perPack", "Photocard per pacchetto", "number"],
      ["scope", "Tipo", "select:lykn=Solo LYKN|gmmtv=GMMTV (con altri artisti)", true],
      ["description", "Descrizione breve (facoltativa)", "textarea-short"],
      ["counts", "Numero di card", "counts"],
      ["images", "Immagini (la prima è la copertina)", "rows:url=Immagine (URL):url|alt=Descrizione|altEn=🇬🇧 Descrizione in inglese"],
      ["templates", "Template da scaricare", "rows:label=Etichetta (es. Fronte)|url=File (URL, es. PDF o PNG):url|labelEn=🇬🇧 Etichetta in inglese"],
      ["titleEn", EN("Nome dell'edizione")], ["descriptionEn", EN("Descrizione breve"), "textarea-short"],
    ],
    filters: [
      { k: "q", type: "text", label: "Nome", test: (d, v) => has(`${d.title} ${d.city}`, v) },
      { k: "year", type: "select", label: "Anno", options: (docs) => [...new Set(docs.map((d) => d.year).filter(Boolean))].sort((a, b) => b - a).map((y) => [String(y), String(y)]), test: (d, v) => String(d.year) === v },
      { k: "scope", type: "select", label: "Tipo", options: () => [["lykn", "Solo LYKN"], ["gmmtv", "GMMTV"]], test: (d, v) => (d.scope || "lykn") === v },
    ],
  },
  memory: {
    label: "Giochi: Memory", one: "foto", nuovo: "Nuova foto", orderBy: ["person", "asc"],
    row: (d) => `${d.imageUrl ? `<img class="adm-thumb" src="${esc(d.imageUrl)}" alt="" loading="lazy">` : ""} <strong>${esc(personName(d.person))}</strong> <span class="muted">${esc(d.imageAlt || "")}</span>`,
    fields: [
      ["imageUrl", "Foto (URL; meglio quadrata, si vede bene il viso)", "url", true],
      ["person", "Membro", `select:${MEMBERS.map(([id, n]) => `${id}=${n}`).join("|")}`, true],
      ["imageAlt", "Descrizione della foto (testo alternativo)", "text", true], ["imageAltEn", EN("Descrizione della foto")],
    ],
    filters: [
      { k: "person", type: "select", label: "Membro", options: () => MEMBERS, test: (d, v) => d.person === v },
    ],
  },
  quiz: {
    label: "Giochi: Quiz", one: "domanda", nuovo: "Nuova domanda", orderBy: ["question", "asc"],
    row: (d) => `<strong>${esc(d.question)}</strong> <span class="muted">→ ${esc(d["a" + (d.correct || 1)] || "")}</span>`,
    fields: [
      ["question", "Domanda", "text", true],
      ["a1", "Risposta 1", "text", true], ["a1En", EN("Risposta 1")],
      ["a2", "Risposta 2", "text", true], ["a2En", EN("Risposta 2")],
      ["a3", "Risposta 3", "text", false], ["a3En", EN("Risposta 3")],
      ["a4", "Risposta 4", "text", false], ["a4En", EN("Risposta 4")],
      ["correct", "Risposta giusta", "select:1=Risposta 1|2=Risposta 2|3=Risposta 3|4=Risposta 4", true],
      ["explanation", "Spiegazione (facoltativa, compare dopo la risposta)", "textarea-short"],
      ["questionEn", EN("Domanda")], ["explanationEn", EN("Spiegazione"), "textarea-short"],
    ],
    filters: [
      { k: "q", type: "text", label: "Testo", test: (d, v) => has(`${d.question} ${d.a1} ${d.a2} ${d.a3} ${d.a4}`, v) },
      { k: "noEn", type: "check", label: "Solo senza inglese", test: (d) => !d.questionEn },
    ],
  },
  persona: {
    label: "Giochi: Che membro sei?", one: "domanda", nuovo: "Nuova domanda", orderBy: ["question", "asc"], sort: (a, b) => (a.order ?? 99) - (b.order ?? 99),
    row: (d) => `#${d.order ?? ""} — <strong>${esc(d.question)}</strong> <span class="muted">${[1, 2, 3, 4].filter((i) => d["a" + i]).length} risposte</span>`,
    fields: [
      ["order", "Ordine", "number"],
      ["question", "Domanda", "text", true],
      ["a1", "Risposta 1", "text", true], ["a1En", EN("Risposta 1")], ["w1", "Risposta 1: a chi dà punti (un membro = 2 punti, più membri = 1 punto ciascuno)", "people"],
      ["a2", "Risposta 2", "text", true], ["a2En", EN("Risposta 2")], ["w2", "Risposta 2: a chi dà punti (un membro = 2 punti, più membri = 1 punto ciascuno)", "people"],
      ["a3", "Risposta 3", "text", false], ["a3En", EN("Risposta 3")], ["w3", "Risposta 3: a chi dà punti (un membro = 2 punti, più membri = 1 punto ciascuno)", "people"],
      ["a4", "Risposta 4", "text", false], ["a4En", EN("Risposta 4")], ["w4", "Risposta 4: a chi dà punti (un membro = 2 punti, più membri = 1 punto ciascuno)", "people"],
      ["questionEn", EN("Domanda")],
    ],
    filters: [
      { k: "q", type: "text", label: "Testo", test: (d, v) => has(`${d.question} ${d.a1} ${d.a2} ${d.a3} ${d.a4}`, v) },
      { k: "noEn", type: "check", label: "Solo senza inglese", test: (d) => !d.questionEn },
    ],
  },
  comments: {
    label: "Messaggi",
    filters: [
      { k: "state", type: "select", label: "Stato", all: "Tutti", def: "pending", options: () => [["pending", "Da approvare"], ["approved", "Pubblicati"], ["hidden", "Nascosti"]], test: (c, v) => stateOf(c) === v },
      { k: "where", type: "select", label: "Dove", options: () => [["guestbook", "Bacheca"], ["event", "Eventi"], ["post", "News"]], test: (c, v) => (c.target || "").split(":")[0] === v },
      { k: "to", type: "select", label: "Destinatario", options: () => recipients.map((r) => [r.id, r.name]), test: (c, v) => c.target === "guestbook" && (c.to || GROUP) === v },
      { k: "country", type: "select", label: "Paese", options: (docs) => [...new Set(docs.map((c) => c.country).filter(Boolean))].sort().map((c) => [c, countryName(c)]), test: (c, v) => c.country === v },
      { k: "q", type: "text", label: "Testo o nome", test: (c, v) => has(`${c.name} ${c.text}`, v) },
    ],
  },
  recipients: { label: "Imp. messaggi", title: "Impostazioni dei messaggi" },
  settings: {
    label: "Impostazioni", title: "Impostazioni sito",
    fields: [
      ["sections", "Sezioni del sito", "sections"],
      ["tagline", "Slogan in home (usato anche come descrizione su Google)"], ["taglineEn", EN("Slogan")], ["heroImage", "Immagine di copertina (URL, anche per le anteprime social)", "url"],
      ["contactEmail", "Email della fanpage", "email"],
      ["instagram", "Instagram della fanpage", "url"], ["youtube", "YouTube della fanpage", "url"], ["tiktok", "TikTok della fanpage", "url"],
      ["spotify", "Playlist Spotify della fanpage", "url"], ["facebook", "Facebook della fanpage", "url"],
      ["credits", "Credits nel footer (vuoto = testo di partenza)", "textarea-short"], ["creditsEn", EN("Credits nel footer")],
      ["officialX", "Canale ufficiale della band: X (vuoto = quello di partenza in site.config.mjs)", "url"], ["officialInstagram", "Canale ufficiale: Instagram", "url"],
      ["officialYoutube", "Canale ufficiale: YouTube", "url"], ["officialTiktok", "Canale ufficiale: TikTok", "url"], ["officialFacebook", "Canale ufficiale: Facebook", "url"],
      ["officialSpotify", "Canale ufficiale: Spotify", "url"], ["officialLabel", "Sito dell'etichetta", "url"],
    ],
  },
  dashboard: { label: "Dashboard" },
};

// Menu a tutto schermo (R-ADM-1)
const MENU = [
  ["", ["dashboard"]],
  ["Contenuti", ["events", "videos", "releases", "posts", "pages", "timeline", "awards", "screen", "photocards"]],
  ["Fan", ["comments", "recipients"]],
  ["Sito", ["settings"]],
];

let fb, user, current = "dashboard", justLoggedIn = false;
let pendingCount = 0, recipients = [];
const publishUrl = `https://github.com/${CONFIG.githubRepo}/actions/workflows/deploy.yml`;
const REGION = new Intl.DisplayNames(["it"], { type: "region" });
const countryName = (code) => { try { return REGION.of(code) || code; } catch { return code; } };
const stateOf = (c) => (c.approved ? "approved" : c.hidden ? "hidden" : "pending");

// Indirizzo con #sezione cambiato a mano o con indietro/avanti: apre quella sezione
addEventListener("hashchange", () => { const k = location.hash.slice(1); if (user && SECTIONS[k] && k !== current) go(k); });

async function start() {
  if (DEMO_MODE) {
    // Anteprima: stesso pannello, ma con un finto database in memoria (niente viene salvato).
    fb = (await import("./fake-firebase.js")).fakeFirebase();
    document.querySelector("header.top").insertAdjacentHTML("afterend", `<aside class="demo admin-demo" aria-label="Anteprima">Anteprima del pannello con i dati di esempio: le modifiche non vengono salvate e spariscono ricaricando la pagina. Per usarlo davvero configura Firebase in <code>site.config.mjs</code>.</aside>`);
  } else fb = await firebase();
  fb.au.onAuthStateChanged(fb.auth, (u) => (u ? renderShell(u) : renderLogin()));
}

function renderLogin(err = "") {
  user = null;
  $sec.textContent = "Accesso admin";
  document.getElementById("adm-nav").innerHTML = "";
  document.getElementById("adm-dock").hidden = true;
  document.getElementById("adm-pops").innerHTML = "";
  $tools.innerHTML = lt("external", "Vai al sito", BASE, 'target="_blank" rel="noopener"', "ghost", "Apre il sito in una nuova scheda");
  $main.innerHTML = `<form id="login" class="card narrow">
    <label>Email<input name="email" type="email" required autocomplete="username" spellcheck="false"></label>
    <label>Password<input name="password" type="password" required autocomplete="current-password"></label>
    <div class="actions">${bt("login", "Entra", "", "", "submit")}</div><p class="muted" role="alert">${esc(err)}</p></form>`;
  document.getElementById("login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    justLoggedIn = true;
    try {
      await fb.au.signInWithEmailAndPassword(fb.auth, f.get("email"), f.get("password"));
    } catch {
      justLoggedIn = false;
      renderLogin("Email o password non corrette. Riprova, oppure reimposta la password dalla console Firebase.");
    }
  });
}

// ---------- Conferma prima di ogni azione (R-ADM-17) ----------
/** Chiede conferma in un piccolo riquadro. Restituisce true solo se si preme ✓. */
function ask(question, okLabel = "Conferma", icon = "check") {
  return new Promise((resolve) => {
    const dlg = document.createElement("dialog");
    dlg.className = "ask";
    dlg.setAttribute("aria-labelledby", "ask-q");
    const opener = document.activeElement;
    dlg.innerHTML = `<form method="dialog" class="ask-in"><p id="ask-q">${esc(question)}</p>
      <div class="actions">${bt("close", "Annulla", 'value="no" data-no', "ghost", "submit")}${bt(icon, okLabel, 'value="ok"', "", "submit")}</div></form>`;
    document.body.append(dlg);
    dlg.addEventListener("close", () => { resolve(dlg.returnValue === "ok"); dlg.remove(); if (opener?.isConnected) opener.focus(); });
    dlg.showModal();
    dlg.querySelector("[data-no]").focus(); // il fuoco su "Annulla": Invio per sbaglio non fa danni
  });
}

// ---------- Guscio: barra in alto, menu, riquadro di modifica, barra di pubblicazione ----------

function renderShell(u) {
  user = u;
  // R-ADM-2: dopo il login la Dashboard; ricaricando, la sezione in cui eri (salvata nell'indirizzo, es. #events)
  const fromHash = location.hash.slice(1);
  current = !justLoggedIn && SECTIONS[fromHash] ? fromHash : "dashboard";
  $tools.innerHTML = `${lt("external", "Vai al sito", BASE, 'target="_blank" rel="noopener"', "ghost", "Apre il sito in una nuova scheda")}${bt("logout", "Esci", "data-logout")}`;
  $tools.querySelector("[data-logout]").onclick = async () => { if (!(await ask("Vuoi uscire dal pannello?", "Esci", "logout"))) return; history.replaceState(null, "", location.pathname); fb.au.signOut(fb.auth); };
  $main.innerHTML = `<div id="panel"></div>
    <dialog class="editor" id="editor" aria-label="Riquadro di modifica" aria-labelledby="ed-title"></dialog>
    <div class="publish" id="publish" role="region" aria-label="Pubblicazione"></div>
    <div class="publish selbar" id="selbar" role="region" aria-label="Eventi selezionati" hidden></div>`;
  document.getElementById("adm-dock").hidden = false;
  ensureRecipients().catch((err) => console.warn("Destinatari:", err));
  loadRecipients().then((r) => (recipients = r)).catch(() => {});
  refreshBadge();
  renderPublish();
  fb.fs.getDoc(fb.fs.doc(fb.db, "settings", "site")).then((d) => { siteSettings = d.exists() ? d.data() : {}; if (user) renderNav(); }).catch(() => {});
  go(current);
}
// Sezione del sito di ogni sezione del pannello: se è spenta, nel menu compare "spenta" (R-SEZ-6)
const SITE_KEY = { events: "events", videos: "video", releases: "music", posts: "news", pages: "bio", timeline: "bio", awards: "bio", screen: "cinema", photocards: "photocard", memory: "games", quiz: "games", persona: "games" };
let siteSettings = {};
const offTag = (k) => (SITE_KEY[k] && !isOn(siteSettings, SITE_KEY[k]) ? ' <span class="badge off">spenta</span>' : "");

// ---------- Menu del pannello come quello del sito (§32 R-AM-1…3) ----------
// PC: barra a pillole con le tendine "Contenuti" e "Impostazioni". iPad verticale e telefono: dock in basso con i riquadri.
const NAV_GROUPS = {
  content: ["videos", "releases", "posts", "pages", "timeline", "awards", "screen", "photocards", "memory", "quiz", "persona"],
  site: ["settings", "recipients"],
};
const NAV_INFO = {
  videos: ["play", "Video", "YouTube, TikTok e dirette"], releases: ["music", "Discografia", "Album, EP e singoli"],
  posts: ["news", "News", "Articoli della fanpage"], pages: ["users", "Biografia", "Band e membri"],
  timeline: ["timeline", "Timeline", "Le tappe dei LYKN"], awards: ["award", "Premi", "Premi e nomination"],
  screen: ["film", "Cinema", "Serie e film"], photocards: ["card", "Photocard", "Edizioni e città"],
  memory: ["game", "Giochi: Memory", "Foto dei ragazzi"], quiz: ["game", "Giochi: Quiz", "Domande scritte da te"], persona: ["game", "Giochi: Che membro sei?", "Domande del test"],
  settings: ["gear", "Impostazioni del sito", "Sezioni, social e testi"], recipients: ["chat", "Destinatari dei messaggi", "A chi si può scrivere"],
};
let openSubBtn = null;
function closeSub(focus = false) {
  if (!openSubBtn) return;
  const b = openSubBtn;
  const box = document.getElementById(b.dataset.sub);
  if (box) box.hidden = true;
  b.setAttribute("aria-expanded", "false");
  openSubBtn = null;
  if (focus) b.focus();
}
function openSub(b) {
  closeSub();
  const box = document.getElementById(b.dataset.sub);
  box.hidden = false;
  b.setAttribute("aria-expanded", "true");
  openSubBtn = b;
  if (box.classList.contains("pop")) {
    const r = b.getBoundingClientRect(), w = box.offsetWidth;
    box.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px";
  }
}
document.addEventListener("click", (e) => { if (openSubBtn && !e.target.closest(".sub") && !e.target.closest("[data-sub]")) closeSub(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && openSubBtn) closeSub(true); });
document.addEventListener("focusin", (e) => { if (openSubBtn && !e.target.closest(".sub") && e.target !== openSubBtn) closeSub(); });
addEventListener("resize", () => closeSub());

function renderNav() {
  openSubBtn = null;
  const cur = (k) => (k === current ? 'aria-current="page"' : "");
  const badge = `<span class="badge" data-badge ${pendingCount ? "" : "hidden"} aria-label="${pendingCount} da approvare">${pendingCount || ""}</span>`;
  const items = (g) => NAV_GROUPS[g].map((k) => { const [i, l, d] = NAV_INFO[k]; return `<a href="#${k}" ${cur(k)}><i>${ico(i)}</i><b>${l}${offTag(k)}</b><small>${d}</small></a>`; }).join("");
  const inG = (g) => (NAV_GROUPS[g].includes(current) ? "on" : "");
  const caret = ico("caret", "ico caret");
  document.getElementById("adm-nav").innerHTML = `<ul>
    <li><a href="#dashboard" ${cur("dashboard")}>${ico("home")}Dashboard</a></li>
    <li><a class="key" style="--c:var(--azzurro)" href="#events" ${cur("events")}>${ico("cal")}Eventi${offTag("events")}</a></li>
    <li class="dd"><button type="button" class="${inG("content")}" aria-expanded="false" aria-controls="dd-content" data-sub="dd-content">${ico("grid")}Contenuti${caret}</button>
      <div class="sub dd-menu" id="dd-content" hidden>${items("content")}</div></li>
    <li><a class="key" style="--c:var(--rosa)" href="#comments" ${cur("comments")}>${ico("chat")}Messaggi${badge}</a></li>
    <li class="dd"><button type="button" class="${inG("site")}" aria-expanded="false" aria-controls="dd-site" data-sub="dd-site">${ico("gear")}Impostazioni${caret}</button>
      <div class="sub dd-menu" id="dd-site" hidden>${items("site")}</div></li>
  </ul>`;
  document.getElementById("adm-dock").innerHTML = `
    <a href="#dashboard" ${cur("dashboard")}><span class="d-ic">${ico("home")}</span>Dashboard</a>
    <a class="key" style="--c:var(--azzurro)" href="#events" ${cur("events")}><span class="d-ic">${ico("cal")}</span>Eventi</a>
    <a class="key" style="--c:var(--rosa)" href="#comments" ${cur("comments")}><span class="d-ic">${ico("chat")}${badge}</span>Messaggi</a>
    <button type="button" class="${inG("content")}" aria-expanded="false" aria-controls="pop-content" data-sub="pop-content"><span class="d-ic">${ico("grid")}</span>Contenuti</button>
    <button type="button" class="${inG("site")}" aria-expanded="false" aria-controls="pop-site" data-sub="pop-site"><span class="d-ic">${ico("more")}</span>Altro</button>`;
  document.getElementById("adm-pops").innerHTML = `<div class="sub pop" id="pop-content" hidden>${items("content")}</div><div class="sub pop" id="pop-site" hidden>${items("site")}</div>`;
  document.querySelectorAll("[data-sub]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openSubBtn === b ? closeSub() : openSub(b); }));
}

/** Apre una sezione. preset: filtri già impostati (es. dalla dashboard "solo senza inglese"). */
function go(sec, preset) {
  current = sec;
  if (preset) fstate[sec] = { ...defaults(sec), ...preset };
  history.replaceState(null, "", `#${sec}`);
  const s = SECTIONS[sec];
  $sec.textContent = s.title || s.label;
  document.title = `${s.title || s.label} · Admin`;
  renderNav();
  selReset();
  window.scrollTo({ top: 0 });
  return renderPanel();
}

async function refreshBadge() {
  const { fs, db } = fb;
  try {
    const snap = await fs.getDocs(fs.query(fs.collection(db, "comments"), fs.where("approved", "==", false)));
    pendingCount = snap.docs.filter((d) => !d.data().hidden).length;
  } catch { pendingCount = 0; }
  document.querySelectorAll("[data-badge]").forEach((b) => { b.hidden = !pendingCount; b.textContent = pendingCount; b.setAttribute("aria-label", `${pendingCount} da approvare`); });
}

async function getBuilt() {
  try { return await (await fetch(new URL("build.json", new URL(BASE, location.origin)), { cache: "no-store" })).json(); } catch { return null; }
}

/** Box "Pubblicazione": ricorda che il sito si aggiorna entro l'ora e offre "Pubblica ora". */
async function renderPublish(justSaved = false) {
  const box = document.getElementById("publish");
  if (!box) return;
  const built = await getBuilt();
  const when = built?.builtAt ? new Date(built.builtAt).toLocaleString("it-IT") : "sconosciuta";
  box.innerHTML = `<div class="publish-in">
      <p><strong>${justSaved ? "Salvato. Sarà online entro un'ora." : "Pubblicazione"}</strong>
      <span class="muted">Ultima: ${esc(when)}<span class="pub-long"> · le modifiche vanno online da sole entro un'ora.</span></span>
      <span class="muted small-note">Il pulsante apre GitHub: premi <em>Run workflow</em>, il sito si aggiorna in circa 2 minuti.</span></p>
      ${lt("publish", "Pubblica ora", publishUrl, 'target="_blank" rel="noopener"', "", "Pubblica ora (apre GitHub)")}</div>`;
}

async function touchMeta() {
  const { fs, db } = fb;
  await fs.setDoc(fs.doc(db, "settings", "meta"), { updatedAt: fs.serverTimestamp() }, { merge: true });
  renderPublish(true);
}

async function renderPanel() {
  const panel = document.getElementById("panel");
  panel.innerHTML = `<p class="muted">Caricamento…</p>`;
  try {
    if (current === "dashboard") return await renderDashboard(panel);
    if (current === "settings") return await renderSettings(panel);
    if (current === "recipients") return await renderRecipients(panel);
    await renderSection(panel, current);
  } catch (err) {
    console.error(err);
    // L'UID compare solo qui: serve quando le regole di Firestore non riconoscono l'admin
    const perm = /permission/i.test(err.message);
    panel.innerHTML = `<p>Errore: ${esc(err.message)}</p>${perm ? `<p class="muted">Le regole di Firestore non riconoscono questo account. Il tuo UID è <code>${esc(user?.uid || "")}</code>: mettilo in .env come ADMIN_UID, lancia npm run rules e pubblica le regole nella console Firebase.</p>` : ""}`;
  }
}

// ---------- Dati ----------

let docsCache = [];
const toPlain = (d) => { const x = d.data(); return { id: d.id, ...x, date: x.date?.toDate?.(), createdAt: x.createdAt?.toDate?.() }; };

async function load(col) {
  const { fs, db } = fb;
  if (col === "comments") {
    if (!recipients.length) recipients = await loadRecipients();
    return (await fs.getDocs(fs.query(fs.collection(db, "comments"), fs.orderBy("createdAt", "desc"), fs.limit(500)))).docs.map(toPlain);
  }
  const rows = (await fs.getDocs(fs.query(fs.collection(db, col), fs.orderBy(...SECTIONS[col].orderBy)))).docs.map(toPlain);
  return SECTIONS[col].sort ? rows.sort(SECTIONS[col].sort) : rows;
}

// ---------- Filtri (R-ADM-4) ----------

const fstate = {};
const defaults = (col) => Object.fromEntries((SECTIONS[col].filters || []).map((f) => [f.k, f.def ?? (f.type === "check" ? false : "")]));
const filtered = (col, docs) => {
  const st = fstate[col];
  return docs.filter((d) => SECTIONS[col].filters.every((f) => !st[f.k] || f.test(d, st[f.k])));
};

function filterHtml(col, docs) {
  const st = fstate[col];
  const opt = (v, t, sel) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(t)}</option>`;
  const field = (f) => {
    const id = `f-${col}-${f.k}`;
    if (f.type === "text") return `<label for="${id}">${f.label}<input id="${id}" name="${f.k}" type="search" value="${esc(st[f.k])}" autocomplete="off" placeholder="Cerca…"></label>`;
    if (f.type === "date" || f.type === "month") return `<label for="${id}">${f.label}<input id="${id}" name="${f.k}" type="${f.type}" value="${esc(st[f.k])}"></label>`;
    if (f.type === "check") return `<label class="inline" for="${id}"><input id="${id}" name="${f.k}" type="checkbox" ${st[f.k] ? "checked" : ""}> ${f.label}</label>`;
    const options = f.type === "people" ? PEOPLE : f.options(docs);
    return `<label for="${id}">${f.label}<select id="${id}" name="${f.k}">${opt("", f.all || "Tutti", st[f.k])}${options.map(([v, t]) => opt(v, t, st[f.k])).join("")}</select></label>`;
  };
  return `<form class="fbar glass" id="fbar" role="search" aria-label="Filtri di ${SECTIONS[col].label}">
    <div class="fbar-head"><h2>Filtri</h2>${bt("check", "Mostra i risultati", "data-fbar-close", "")}</div>
    ${SECTIONS[col].filters.map(field).join("")}
    <span class="fbar-reset">${bt("reset", "Azzera filtri", "data-reset")}</span></form>`;
}

function bindFilters(panel, col, draw) {
  const form = panel.querySelector("#fbar");
  const toggle = panel.querySelector("[data-fbar-open]");
  const update = () => {
    for (const f of SECTIONS[col].filters) {
      const el = form.elements[f.k];
      fstate[col][f.k] = f.type === "check" ? el.checked : el.value;
    }
    draw();
  };
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  form.querySelector("[data-reset]").onclick = () => {
    fstate[col] = Object.fromEntries(SECTIONS[col].filters.map((f) => [f.k, f.type === "check" ? false : ""]));
    for (const f of SECTIONS[col].filters) { const el = form.elements[f.k]; if (f.type === "check") el.checked = false; else el.value = ""; }
    draw();
  };
  // Telefono: i filtri si aprono a tutto schermo (R-ADM-10)
  const close = () => { form.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); };
  toggle.onclick = () => { form.classList.add("open"); toggle.setAttribute("aria-expanded", "true"); form.querySelector("input, select")?.focus(); };
  form.querySelector("[data-fbar-close]").onclick = close;
  form.addEventListener("keydown", (e) => { if (e.key === "Escape" && form.classList.contains("open")) close(); });
}

// ---------- Sezioni con lista (eventi, video, discografia, news, biografia, messaggi) ----------

let eventsView = (() => { try { return localStorage.getItem("adminEventsView") || "list"; } catch { return "list"; } })();
let calMonth = null, calSel = null, colorsCache = {};

// §38 R-GAME-23: cosa manca perché ogni gioco compaia sul sito (stesse soglie di src/scripts/games.js)
const GAME_COLS = ["memory", "quiz", "persona"];
async function gamesStatus(box) {
  const { fs, db } = fb;
  const all = async (c) => (await fs.getDocs(fs.collection(db, c))).docs.map(toPlain);
  const [mem, quiz, per, rel, tl, aw] = await Promise.all(["memory", "quiz", "persona", "releases", "timeline", "awards"].map((c) => all(c).catch(() => [])));
  const lines = [
    ["Memory", mem.filter((m) => m.imageUrl && m.person).length, 6, "foto"],
    ["Quiz LYKN", quiz.length + Math.min(rel.length, 20) + Math.min(tl.length, 10) + Math.min(aw.length, 10), 5, "domande possibili (tue + automatiche da discografia, timeline e premi)"],
    ["Che membro sei?", per.filter((q) => q.question && [1, 2, 3, 4].filter((i) => q["a" + i]).length >= 2).length, 4, "domande"],
    ["Collega la foto concept", rel.filter((r) => (r.concepts || []).some((c) => c.url && c.url !== r.coverUrl)).length, 4, "uscite con foto concept"],
  ];
  box.innerHTML = `<p><strong>Stato dei giochi</strong>${isOn(siteSettings, "games") ? "" : ' <span class="badge off">sezione spenta</span>'}</p><ul>${lines.map(([g, n, min, what]) =>
    `<li>${n >= min ? "✓" : "✕"} <strong>${g}</strong>: ${n} ${what}${n >= min ? "" : ` (ne servono almeno ${min}: finché mancano il gioco non compare)`}</li>`).join("")}</ul>`;
}

async function renderSection(panel, col) {
  const s = SECTIONS[col];
  docsCache = await load(col);
  fstate[col] ||= defaults(col);
  if (col === "events" || col === "videos") colorsCache = personColors(PEOPLE, (await memberPages()));
  const isEv = col === "events";
  const tools = [
    isEv ? `<span class="seg" role="group" aria-label="Vista">${bt("list", "Lista", `data-view="list" aria-pressed="${eventsView === "list"}"`, "ghost", "button", "Vista a lista")}${bt("calendar", "Calendario", `data-view="cal" aria-pressed="${eventsView === "cal"}"`, "ghost", "button", "Vista a calendario")}</span>` : "",
    col !== "comments" ? bt("upload", "Importa da Excel", "data-import") : "", // §37 R-MASS-9
    col === "comments" ? bt("refresh", "Ricalcola cartina", "data-recount", "ghost", "button", "Ricalcola la cartina dei fan (solo se i numeri sembrano sbagliati)") : "",
    col !== "comments" ? bt("plus", s.nuovo, "data-new", "") : "",
  ].join("");
  panel.innerHTML = `<div class="toolbar">
      <button type="button" class="btn wi ghost fbar-toggle" data-fbar-open aria-expanded="false" aria-controls="fbar">${ico("filter")}<span>Filtri</span></button>
      <p class="fcount" id="fcount" role="status" aria-live="polite"></p>
      <span class="row-actions">${tools}</span></div>
    ${filterHtml(col, docsCache)}
    <p class="muted form-msg" id="list-msg" role="status" aria-live="polite"></p>
    ${GAME_COLS.includes(col) ? `<div class="game-status glass" id="game-status"><p class="muted">Controllo i giochi…</p></div>` : ""}
    <div id="results"></div>
    ${col === "comments" ? `<p class="muted">I messaggi compaiono sul sito subito dopo l'approvazione: non serve pubblicare. "Nascondi" li toglie dal sito e dalla lista da approvare, senza cancellarli.</p>` : ""}`;
  const results = panel.querySelector("#results");
  if (GAME_COLS.includes(col)) gamesStatus(panel.querySelector("#game-status")).catch(() => {});
  const draw = () => {
    const list = filtered(col, docsCache);
    selShown = isEv && eventsView === "cal" ? [] : list; // §37 R-MASS-1/3: selezione in ogni lista, non nel calendario
    selReset(); // R-SEL-5: cambiando filtri o vista la selezione si azzera
    const active = Object.entries(fstate[col]).filter(([, v]) => v).length;
    panel.querySelector("#fcount").textContent = `${list.length} di ${docsCache.length}${active ? ` · ${active} ${active === 1 ? "filtro attivo" : "filtri attivi"}` : ""}`;
    panel.querySelector("[data-fbar-open]").classList.toggle("on", !!active);
    results.innerHTML = col === "comments" ? commentsHtml(list)
      : col === "videos" ? videosHtml(list)
      : isEv && eventsView === "cal" ? calendarHtml(list)
      : listHtml(col, list);
    bindResults(results, col, draw);
  };
  bindFilters(panel, col, draw);
  panel.querySelector("[data-new]")?.addEventListener("click", () => openEditor(col, null));
  panel.querySelector("[data-import]")?.addEventListener("click", openImportDialog);
  panel.querySelector("[data-recount]")?.addEventListener("click", async (e) => { const b = e.currentTarget; if (!(await ask("Ricalcolare da zero i numeri della cartina dei fan?", "Ricalcola", "refresh"))) return; b.disabled = true; await recountCountries(); renderPanel(); });
  panel.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => {
    eventsView = b.dataset.view;
    try { localStorage.setItem("adminEventsView", eventsView); } catch {}
    panel.querySelectorAll("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw();
  }));
  draw();
}

const empty = (txt) => `<p class="muted empty">${txt}</p>`;
const noneMsg = () => (docsCache.length ? "Nessun risultato con questi filtri." : "Ancora vuoto: usa + per aggiungere il primo.");
// §37: nomi per i conteggi e campi cambiabili in blocco (R-MASS-4, D81)
const MANY = { events: "eventi", videos: "video", releases: "uscite", posts: "news", pages: "pagine", timeline: "tappe", awards: "premi", screen: "titoli", photocards: "edizioni", comments: "messaggi", memory: "foto", quiz: "domande", persona: "domande" };
const oneOf = (col) => (col === "comments" ? "messaggio" : SECTIONS[col].one);
const countOf = (col, n) => `${n} ${n === 1 ? oneOf(col) : MANY[col]}`;
const BULK = {
  events: ["kind", "status", "people", "tz", "venue", "city", "country"], videos: ["people"], releases: ["artist", "type", "featuring"],
  posts: [], pages: ["type", "color"], timeline: ["precision", "people"], awards: ["year", "result", "people"], screen: ["kind"],
  photocards: ["year", "country", "city", "scope"], memory: ["person"], quiz: [], persona: [],
};
const selBox = (d, name) => `<label class="sel-box"><input type="checkbox" data-sel="${d.id}" ${sel.has(d.id) ? "checked" : ""} aria-label="Seleziona ${esc(name)}"></label>`;
// R-SEL-1: "Seleziona tutti" subito sopra la lista, allineato alle caselle delle righe
const selHead = (list) => (list.length ? `<label class="sel-all sel-head"><input type="checkbox" data-sel-all> Seleziona tutti <span class="muted">(${list.length})</span></label>` : "");
const editDel = (d, name) => `${ib("edit", `Modifica ${name}`, `data-edit="${d.id}"`)}${ib("trash", `Elimina ${name}`, `data-del="${d.id}"`)}`;

function listHtml(col, list) {
  const s = SECTIONS[col];
  const link = (d) => (s.path && d.slug ? il("external", `Vedi "${d.title}" sul sito`, `${BASE}${s.path}/${d.slug}/`, 'target="_blank" rel="noopener"') : "");
  const nm = (d) => d.title || d.question || (d.person ? `la foto di ${personName(d.person)}` : "");
  return list.length ? `${selHead(list)}<ul class="list selectable">${list.map((d) => `<li>${selBox(d, `"${nm(d)}"`)}<span>${s.row(d)}</span><span class="row-actions">${link(d)}${editDel(d, `"${esc(nm(d))}"`)}</span></li>`).join("")}</ul>` : empty(noneMsg());
}

const dots = (people = []) => (people.length ? people : [""]).map((p) =>
  `<i class="dot ${p === "lykn" ? "lykn" : p ? "" : "none"}" ${p && p !== "lykn" ? `style="background:${colorsCache[p] || TINTS.default}"` : ""}></i>`).join("");
const peopleChips = (people = []) => (people.length ? `<ul class="people">${people.map((p) => `<li class="${p === "lykn" ? "group" : ""}">${esc(personName(p))}</li>`).join("")}</ul>` : "");

function videosHtml(list) {
  const card = (v) => {
    const p = platformOf(v.url), id = ytId(v.url);
    const pname = PLATFORMS.find(([k]) => k === p)[1];
    const thumb = id ? `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy">` : `<span class="vthumb-icon ${p}" aria-hidden="true">${pname}</span>`;
    return `<article class="adm-card vcard glass">${selBox(v, `"${v.title || ""}"`)}<div class="vthumb">${thumb}</div>
      <div class="adm-card-body"><h3>${esc(v.title)}</h3><p class="muted">${fmtDate(v.date)} · ${pname}</p>${peopleChips(v.people)}</div>
      <div class="row-actions">${il("external", `Apri "${v.title}" su ${pname}`, v.url, 'target="_blank" rel="noopener"')}${editDel(v, `"${esc(v.title)}"`)}</div></article>`;
  };
  return list.length ? `${selHead(list)}<div class="adm-grid">${list.map(card).join("")}</div>` : empty(noneMsg());
}

function commentsHtml(list) {
  const name = (id) => recipients.find((r) => r.id === id)?.name || id;
  const where = (t = "") => t === "guestbook" ? "Bacheca" : t.startsWith("event:") ? "Evento" : t.startsWith("post:") ? "News" : t;
  const card = (c) => {
    const st = stateOf(c);
    return `<article class="adm-card mcard glass ${st}">${selBox(c, `il messaggio ${c.name ? `di ${c.name}` : "anonimo"}`)}
      <div class="adm-card-body"><p class="mc-who"><strong>${esc(c.name || "Anonimo")}</strong>${c.target === "guestbook" ? ` → ${esc(name(c.to || GROUP))}` : ""}</p>
      <p class="muted mc-meta">${c.country ? `${esc(countryName(c.country))} · ` : ""}${where(c.target)} · ${c.createdAt ? fmtDate(c.createdAt) : ""} · <span class="mc-state">${{ pending: "Da approvare", approved: "Pubblicato", hidden: "Nascosto" }[st]}</span></p>
      <p class="mc-text">${esc(c.text)}</p></div>
      <div class="row-actions">${st !== "approved" ? ib("check", "Approva", `data-ok="${c.id}"`, "") : ""}${st !== "hidden" ? ib("hide", "Nascondi", `data-hide="${c.id}"`) : ""}${ib("trash", "Elimina", `data-cdel="${c.id}"`)}</div></article>`;
  };
  return list.length ? `${selHead(list)}<div class="adm-grid">${list.map(card).join("")}</div>` : empty(docsCache.length ? (fstate.comments.state === "pending" ? "Niente da approvare ✓" : "Nessun risultato con questi filtri.") : "Ancora nessun messaggio.");
}

// Calendario degli eventi (R-ADM-5): un mese per volta, il giorno è quello del fuso dell'evento.
const MONTHS = new Intl.DateTimeFormat("it", { month: "long", year: "numeric" });
const DAYLONG = new Intl.DateTimeFormat("it", { weekday: "long", day: "numeric", month: "long" });
const ymd = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const isPhone = () => matchMedia("(max-width: 720px)").matches;

function calendarHtml(list) {
  const now = new Date();
  calMonth ||= { y: now.getFullYear(), m: now.getMonth() };
  const { y, m } = calMonth;
  const days = new Date(y, m + 1, 0).getDate();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // lunedì prima
  const byDay = {};
  for (const e of list) (byDay[fmtIn(e.date, "it", "key", evTz(e))] ||= []).push(e);
  Object.values(byDay).forEach((a) => a.sort((a, b) => a.date - b.date));
  const todayKey = ymd(now.getFullYear(), now.getMonth(), now.getDate());
  const phone = isPhone();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(`<div class="ac-cell blank" aria-hidden="true"></div>`);
  for (let d = 1; d <= days; d++) {
    const key = ymd(y, m, d), evs = byDay[key] || [];
    const long = DAYLONG.format(new Date(y, m, d));
    const numLabel = phone ? `${long}: ${evs.length ? `${evs.length} ${evs.length === 1 ? "evento" : "eventi"}` : "nessun evento"}` : `Nuovo evento ${long}`;
    cells.push(`<div class="ac-cell ${key === todayKey ? "today" : ""} ${phone && key === calSel ? "sel" : ""}" data-key="${key}">
      <button type="button" class="ac-num" data-day="${key}" aria-label="${numLabel}" title="${numLabel}" ${phone ? `aria-pressed="${key === calSel}"` : ""}>${d}</button>
      <div class="ac-evs">${evs.map((e) => `<button type="button" class="ac-ev" data-edit="${e.id}" title="${esc(e.title)}">${dots(e.people)}<span class="t">${e.noTime ? "—" : fmtIn(e.date, "it", "time", evTz(e))} ${esc(e.title)}</span></button>`).join("")}</div>
      ${evs.length ? `<span class="ac-dots" aria-hidden="true">${evs.slice(0, 4).map((e) => dots(e.people.length ? [e.people[0]] : [])).join("")}</span>` : ""}</div>`);
  }
  // Telefono: sotto il calendario la lista del giorno toccato
  let dayList = "";
  if (phone && calSel?.startsWith(ymd(y, m, 1).slice(0, 7))) {
    const evs = byDay[calSel] || [];
    const [yy, mm, dd] = calSel.split("-").map(Number);
    dayList = `<div class="ac-daylist glass"><div class="row-between"><h3>${DAYLONG.format(new Date(yy, mm - 1, dd))}</h3>${bt("plus", "Nuovo evento", `data-new-day="${calSel}"`, "", "button", "Nuovo evento in questo giorno")}</div>
      ${evs.length ? `<ul class="list">${evs.map((e) => `<li><span>${dots(e.people)} ${e.noTime ? "orario da definire" : fmtIn(e.date, "it", "time", evTz(e))} <span class="muted">(${tzName(evTz(e))})</span> — <strong>${esc(e.title)}</strong></span><span class="row-actions">${editDel(e, `"${esc(e.title)}"`)}</span></li>`).join("")}</ul>` : `<p class="muted">Nessun evento in questo giorno.</p>`}</div>`;
  }
  return `<div class="acal-head"><h2>${MONTHS.format(new Date(y, m, 1))}</h2>
      ${ib("prev", "Mese precedente", 'data-cal="-1"')}${bt("today", "Oggi", 'data-cal="0"')}${ib("next", "Mese successivo", 'data-cal="1"')}</div>
    <div class="acal" role="group" aria-label="Eventi di ${MONTHS.format(new Date(y, m, 1))}">${["lun", "mar", "mer", "gio", "ven", "sab", "dom"].map((d) => `<span class="dow" aria-hidden="true">${d}</span>`).join("")}${cells.join("")}</div>
    ${dayList}`;
}

// ---------- Selezione multipla degli eventi (§32 R-SEL-1…6) ----------
const sel = new Set();
let selShown = []; // eventi visibili nella lista con i filtri attuali
function selectAllShown() {
  selShown.forEach((d) => sel.add(d.id));
  document.querySelectorAll("#results [data-sel]").forEach((c) => (c.checked = sel.has(c.dataset.sel)));
  syncSelAll();
  renderSelbar();
}
function syncSelAll() {
  const all = document.querySelector("[data-sel-all]");
  if (!all) return;
  const boxes = [...document.querySelectorAll("#results [data-sel]")];
  const n = boxes.filter((c) => c.checked).length;
  all.checked = !!boxes.length && n === boxes.length;
  all.indeterminate = n > 0 && n < boxes.length;
}
function selReset() { sel.clear(); renderSelbar(); }
function renderSelbar() {
  const bar = document.getElementById("selbar");
  if (!bar) return;
  const n = sel.size;
  document.body.classList.toggle("has-sel", n > 0);
  bar.hidden = !n;
  if (!n) { bar.innerHTML = ""; return; }
  const col = current;
  // §37 R-MASS-1/8: Modifica in blocco (o Approva/Nascondi per i messaggi) ed Elimina
  const extra = col === "comments"
    ? `${bt("check", `Approva (${n})`, "data-sel-ok")}${bt("hide", `Nascondi (${n})`, "data-sel-hide")}`
    : BULK[col]?.length ? bt("edit", `Modifica (${n})`, "data-sel-edit") : "";
  bar.innerHTML = `<div class="publish-in"><p><strong>${n} ${n === 1 ? "selezionato" : "selezionati"}</strong></p>
    <span class="row-actions">${selShown.some((d) => !sel.has(d.id)) ? bt("check", `Seleziona tutti (${selShown.length})`, "data-sel-allbar") : ""}${bt("close", "Deseleziona", "data-sel-clear")}${extra}${bt("trash", `Elimina (${n})`, "data-sel-del", "")}</span></div>`;
  bar.querySelector("[data-sel-clear]").onclick = () => { sel.clear(); document.querySelectorAll("[data-sel]").forEach((c) => (c.checked = false)); syncSelAll(); renderSelbar(); };
  bar.querySelector("[data-sel-del]").onclick = deleteSelected;
  bar.querySelector("[data-sel-edit]")?.addEventListener("click", openBulkEdit);
  bar.querySelector("[data-sel-ok]")?.addEventListener("click", () => bulkComments("approved"));
  bar.querySelector("[data-sel-hide]")?.addEventListener("click", () => bulkComments("hidden"));
  bar.querySelector("[data-sel-allbar]")?.addEventListener("click", selectAllShown);
}
const selMsg = (t) => { const m = document.getElementById("list-msg"); if (m) m.textContent = t; };
const selBusy = (on, key) => {
  const bar = document.getElementById("selbar");
  bar?.querySelectorAll("button").forEach((b) => (b.disabled = on));
  if (on) bar?.querySelector(key)?.setAttribute("aria-busy", "true");
};
// Scritture a gruppi: Firestore accetta fino a 500 operazioni per volta (R-SEL-4)
async function inBatches(items, fn) {
  const { fs, db } = fb;
  for (let i = 0; i < items.length; i += 400) {
    const batch = fs.writeBatch(db);
    items.slice(i, i + 400).forEach((x) => fn(batch, x));
    await batch.commit();
  }
}
const selNames = (docs) => docs.slice(0, 5).map((d) => `"${d.title || d.name || "Anonimo"}"`).join(", ") + (docs.length > 5 ? ` e altri ${docs.length - 5}` : "");

async function deleteSelected() {
  const col = current;
  const docs = docsCache.filter((d) => sel.has(d.id));
  const n = docs.length;
  if (!n) return;
  if (col === "comments") return bulkComments("delete");
  if (!(await ask(`Eliminare ${countOf(col, n)}? ${selNames(docs)}. Spariranno dal sito alla prossima pubblicazione. Non si può annullare.`, `Elimina (${n})`, "trash"))) return;
  const { fs, db } = fb;
  selBusy(true, "[data-sel-del]");
  try {
    await inBatches(docs, (batch, d) => batch.delete(fs.doc(db, col, d.id)));
    await touchMeta();
    selReset();
    await renderPanel();
    selMsg(`Eliminati: ${countOf(col, n)}.`);
  } catch (err) {
    console.error(err);
    renderSelbar();
    selMsg("Eliminazione non riuscita: riprova.");
  }
}

// §37 R-MASS-8: messaggi approvati, nascosti o eliminati in blocco; la cartina dei fan si aggiorna insieme (R-MAP-5)
async function bulkComments(state) {
  const docs = docsCache.filter((d) => sel.has(d.id));
  const n = docs.length;
  if (!n) return;
  const q = { approved: [`Approvare ${countOf("comments", n)}? Compariranno subito sul sito.`, `Approva (${n})`, "check"],
    hidden: [`Nascondere ${countOf("comments", n)}? Spariscono dal sito ma non vengono cancellati.`, `Nascondi (${n})`, "hide"],
    delete: [`Eliminare ${countOf("comments", n)}? ${selNames(docs)}. Non si può annullare.`, `Elimina (${n})`, "trash"] }[state];
  if (!(await ask(...q))) return;
  const { fs, db } = fb;
  selBusy(true, state === "delete" ? "[data-sel-del]" : state === "approved" ? "[data-sel-ok]" : "[data-sel-hide]");
  try {
    const delta = {};
    await inBatches(docs, (batch, c) => {
      const ref = fs.doc(db, "comments", c.id);
      if (state === "delete") batch.delete(ref); else batch.update(ref, { approved: state === "approved", hidden: state === "hidden" });
      const wasOn = !!c.approved, isOn = state === "approved";
      if (c.country && wasOn !== isOn) delta[c.country] = (delta[c.country] || 0) + (isOn ? 1 : -1);
    });
    const inc = Object.fromEntries(Object.entries(delta).filter(([, v]) => v).map(([k, v]) => [k, fs.increment(v)]));
    if (Object.keys(inc).length) await fs.setDoc(fs.doc(db, "stats", "countries"), inc, { merge: true });
    selReset();
    await refreshBadge();
    await renderPanel();
    selMsg(`${{ approved: "Approvati", hidden: "Nascosti", delete: "Eliminati" }[state]}: ${countOf("comments", n)}.`);
  } catch (err) {
    console.error(err);
    renderSelbar();
    selMsg("Operazione non riuscita: riprova.");
  }
}

// §37 R-MASS-4…7: modifica in blocco. Si cambiano solo i campi con la spunta "Cambia".
function openBulkEdit() {
  const col = current, s = SECTIONS[col];
  const docs = docsCache.filter((d) => sel.has(d.id));
  const n = docs.length;
  if (!n || !BULK[col]?.length) return;
  const defs = BULK[col].map((k) => (k === "tz" ? ["tz", "Fuso orario (l'ora scritta resta la stessa, cambia il fuso)", "tz"] : s.fields.find((f) => f[0] === k))).filter(Boolean);
  const inner = (f) => {
    const [k, label, type = "text"] = f;
    if (type === "tz") return `<label>${label}<select name="tz">${tzOptions(BANGKOK)}</select></label>`;
    if (type === "people") return `<div class="bulk-mode" role="radiogroup" aria-label="Come cambiare ${esc(label)}">
        ${[["add", "Aggiungi"], ["remove", "Togli"], ["set", "Sostituisci con"]].map(([v, t], i) => `<label class="check"><input type="radio" name="${k}_mode" value="${v}" ${i ? "" : "checked"}> ${t}</label>`).join("")}</div>${fieldHtml([k, label, type])}`;
    return fieldHtml([k, label, type]);
  };
  const dlg = openDialog(`Modifica ${countOf(col, n)}`,
    `<p class="muted">Spunta "Cambia" accanto ai campi da modificare: gli altri restano come sono in ogni ${oneOf(col)}.</p>
     ${defs.map((f) => `<div class="bulk-f"><label class="check bulk-on"><input type="checkbox" data-bulk-on="${f[0]}"> Cambia</label><div class="bulk-in" data-bulk-in="${f[0]}" inert>${inner(f)}</div></div>`).join("")}`,
    `${bt("close", "Annulla", "data-ed-cancel")}${bt("save", `Applica a ${n}`, "data-save", "", "submit")}`);
  const form = dlg.querySelector("form");
  form.querySelectorAll("[data-bulk-on]").forEach((c) => (c.onchange = () => {
    const box = form.querySelector(`[data-bulk-in="${c.dataset.bulkOn}"]`);
    box.inert = !c.checked;
    box.classList.toggle("on", c.checked);
    if (c.checked) box.querySelector("input:not([type=radio]), select")?.focus();
  }));
  form.onsubmit = async (e) => {
    e.preventDefault();
    const msg = form.querySelector(".form-msg");
    const on = defs.filter((f) => form.querySelector(`[data-bulk-on="${f[0]}"]`).checked);
    if (!on.length) { msg.textContent = "Spunta \"Cambia\" su almeno un campo."; return; }
    const plain = on.filter((f) => f[2] !== "people" && f[2] !== "tz");
    const vals = readForm(form, plain);
    const show = (f) => {
      const [k, label, type = "text"] = f, short = label.replace(/\s*\(.*$/, "");
      if (type === "tz") return `${short} → ${tzName(form.elements.tz.value)}`;
      if (type === "people") {
        const ppl = [...form.querySelectorAll(`input[name="${k}"]:checked`)].map((i) => personName(i.value)).join(", ") || "nessuno";
        return `${short}: ${{ add: "aggiungi", remove: "togli", set: "sostituisci con" }[form.elements[`${k}_mode`].value]} ${ppl}`;
      }
      if (type.startsWith("select:")) return `${short} → ${form.elements[k].selectedOptions[0]?.text || "nessuno"}`;
      return `${short} → ${vals[k] === "" ? "(vuoto)" : vals[k]}`;
    };
    if (!(await ask(`Cambiare ${on.map(show).join("; ")} in ${countOf(col, n)}?`, `Applica a ${n}`, "save"))) return;
    const { fs, db } = fb;
    const btn = form.querySelector("[data-save]");
    btn.disabled = true;
    msg.textContent = "Salvataggio…";
    try {
      await inBatches(docs, (batch, d) => {
        const patch = { ...vals, updatedAt: fs.serverTimestamp() };
        for (const [k, , type] of on) {
          if (type === "people") {
            const pick = [...form.querySelectorAll(`input[name="${k}"]:checked`)].map((i) => i.value);
            const mode = form.elements[`${k}_mode`].value, cur = d[k] || [];
            patch[k] = mode === "set" ? pick : mode === "add" ? [...cur, ...pick.filter((p) => !cur.includes(p))] : cur.filter((p) => !pick.includes(p));
          }
          if (type === "tz") { // stessa ora scritta, nuovo fuso (R-TZ-1)
            const tz = form.elements.tz.value, local = toZonedInput(d.date, evTz(d));
            patch.tz = tz;
            patch.date = fs.Timestamp.fromDate(zonedToDate(local.slice(0, 10), d.noTime ? "12:00" : local.slice(11, 16), tz));
          }
        }
        batch.update(fs.doc(db, col, d.id), patch);
      });
      await touchMeta();
      dlg.close();
      selReset();
      await renderPanel();
      selMsg(`Modificati: ${countOf(col, n)}. Vanno online con "Pubblica ora".`);
    } catch (err) {
      console.error(err);
      msg.textContent = `Salvataggio non riuscito: ${err.message}`;
      btn.disabled = false;
    }
  };
}

function bindResults(box, col, draw) {
  box.querySelector("[data-sel-all]")?.addEventListener("change", (e) => {
    selShown.forEach((d) => (e.target.checked ? sel.add(d.id) : sel.delete(d.id)));
    box.querySelectorAll("[data-sel]").forEach((c) => (c.checked = sel.has(c.dataset.sel)));
    renderSelbar();
  });
  box.querySelectorAll("[data-sel]").forEach((c) => (c.onchange = () => { c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); syncSelAll(); renderSelbar(); }));
  box.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => openEditor(col, docsCache.find((d) => d.id === b.dataset.edit))));
  box.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
    const d = docsCache.find((x) => x.id === b.dataset.del);
    if (!(await ask(`Eliminare definitivamente "${d.title || ""}"? La pagina sparirà dal sito alla prossima pubblicazione. Non si può annullare.`, "Elimina", "trash"))) return;
    const { fs, db } = fb;
    await fs.deleteDoc(fs.doc(db, col, d.id));
    await touchMeta();
    renderPanel();
  }));
  // Calendario
  box.querySelectorAll("[data-cal]").forEach((b) => (b.onclick = () => {
    const n = +b.dataset.cal, now = new Date();
    calMonth = n ? (({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (m + n + 12) % 12 }))(calMonth) : { y: now.getFullYear(), m: now.getMonth() };
    draw();
    box.querySelector(`[data-cal="${n}"]`)?.focus();
  }));
  const newOn = (key) => openEditor("events", null, { date: `${key}T19:00` });
  box.querySelectorAll("[data-day]").forEach((b) => (b.onclick = () => {
    if (isPhone()) { calSel = b.dataset.day; draw(); box.querySelector(".ac-daylist")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    else newOn(b.dataset.day);
  }));
  box.querySelectorAll(".ac-cell[data-key]").forEach((c) => c.addEventListener("click", (e) => { if (!e.target.closest("button") && !isPhone()) newOn(c.dataset.key); }));
  box.querySelector("[data-new-day]")?.addEventListener("click", (e) => newOn(e.currentTarget.dataset.newDay));
  // Messaggi
  const byId = Object.fromEntries(docsCache.map((c) => [c.id, c]));
  const act = (sel, fn) => box.querySelectorAll(sel).forEach((b) => (b.onclick = async () => { if ((await fn(byId[b.getAttribute(sel.slice(1, -1))])) !== false) { await refreshBadge(); renderPanel(); } }));
  const who = (c) => (c.name ? `di ${c.name}` : "anonimo");
  act("[data-ok]", async (c) => ((await ask(`Approvare il messaggio ${who(c)}? Comparirà subito sul sito.`, "Approva")) ? setCommentState(c, "approved") : false));
  act("[data-hide]", async (c) => ((await ask(`Nascondere il messaggio ${who(c)}? Sparisce dal sito ma non viene cancellato.`, "Nascondi", "hide")) ? setCommentState(c, "hidden") : false));
  act("[data-cdel]", async (c) => ((await ask(`Eliminare il messaggio ${who(c)}? Non si può annullare.`, "Elimina", "trash")) ? setCommentState(c, "delete") : false));
}

// Stato di un messaggio. Cartina dei fan (spec §19, R-MAP-5): il conteggio per paese sta in stats/countries e cambia insieme al messaggio.
function setCommentState(c, state) {
  const { fs, db } = fb;
  const batch = fs.writeBatch(db);
  const ref = fs.doc(db, "comments", c.id);
  if (state === "delete") batch.delete(ref);
  else batch.update(ref, { approved: state === "approved", hidden: state === "hidden" });
  const wasOn = !!c.approved, isOn = state === "approved";
  if (c.country && wasOn !== isOn) batch.set(fs.doc(db, "stats", "countries"), { [c.country]: fs.increment(isOn ? 1 : -1) }, { merge: true });
  return batch.commit();
}

// Ricalcola da zero la cartina contando tutti i messaggi pubblicati con un paese.
async function recountCountries() {
  const { fs, db } = fb;
  const snap = await fs.getDocs(fs.query(fs.collection(db, "comments"), fs.where("approved", "==", true)));
  const counts = {};
  snap.docs.forEach((d) => { const c = d.data().country; if (/^[A-Z]{2}$/.test(c || "")) counts[c] = (counts[c] || 0) + 1; });
  await fs.setDoc(fs.doc(db, "stats", "countries"), counts);
  alert(`Cartina aggiornata: ${Object.keys(counts).length} paesi, ${snap.size} messaggi pubblicati.`);
}

// ---------- Riquadro di modifica (R-ADM-8) ----------

// Fuso dell'orario (spec §23.1): l'ora si scrive come arriva, il calcolo dell'istante si fa al salvataggio (R-TZ-1).
const lastTz = () => { try { return localStorage.getItem("adminTz") || BANGKOK; } catch { return BANGKOK; } }; // D45
function tzOptions(sel) {
  const others = allTz().filter((z) => !QUICK_TZ.includes(z) && z.includes("/")).map((z) => [z, `${cityOf(z)} (${gmtLabel(z)})`]).sort((a, b) => a[1].localeCompare(b[1]));
  const o = ([v, l]) => `<option value="${v}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`;
  return [[BANGKOK, "Bangkok (ora thailandese)"], [ROME, "Roma (ora italiana)"]].map(o).join("")
    + `<optgroup label="Altro fuso…">${others.map(o).join("")}</optgroup>`;
}
// conversione mostrata sotto il campo, per controllo (R-TZ-2)
function tzPreview(form) {
  const out = form.querySelector("[data-tz-preview]");
  if (!out) return;
  const day = form.elements.date_day.value, time = form.elements.date_time.value, tz = form.elements.tz.value;
  const nt = form.elements.noTime;
  form.elements.date_time.disabled = nt.checked;
  form.elements.date_time.required = !nt.checked;
  if (nt.checked) return (out.textContent = "Sul sito comparirà \"Orario da definire\", con la data del luogo dell'evento.");
  if (!day || !time) return (out.textContent = "");
  const v = `${day}T${time}`;
  const d = zonedToDate(day, time, tz);
  const other = tz === ROME ? BANGKOK : ROME;
  const dd = fmtIn(d, "it", "key", other) === v.slice(0, 10) ? "" : ` di ${fmtIn(d, "it", "date", other)}`;
  out.textContent = `= ore ${fmtIn(d, "it", "time", other)}${dd} ${tzName(other)}`;
}

const pcTotal = (d) => Object.values(d.counts || {}).reduce((a, n) => a + (Number(n) || 0), 0);

// Righe ripetibili (piattaforme, immagini, template): "rows:chiave=Etichetta[:tipo]|…" (spec §27)
const rowCols = (type) => type.slice(5).split("|").map((c) => { const [k, rest] = c.split("="); const [label, t = "text"] = rest.split(":"); return { k, label, t }; });
function rowsInner(cols, items) {
  return `<ol class="rows-list">${items.map((it, i) => `<li class="rows-item" data-row="${i}">
    ${cols.map((c) => `<label>${c.label}<input data-k="${c.k}" type="${c.t}" value="${esc(it[c.k] || "")}" autocomplete="off"></label>`).join("")}
    <span class="row-actions">${ib("up", `Sposta su la riga ${i + 1}`, `data-rup="${i}" ${i ? "" : "disabled"}`)}${ib("down", `Sposta giù la riga ${i + 1}`, `data-rdown="${i}" ${i < items.length - 1 ? "" : "disabled"}`)}${ib("trash", `Togli la riga ${i + 1}`, `data-rdel="${i}"`)}</span></li>`).join("")}</ol>`;
}
const readRows = (fs) => [...fs.querySelectorAll("[data-row]")].map((li) => Object.fromEntries([...li.querySelectorAll("[data-k]")].map((i) => [i.dataset.k, i.value.trim()])));
function bindRows(form, touched) {
  form.querySelectorAll("[data-rows]").forEach((fs) => {
    const cols = rowCols(fs.dataset.rows);
    const list = fs.querySelector("[data-rlist]");
    fs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-radd], [data-rup], [data-rdown], [data-rdel]");
      if (!b) return;
      const items = readRows(fs);
      if (b.dataset.radd !== undefined) items.push({});
      else if (b.dataset.rup) { const i = +b.dataset.rup; [items[i - 1], items[i]] = [items[i], items[i - 1]]; }
      else if (b.dataset.rdown) { const i = +b.dataset.rdown; [items[i + 1], items[i]] = [items[i], items[i + 1]]; }
      else items.splice(+b.dataset.rdel, 1);
      list.innerHTML = rowsInner(cols, items);
      touched();
      (b.dataset.radd !== undefined ? list.querySelector("li:last-child input") : null)?.focus();
    });
  });
}

function fieldHtml([name, label, type = "text", required, max], value, doc, preset = {}) {
  const req = required ? "required" : "";
  const ml = max ? `maxlength="${max}"` : "";
  if (type === "textarea") return `<label>${label}<textarea name="${name}" rows="6" ${req}>${esc(value ?? "")}</textarea></label>`;
  if (type === "textarea-short") return `<label>${label}<textarea name="${name}" rows="2" ${ml}>${esc(value ?? "")}</textarea></label>`;
  if (type.startsWith("select:")) {
    const opts = type.slice(7).split("|").map((o) => o.split("="));
    return `<label>${label}<select name="${name}" ${req}>${opts.map(([v, t]) => `<option value="${v}" ${value === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
  }
  if (type === "people") {
    const on = new Set(value || []);
    const boxes = PEOPLE.map(([id, person]) =>
      `<label><input type="checkbox" name="${name}" value="${id}" ${on.has(id) ? "checked" : ""}> ${esc(person)}</label>`).join("");
    return `<fieldset class="checks"><legend>${label}</legend>${boxes}</fieldset>`;
  }
  if (type === "date") return `<label>${label}<input type="date" name="${name}" value="${value ? toLocalInput(value).slice(0, 10) : ""}" ${req}></label>`;
  if (type.startsWith("rows:")) return `<fieldset class="rows-ed" data-rows="${esc(type)}" data-name="${name}"><legend>${label}</legend><div data-rlist>${rowsInner(rowCols(type), Array.isArray(value) ? value : [])}</div>
    <div class="be-add">${bt("plus", "Aggiungi", "data-radd", "ghost", "button", `Aggiungi: ${label}`)}</div></fieldset>`;
  if (type === "cast") {
    const by = Object.fromEntries((value || []).map((c) => [c.person, c]));
    return `<fieldset class="cast-ed"><legend>${label}</legend><p class="muted">Spunta chi è presente e scrivi il personaggio. Gli episodi sono facoltativi (es. "1–12", "ep. 3, 5", "cameo ep. 10").</p>
      ${MEMBERS.map(([id, n]) => `<div class="cast-row"><label class="cast-on"><input type="checkbox" name="cast_${id}" ${by[id] ? "checked" : ""}> <strong>${esc(n)}</strong></label>
        <label>Personaggio<input name="cast_${id}_char" value="${esc(by[id]?.character || "")}" autocomplete="off"></label>
        <label>Episodi<input name="cast_${id}_ep" value="${esc(by[id]?.episodes || "")}" autocomplete="off"></label></div>`).join("")}</fieldset>`;
  }
  if (type === "counts") {
    const v = value || {};
    return `<fieldset class="counts-ed"><legend>${label}</legend><div class="counts-grid">
      ${[...MEMBERS, ["group", "Di gruppo"]].map(([id, n]) => `<label>${esc(n)}<input type="number" min="0" step="1" name="count_${id}" value="${Number(v[id]) || 0}"></label>`).join("")}</div>
      <p class="muted">Totale: <strong data-count-total>${pcTotal({ counts: v })}</strong> card</p></fieldset>`;
  }
  if (type === "sections") {
    return `<fieldset class="checks sections-ed"><legend>${label}</legend><p class="muted">Una sezione spenta sparisce da menu, footer e Google e, dopo la pubblicazione, il suo indirizzo porta a "Pagina non trovata". I contenuti non vengono cancellati. Home e Privacy restano sempre accese.</p>
      ${SITE_SECTIONS.map((x) => `<label class="switch"><input type="checkbox" name="sec_${x.key}" ${isOn({ sections: value }, x.key) ? "checked" : ""}> ${esc(x.label)}</label>`).join("")}</fieldset>`;
  }
  if (type === "blocks") return `<fieldset class="blocks-ed"><legend>${label}</legend><p class="muted">Ogni blocco ha titolo, immagine, testo e link per approfondire. Sul sito le immagini si alternano a sinistra e a destra.</p><div data-blocks></div></fieldset>`;
  if (type === "datetime") return `<label>${label}<input type="datetime-local" name="${name}" value="${value ? toLocalInput(value) : ""}" ${req}></label>`;
  if (type === "datetime-tz") {
    const tz = doc ? evTz(doc) : lastTz(); // un evento esistente si riapre nel suo fuso (R-TZ-3)
    const v = value ? toZonedInput(value, tz) : preset[name] || "";
    const nt = !!doc?.noTime; // §30 R-NT-1: evento senza orario
    return `<div class="dt-tz"><label>Data<input type="date" name="${name}_day" value="${v.slice(0, 10)}" ${req}></label>
      <label>Ora (come te la passano)<input type="time" name="${name}_time" value="${nt ? "" : v.slice(11, 16)}" ${nt ? "disabled" : req}></label>
      <label class="check dt-notime"><input type="checkbox" name="noTime" ${nt ? "checked" : ""}> Orario non ancora comunicato</label>
      <label>Fuso dell'orario<select name="tz">${tzOptions(tz)}</select></label>
      <p class="muted dt-preview" data-tz-preview aria-live="polite"></p></div>`;
  }
  return `<label>${label}<input type="${type}" name="${name}" value="${esc(value ?? "")}" ${req} ${ml} autocomplete="off"></label>`;
}

function readForm(form, fields) {
  const out = {};
  for (const [name, , type = "text"] of fields) {
    if (type === "people") { out[name] = [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value); continue; }
    if (type === "blocks") {
      out[name] = form._readBlocks();
      // testo unito dei blocchi: serve per la descrizione su Google e per le pagine create prima dei blocchi
      out.body = out[name].map((b) => b.body).filter(Boolean).join("\n\n");
      out.bodyEn = out[name].map((b) => b.bodyEn).filter(Boolean).join("\n\n");
      continue;
    }
    if (type === "date") { out[name] = fb.fs.Timestamp.fromDate(new Date(`${form.elements[name].value}T12:00:00`)); continue; }
    if (type.startsWith("rows:")) { out[name] = readRows(form.querySelector(`[data-name="${name}"]`)).filter((r) => Object.values(r).some(Boolean)); continue; }
    if (type === "cast") {
      out[name] = MEMBERS.filter(([id]) => form.elements[`cast_${id}`].checked).map(([id]) => ({ person: id, character: form.elements[`cast_${id}_char`].value.trim(), episodes: form.elements[`cast_${id}_ep`].value.trim() }));
      continue;
    }
    if (type === "counts") { out[name] = Object.fromEntries([...MEMBERS, ["group"]].map(([id]) => [id, Math.max(0, Number(form.elements[`count_${id}`].value) || 0)])); continue; }
    if (type === "sections") { out[name] = Object.fromEntries(SITE_SECTIONS.map((x) => [x.key, form.elements[`sec_${x.key}`].checked])); continue; }
    if (type === "datetime-tz") {
      const tz = form.elements.tz.value, noTime = form.elements.noTime.checked;
      // senza orario: mezzogiorno del giorno dell'evento nel suo fuso (R-NT-4)
      out[name] = fb.fs.Timestamp.fromDate(zonedToDate(form.elements[`${name}_day`].value, noTime ? "12:00" : form.elements[`${name}_time`].value, tz));
      out.tz = tz;
      out.noTime = noTime;
      try { localStorage.setItem("adminTz", tz); } catch {}
      continue;
    }
    const v = form.elements[name].value.trim();
    if (type === "datetime") out[name] = fb.fs.Timestamp.fromDate(new Date(v));
    else if (type === "number") out[name] = Number(v) || 0;
    else out[name] = v;
  }
  return out;
}

function uniqueSlug(base, selfId, extra = []) {
  const taken = new Set([...docsCache.filter((d) => d.id !== selfId).map((d) => d.slug), ...extra]);
  let s = base || "senza-titolo", n = 2;
  while (taken.has(s)) s = `${base}-${n++}`;
  return s;
}

/** Apre il riquadro (dialog) con titolo, corpo e piede. Restituisce l'elemento. */
function openDialog(title, body, foot, { guard } = {}) {
  const dlg = document.getElementById("editor");
  const opener = document.activeElement;
  dlg.innerHTML = `<form class="ed-form" novalidate>
    <header class="ed-head"><h2 id="ed-title">${title}</h2>${ib("close", "Chiudi", "data-ed-x")}</header>
    <div class="ed-body">${body}</div>
    <footer class="ed-foot"><p class="muted form-msg" role="status" aria-live="polite"></p>${foot}</footer></form>`;
  const tryClose = async () => { if (!guard || (await guard())) dlg.close(); };
  dlg.querySelectorAll("[data-ed-x], [data-ed-cancel]").forEach((b) => (b.onclick = tryClose));
  dlg.oncancel = (e) => { e.preventDefault(); tryClose(); }; // Esc
  dlg.onclose = () => opener?.isConnected && opener.focus();
  dlg.showModal();
  dlg.querySelector(".ed-body input, .ed-body select, .ed-body textarea, .ed-body button")?.focus();
  return dlg;
}

function openEditor(col, doc, preset = {}) {
  const s = SECTIONS[col];
  const slugInfo = s.slug
    ? `<p class="muted">Indirizzo della pagina: ${doc?.slug ? `<code>/${s.path}/${esc(doc.slug)}/</code> (fisso, per non rompere i link già indicizzati)` : "generato al primo salvataggio dal titolo"}</p>`
    : "";
  let dirty = false;
  const dlg = openDialog(doc ? `Modifica ${s.one}` : s.nuovo,
    slugInfo + s.fields.map((f) => fieldHtml(f, doc?.[f[0]], doc, preset)).join(""),
    `${bt("close", "Annulla", "data-ed-cancel")}${bt("save", "Salva", "data-save", "", "submit")}`,
    { guard: async () => !dirty || ask("Chiudere senza salvare le modifiche?", "Chiudi senza salvare", "close") });
  const form = dlg.querySelector("form");
  form.addEventListener("input", () => (dirty = true));
  const bbox = form.querySelector("[data-blocks]");
  if (bbox) bindBlocks(form, bbox, doc, () => (dirty = true));
  bindRows(form, () => (dirty = true));
  bindCounts(form);
  if (form.elements.tz) { form.addEventListener("input", () => tzPreview(form)); form.addEventListener("change", () => tzPreview(form)); tzPreview(form); }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const msg = form.querySelector(".form-msg");
    if (!form.reportValidity()) return;
    const name = form.elements.title?.value.trim();
    if (!(await ask(doc ? `Salvare le modifiche${name ? ` a "${name}"` : ""}?` : `Creare: ${s.nuovo.toLowerCase()}${name ? ` "${name}"` : ""}?`, "Salva", "save"))) return;
    const { fs, db } = fb;
    const val = readForm(form, s.fields);
    const bad = s.validate?.(val);
    if (bad) { msg.textContent = bad; return; }
    const btn = form.querySelector("[data-save]");
    btn.disabled = true;
    msg.textContent = "Salvataggio…";
    try {
      if (s.slug && !doc?.slug) {
        const plain = { ...val, date: val.date?.toDate?.() }; // con val.tz: la data del luogo (R-TZ-6)
        val.slug = uniqueSlug(s.slug(plain), doc?.id);
      }
      val.updatedAt = fs.serverTimestamp();
      if (doc) await fs.updateDoc(fs.doc(db, col, doc.id), val);
      else await fs.addDoc(fs.collection(db, col), val);
      await touchMeta();
      dirty = false;
      dlg.close();
      await renderPanel();
      const lm = document.getElementById("list-msg");
      if (lm) lm.textContent = `Salvato: "${val.title || ""}".`;
    } catch (err) {
      console.error(err);
      msg.textContent = `Salvataggio non riuscito: ${err.message}`;
      btn.disabled = false;
    }
  };
}

// Totale delle photocard aggiornato mentre si scrive (R-PC-2)
function bindCounts(form) {
  const out = form.querySelector("[data-count-total]");
  if (!out) return;
  form.addEventListener("input", (e) => { if (e.target.name?.startsWith("count_")) out.textContent = [...form.querySelectorAll('[name^="count_"]')].reduce((a, i) => a + (Number(i.value) || 0), 0); });
}

// Editor dei blocchi della Biografia (spec §25.1, R-BIO-1/2)
const B_FIELDS = [["title", "Titolo del blocco"], ["imageUrl", "Immagine (URL, facoltativa)", "url"], ["imageAlt", "Descrizione dell'immagine"], ["body", "Testo (riga vuota = nuovo paragrafo, **grassetto**)", "textarea"],
  ["titleEn", EN("Titolo")], ["bodyEn", EN("Testo"), "textarea"], ["imageAltEn", EN("Descrizione dell'immagine")]];
function bindBlocks(form, box, doc, touched) {
  // pagine create prima dei blocchi: il vecchio testo diventa il primo blocco
  let blocks = Array.isArray(doc?.blocks) && doc.blocks.length ? structuredClone(doc.blocks)
    : doc?.body ? [{ title: "", body: doc.body, bodyEn: doc.bodyEn || "", links: [] }] : [{ title: "", body: "", links: [] }];
  const read = () => {
    blocks = [...box.querySelectorAll("[data-b]")].map((li) => {
      const b = {};
      B_FIELDS.forEach(([k]) => (b[k] = li.querySelector(`[data-k="${k}"]`).value.trim()));
      b.links = [...li.querySelectorAll("[data-l]")].map((r) => ({ label: r.querySelector('[data-k="label"]').value.trim(), labelEn: r.querySelector('[data-k="labelEn"]').value.trim(), url: r.querySelector('[data-k="url"]').value.trim() })).filter((l) => l.url || l.label);
      return b;
    });
    return blocks;
  };
  form._readBlocks = () => read().filter((b) => b.title || b.body || b.imageUrl || b.links.length);
  const inp = (k, label, v, type = "text") => type === "textarea"
    ? `<label>${label}<textarea data-k="${k}" rows="5">${esc(v || "")}</textarea></label>`
    : `<label>${label}<input data-k="${k}" type="${type}" value="${esc(v || "")}" autocomplete="off"></label>`;
  const draw = (focusSel) => {
    box.innerHTML = `<ol class="be-list">${blocks.map((b, i) => `<li class="be-item" data-b="${i}">
      <div class="be-head"><strong>Blocco ${i + 1}${b.title ? ` · ${esc(b.title)}` : ""}</strong><span class="row-actions">
        ${ib("up", `Sposta su il blocco ${i + 1}`, `data-bup="${i}" ${i ? "" : "disabled"}`)}${ib("down", `Sposta giù il blocco ${i + 1}`, `data-bdown="${i}" ${i < blocks.length - 1 ? "" : "disabled"}`)}${ib("trash", `Elimina il blocco ${i + 1}`, `data-bdel="${i}"`)}</span></div>
      ${B_FIELDS.map(([k, l, t]) => inp(k, l, b[k], t)).join("")}
      <fieldset class="be-links"><legend>Link per approfondire (articoli, interviste…)</legend>
        ${(b.links || []).map((l, j) => `<div class="be-link" data-l="${j}">${inp("label", "Titolo del link", l.label)}${inp("url", "Indirizzo", l.url, "url")}${inp("labelEn", "🇬🇧 Titolo in inglese", l.labelEn)}${ib("trash", `Elimina il link ${j + 1}`, `data-ldel="${i}:${j}"`)}</div>`).join("")}
        ${bt("plus", "Aggiungi un link", `data-ladd="${i}"`)}</fieldset></li>`).join("")}</ol>
      <div class="be-add">${bt("plus", "Aggiungi un blocco", "data-badd", "")}</div>`;
    const on = (sel, fn) => box.querySelectorAll(sel).forEach((b) => (b.onclick = async () => { read(); if ((await fn(b)) === false) return; touched(); draw(); }));
    on("[data-bup]", (b) => { const i = +b.dataset.bup; [blocks[i - 1], blocks[i]] = [blocks[i], blocks[i - 1]]; });
    on("[data-bdown]", (b) => { const i = +b.dataset.bdown; [blocks[i + 1], blocks[i]] = [blocks[i], blocks[i + 1]]; });
    on("[data-bdel]", async (b) => { const i = +b.dataset.bdel; if (!(await ask(`Togliere il blocco ${i + 1}? Diventa definitivo quando salvi.`, "Togli", "trash"))) return false; blocks.splice(i, 1); });
    on("[data-badd]", () => { blocks.push({ title: "", body: "", links: [] }); });
    on("[data-ladd]", (b) => { const i = +b.dataset.ladd; (blocks[i].links ||= []).push({ label: "", url: "" }); });
    on("[data-ldel]", (b) => { const [i, j] = b.dataset.ldel.split(":").map(Number); blocks[i].links.splice(j, 1); });
    if (focusSel) box.querySelector(focusSel)?.focus();
  };
  draw();
}

// Import massivo da Excel: eventi (spec §22), discografia (§36 R-SPOT-8) e tutte le altre liste (§37 R-MASS-9…12)
async function openImportDialog(e) {
  const col = e?.currentTarget?.hasAttribute?.("data-import") && SECTIONS[current]?.fields && current !== "comments" ? current : "events";
  if (current !== col) await go(col);
  const mod = col === "events" ? import("./import-events.js") : col === "releases" ? import("./import-releases.js") : import("./import-generic.js");
  const { openImport } = await mod;
  const dlg = openDialog(`Importa ${MANY[col]} da Excel`, `<div data-imp></div>`, ib("close", "Chiudi", "data-ed-cancel"));
  if (!docsCache.length || current !== col) docsCache = await load(col);
  openImport(dlg.querySelector("[data-imp]"), {
    fb, existing: docsCache, uniqueSlug, touchMeta, ask, col, section: SECTIONS[col], people: PEOPLE, many: MANY[col],
    done: async (msg) => { dlg.close(); await renderPanel(); const lm = document.getElementById("list-msg"); if (lm) lm.textContent = `${msg} Vanno online con "Pubblica ora".`; },
  });
}

// ---------- Dashboard (R-ADM-11..15) ----------

const MONTH = new Intl.DateTimeFormat("it", { month: "long" });
const cap = (s) => s[0].toUpperCase() + s.slice(1);

async function renderDashboard(panel) {
  const { fs, db } = fb;
  const [events, comments, posts, releases, metaSnap, built] = await Promise.all([
    load("events"), load("comments"), load("posts"), load("releases"),
    fs.getDoc(fs.doc(db, "settings", "meta")), getBuilt(),
  ]);
  const now = new Date();
  const todo = [], info = [];

  // Eventi del mese (R-ADM-12)
  const inMonth = (y, m) => events.some((e) => e.date && e.date.getFullYear() === y && e.date.getMonth() === m);
  const missing = [];
  if (!inMonth(now.getFullYear(), now.getMonth())) missing.push(now);
  const nextM = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  if (now.getDate() >= 20 && !inMonth(nextM.getFullYear(), nextM.getMonth())) missing.push(nextM);
  if (missing.length) todo.push(`<section class="dcard todo glass"><h2>Carica gli eventi del mese</h2>
    <p>${missing.map((d) => cap(MONTH.format(d))).join(" e ")} ${missing.length > 1 ? "non hanno" : "non ha"} ancora eventi.</p>
    <div class="row-actions">${bt("plus", "Aggiungi evento", "data-d-new", "")}${bt("upload", "Importa da Excel", "data-d-import")}</div></section>`);

  // Messaggi da approvare (R-ADM-13)
  const pending = comments.filter((c) => stateOf(c) === "pending").sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  pendingCount = pending.length;
  const rname = (id) => recipients.find((r) => r.id === id)?.name || id;
  if (pending.length) todo.push(`<section class="dcard todo glass"><h2>Messaggi da approvare <span class="badge">${pending.length}</span></h2>
    <ul class="list dlist">${pending.slice(0, 3).map((c) => `<li><span><strong>${esc(c.name || "Anonimo")}</strong>${c.target === "guestbook" ? ` → ${esc(rname(c.to || GROUP))}` : ""}<br><span class="muted">${esc(c.text.length > 90 ? c.text.slice(0, 90) + "…" : c.text)}</span></span>
      <span class="row-actions">${ib("check", `Approva il messaggio di ${c.name || "Anonimo"}`, `data-d-ok="${c.id}"`, "")}${ib("hide", `Nascondi il messaggio di ${c.name || "Anonimo"}`, `data-d-hide="${c.id}"`)}</span></li>`).join("")}</ul>
    <div class="row-actions">${bt("arrow", "Vedi tutti", "data-d-go=comments", "ghost", "button", "Vedi tutti i messaggi da approvare")}</div></section>`);

  // Modifiche non ancora online (R-ADM-15)
  const updated = metaSnap.exists() ? metaSnap.data().updatedAt?.toDate?.() : null;
  const builtAt = built?.builtAt ? new Date(built.builtAt) : null;
  if (updated && (!builtAt || updated > builtAt)) todo.push(`<section class="dcard todo glass"><h2>Modifiche non ancora online</h2>
    <p>Hai salvato alle ${updated.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" })} del ${updated.toLocaleDateString("it-IT")}, dopo l'ultima pubblicazione${builtAt ? ` (${builtAt.toLocaleString("it-IT")})` : ""}. Vanno online da sole entro un'ora.</p>
    <div class="row-actions">${lt("publish", "Pubblica ora", publishUrl, 'target="_blank" rel="noopener"', "", "Pubblica ora (apre GitHub)")}</div></section>`);

  // Prossimo evento
  const next = events.filter((e) => (e.noTime ? e.date.getTime() + 12 * 3600e3 : e.date) > now && e.status !== "cancelled").sort((a, b) => a.date - b.date)[0];
  if (next) {
    const days = Math.round((new Date(next.date).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 864e5);
    info.push(`<section class="dcard glass"><h2>Prossimo evento</h2>
      <p><strong>${esc(next.title)}</strong><br>${fmtDate(next.date, "it", evTz(next))}, ${next.noTime ? "orario da definire" : "ore " + fmtIn(next.date, "it", "time", evTz(next))} <span class="muted">(${tzName(evTz(next))})</span></p>
      <p class="big-num">${days === 0 ? "Oggi" : days === 1 ? "Domani" : `Tra ${days} giorni`}</p>
      <div class="row-actions">${bt("edit", "Modifica", `data-d-edit="${next.id}"`, "ghost", "button", `Modifica "${next.title}"`)}</div></section>`);
  } else info.push(`<section class="dcard glass"><h2>Prossimo evento</h2><p class="muted">Nessun evento in programma.</p></section>`);

  // Visite (R-ADM-14)
  info.push(`<section class="dcard glass" id="d-visits"><h2>Visite al sito</h2><p class="muted">Caricamento…</p></section>`);

  // Messaggi di questa settimana
  const week = comments.filter((c) => c.createdAt && now - c.createdAt < 7 * 864e5);
  const nCountries = new Set(week.map((c) => c.country).filter(Boolean)).size;
  info.push(`<section class="dcard glass"><h2>Messaggi di questa settimana</h2>
    <p class="big-num">${week.length}</p><p class="muted">${week.length ? `da ${nCountries} ${nCountries === 1 ? "paese" : "paesi"}` : "Ancora nessuno negli ultimi 7 giorni."}</p></section>`);

  // Contenuti senza inglese
  const noEn = [["events", events, "eventi"], ["posts", posts, "news"], ["releases", releases, "uscite"]].map(([col, list, word]) => [col, list.filter((d) => missingEn(col, d)).length, word]);
  info.push(`<section class="dcard glass"><h2>Contenuti senza inglese</h2>
    ${noEn.some(([, n]) => n) ? `<ul class="list dlist">${noEn.filter(([, n]) => n).map(([col, n, word]) => `<li><span><strong>${n}</strong> ${word}</span><span class="row-actions">${ib("arrow", `Vedi ${word} senza inglese`, `data-d-noen="${col}"`)}</span></li>`).join("")}</ul>` : `<p class="muted">Tutto tradotto ✓</p>`}</section>`);

  panel.innerHTML = `<h2 class="d-title">Da fare</h2>
    <div class="dgrid">${todo.join("") || `<section class="dcard ok glass"><h2>Tutto in ordine ✓</h2><p class="muted">Niente da fare per ora.</p></section>`}</div>
    <h2 class="d-title">Panoramica</h2><div class="dgrid">${info.join("")}</div>`;

  panel.querySelector("[data-d-new]")?.addEventListener("click", async () => { await go("events"); openEditor("events", null); });
  panel.querySelector("[data-d-import]")?.addEventListener("click", openImportDialog);
  panel.querySelectorAll("[data-d-go]").forEach((b) => (b.onclick = () => go(b.dataset.dGo, { state: "pending" })));
  panel.querySelectorAll("[data-d-noen]").forEach((b) => (b.onclick = () => go(b.dataset.dNoen, { noEn: true })));
  panel.querySelector("[data-d-edit]")?.addEventListener("click", async (e) => { const id = e.currentTarget.dataset.dEdit; await go("events"); openEditor("events", docsCache.find((d) => d.id === id)); });
  const byId = Object.fromEntries(comments.map((c) => [c.id, c]));
  panel.querySelectorAll("[data-d-ok], [data-d-hide]").forEach((b) => (b.onclick = async () => {
    const c = byId[b.dataset.dOk || b.dataset.dHide], ok = !!b.dataset.dOk, who = c.name ? `di ${c.name}` : "anonimo";
    if (!(await ask(ok ? `Approvare il messaggio ${who}? Comparirà subito sul sito.` : `Nascondere il messaggio ${who}? Sparisce dalla lista ma non viene cancellato.`, ok ? "Approva" : "Nascondi", ok ? "check" : "hide"))) return;
    b.disabled = true;
    await setCommentState(c, ok ? "approved" : "hidden");
    await refreshBadge();
    renderPanel();
  }));
  const b = document.getElementById("badge-top");
  if (b) { b.hidden = !pendingCount; b.textContent = pendingCount; }
  renderVisits(panel.querySelector("#d-visits"));
}

// GoatCounter (D52): i conteggi pubblici si leggono senza chiavi se nel sito GoatCounter è attiva
// "Allow adding visitor counts on your website". Le visite di 7 e 30 giorni si mostrano solo se GoatCounter le dà.
async function renderVisits(box) {
  const { provider, id } = CONFIG.analytics || {};
  const h = `<h2>Visite al sito</h2>`;
  if (provider !== "goatcounter" || !id) {
    box.innerHTML = `${h}<p class="muted">GoatCounter non è ancora attivo. È gratuito: crea un account su goatcounter.com, scrivi il codice del sito in <code>site.config.mjs</code> (<code>analytics: { provider: "goatcounter", id: "…" }</code>) e nelle impostazioni di GoatCounter attiva "Allow adding visitor counts on your website". I passi sono nel README.</p>`;
    return;
  }
  const base = `https://${id}.goatcounter.com`;
  const num = (j) => Number(String(j?.count ?? "").replace(/\D/g, "")) || 0;
  const get = async (start) => num(await (await fetch(`${base}/counter/TOTAL.json${start ? `?start=${start}` : ""}`)).json());
  const ago = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  try {
    const total = await get();
    const [w, m] = await Promise.all([get(ago(7)).catch(() => null), get(ago(30)).catch(() => null)]);
    const useful = (v) => v !== null && v < total; // se GoatCounter ignora la data restituisce il totale: non lo mostriamo
    box.innerHTML = `${h}<p class="big-num">${total.toLocaleString("it-IT")}</p><p class="muted">visite in totale</p>
      ${useful(w) || useful(m) ? `<p>${useful(w) ? `<strong>${w.toLocaleString("it-IT")}</strong> negli ultimi 7 giorni` : ""}${useful(w) && useful(m) ? " · " : ""}${useful(m) ? `<strong>${m.toLocaleString("it-IT")}</strong> negli ultimi 30` : ""}</p>` : ""}
      <div class="row-actions">${lt("external", "Statistica completa", base, 'target="_blank" rel="noopener"', "ghost", "Apri la statistica completa su GoatCounter")}</div>`;
  } catch {
    box.innerHTML = `${h}<p class="muted">Non riesco a leggere i numeri: in GoatCounter (Settings) attiva "Allow adding visitor counts on your website".</p>
      <div class="row-actions">${lt("external", "Apri GoatCounter", base, 'target="_blank" rel="noopener"')}</div>`;
  }
}

// ---------- Imp. messaggi (spec §21.4, R-LY-11..13): documento lists/recipients ----------
// Le modifiche valgono subito sul sito (il modulo legge l'elenco all'apertura della pagina), senza "Pubblica".

async function loadRecipients() {
  const { fs, db } = fb;
  const snap = await fs.getDoc(fs.doc(db, ...RECIPIENTS_DOC));
  return snap.exists() && Array.isArray(snap.data().items) ? snap.data().items : defaultRecipients(await memberPages());
}
async function memberPages() {
  const { fs, db } = fb;
  return (await fs.getDocs(fs.collection(db, "pages"))).docs.map((d) => d.data());
}
// Al primo accesso crea l'elenco di partenza: senza, le regole non accetterebbero nessun messaggio della bacheca.
async function ensureRecipients() {
  const { fs, db } = fb;
  const ref = fs.doc(db, ...RECIPIENTS_DOC);
  if (!(await fs.getDoc(ref)).exists()) await fs.setDoc(ref, recipientsDoc(defaultRecipients(await memberPages())));
}

const COLOR_OPTS = [["", "Nessuno"], ["holo", "Olografico (gruppo)"], ...Object.keys(TINTS).filter((k) => k !== "default").map((k) => [k, k[0].toUpperCase() + k.slice(1)])];

async function renderRecipients(panel) {
  const { fs, db } = fb;
  let items = await loadRecipients();
  const draw = (msg = "") => {
    panel.innerHTML = `<h2>Destinatari dei messaggi</h2>
      <p class="muted">È la tendina "A" del modulo LYKNYOU Messages. Il primo della lista è quello già scelto. Le modifiche valgono subito, senza pubblicare.
      Se rinomini un destinatario, anche i messaggi vecchi mostrano il nome nuovo. Se lo nascondi, sparisce dalla tendina ma i suoi messaggi restano.</p>
      <form class="card" id="rcp"><ul class="list">${items.map((r, i) => `<li data-i="${i}">
        <span class="rcp-row">
          <label>Nome<input name="name" value="${esc(r.name)}" required maxlength="40"></label>
          <label>Codice<input value="${esc(r.id)}" disabled></label>
          <label>Colore del foglietto<select name="color">${COLOR_OPTS.map(([v, t]) => `<option value="${v}" ${r.color === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
          <label class="inline"><input type="checkbox" name="hidden" ${r.hidden ? "checked" : ""}> Nascosto</label>
        </span>
        <span class="row-actions">
          ${ib("up", `Sposta su ${r.name}`, `data-up="${i}" ${i ? "" : "disabled"}`)}
          ${ib("down", `Sposta giù ${r.name}`, `data-down="${i}" ${i < items.length - 1 ? "" : "disabled"}`)}
        </span></li>`).join("")}</ul>
        <div class="add-row"><label>Nuovo destinatario<input id="newName" maxlength="40" placeholder="es. Tutti i LYKNYOU"></label>
          ${bt("plus", "Aggiungi", 'id="add"', "ghost", "button", "Aggiungi il destinatario")}</div>
        <div class="actions">${bt("save", "Salva", "", "", "submit", "Salva i destinatari")}<p class="muted form-msg" role="status" aria-live="polite">${esc(msg)}</p></div></form>`;
    const form = panel.querySelector("#rcp");
    const read = () => { items = items.map((r, i) => {
      const li = form.querySelector(`li[data-i="${i}"]`);
      return { ...r, name: li.querySelector('[name="name"]').value.trim() || r.name, color: li.querySelector('[name="color"]').value, hidden: li.querySelector('[name="hidden"]').checked };
    }); };
    const move = (i, d) => { read(); [items[i], items[i + d]] = [items[i + d], items[i]]; draw(); };
    form.querySelectorAll("[data-up]").forEach((b) => (b.onclick = () => move(+b.dataset.up, -1)));
    form.querySelectorAll("[data-down]").forEach((b) => (b.onclick = () => move(+b.dataset.down, 1)));
    form.querySelector("#add").onclick = () => {
      const name = form.querySelector("#newName").value.trim();
      if (!name) return;
      read();
      // l'aggiunta resta in bozza finché non premi "Salva i destinatari", che chiede conferma
      let id = slugify(name).replace(/-/g, "") || "dest", n = 2;
      while (items.some((r) => r.id === id)) id = `${slugify(name).replace(/-/g, "")}${n++}`;
      items.push({ id, name, color: "", hidden: false });
      draw();
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      read();
      if (!items.some((r) => !r.hidden)) return draw("Lascia almeno un destinatario visibile.");
      if (!(await ask("Salvare i destinatari? La tendina del sito cambia subito.", "Salva", "save"))) return;
      await fs.setDoc(fs.doc(db, ...RECIPIENTS_DOC), recipientsDoc(items));
      recipients = items;
      draw("Salvato. La tendina del sito è già aggiornata.");
    };
  };
  draw();
}

// ---------- Impostazioni (documento unico settings/site) ----------

async function renderSettings(panel) {
  const { fs, db } = fb;
  const ref = fs.doc(db, "settings", "site");
  const snap = await fs.getDoc(ref);
  const cur = snap.exists() ? snap.data() : {};
  const fields = SECTIONS.settings.fields;
  panel.innerHTML = `<form class="card">${fields.map((f) => fieldHtml(f, cur[f[0]])).join("")}
    <div class="actions">${bt("save", "Salva", "", "", "submit", "Salva le impostazioni")}<p class="muted form-msg" role="status" aria-live="polite"></p></div></form>`;
  panel.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    if (!(await ask("Salvare le impostazioni del sito?", "Salva", "save"))) return;
    const val = readForm(e.target, fields);
    const turnedOff = SITE_SECTIONS.filter((x) => isOn(cur, x.key) && !val.sections[x.key]).map((x) => x.label.split(" (")[0]);
    if (turnedOff.length && !(await ask(`Spegnere ${turnedOff.join(", ")}? Spariscono dal sito e i loro dati non si leggono più dall'esterno. Le pagine vengono tolte alla prossima pubblicazione. Non si cancella nulla.`, "Spegni", "hide"))) return;
    await fs.setDoc(ref, val, { merge: true });
    Object.assign(cur, val);
    siteSettings = { ...siteSettings, ...val };
    await touchMeta();
    e.target.querySelector(".form-msg").textContent = "Salvato. Le modifiche alle sezioni compaiono sul sito dopo la pubblicazione.";
  };
}

// ---------- utility ----------
const toLocalInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

start();

// Import massivo degli eventi da Excel (spec §22 e §43): modello scaricabile, controllo riga per riga,
// domanda per gli eventi già presenti (sovrascrivi, aggiungi, salta), salvataggio a gruppi.
// Tutto nel browser: il file non va su nessun server (R-IMP-10). ExcelJS si scarica solo quando si apre l'import.
import { CONFIG } from "../../site.config.mjs";
import { esc, slugify, eventSlug } from "../lib/util.js";
import { countries } from "../lib/i18n.js";
import { ROME, BANGKOK, zonedToDate, evTz, isTz, tzName } from "../lib/tz.js";
import { bt } from "./admin-icons.js";
import { findMatches, patchFor, isPlaceholder } from "../lib/match-event.js";

const MAX_ROWS = 500; // R-IMP-9
const KINDS = [["Concerto", "concert"], ["Evento ufficiale", "official"], ["Evento fanpage", "fanclub"]];
const STATUSES = [["In programma", "scheduled"], ["Rinviato", "postponed"], ["Annullato", "cancelled"]];
const TZS = [["Bangkok", BANGKOK], ["Roma", ROME]];
// colonne del modello (R-IMP-5): [intestazione, campo, obbligatoria, larghezza, spiegazione]
const COLS = [
  ["Titolo", "title", true, 34, "Nome dell'evento."],
  ["Data", "day", true, 13, "gg/mm/aaaa, es. 16/12/2026. Va bene anche una cella data di Excel."],
  ["Ora", "time", false, 8, "hh:mm, es. 20:00, nel fuso della colonna \"Fuso orario\". Vuota (o \"–\", \"da definire\", \"TBA\") = orario non ancora comunicato."],
  ["Fuso orario", "tz", true, 13, "Tendina: Bangkok o Roma. È il fuso in cui è scritta l'ora."],
  ["Tipologia", "kind", true, 18, "Tendina: Concerto, Evento ufficiale, Evento fanpage."],
  ["Persone", "people", false, 22, `Nomi separati da virgola, es. "Nut, Hong". Per tutto il gruppo: LYKN. Nomi ammessi: ${(CONFIG.people || []).map(([, n]) => n).join(", ")}.`],
  ["Stato", "status", false, 14, "Tendina: In programma (se vuoto), Rinviato, Annullato."],
  ["Locale", "venue", false, 22, "Nome del posto."],
  ["Indirizzo", "address", false, 26, "Via e numero."],
  ["Città", "city", false, 14, ""],
  ["Paese", "country", false, 12, "Codice di 2 lettere (TH, IT) o nome in italiano o inglese (Thailandia, Thailand). Vuoto = Italia."],
  ["Link biglietti", "ticketUrl", false, 30, "Indirizzo completo https://… Solo rivenditori ufficiali."],
  ["Descrizione", "description", false, 40, "Testo libero (riga vuota = nuovo paragrafo)."],
  ["Locandina (URL)", "imageUrl", false, 30, "Indirizzo https://… dell'immagine."],
  ["Descrizione locandina", "imageAlt", false, 26, "Testo alternativo dell'immagine."],
  ["Titolo EN", "titleEn", false, 30, "Titolo in inglese (facoltativo)."],
  ["Descrizione EN", "descriptionEn", false, 40, "Descrizione in inglese (facoltativa)."],
];
const EXAMPLE = ["Esempio: fan meeting a Bangkok", "16/12/2026", "18:00", "Bangkok", "Evento ufficiale", "Nut, Hong", "In programma", "Hall di esempio", "", "Bangkok", "TH", "https://www.thaiticketmajor.com/", "Scrivi qui la descrizione.", "", "", "Sample: fan meeting in Bangkok", ""];

let ExcelJS;
export async function lib() {
  if (!ExcelJS) { const m = await import("exceljs/dist/exceljs.min.js"); ExcelJS = m.default || m; }
  return ExcelJS;
}

// ---------- Modello da scaricare (R-IMP-4/6) ----------
async function downloadTemplate() {
  const X = await lib();
  const wb = new X.Workbook();
  wb.creator = CONFIG.siteName;
  const ws = wb.addWorksheet("Eventi", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = COLS.map(([h, , req, w]) => ({ header: req ? `${h} *` : h, width: w }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16304F" } };
  ws.addRow(EXAMPLE);
  ws.getRow(2).font = { italic: true, color: { argb: "FF6B7C8C" } };
  const col = (key) => COLS.findIndex((c) => c[1] === key) + 1;
  const list = (key, values) => {
    for (let r = 2; r <= MAX_ROWS + 1; r++) {
      ws.getCell(r, col(key)).dataValidation = { type: "list", allowBlank: true, formulae: [`"${values.join(",")}"`], showErrorMessage: true, errorTitle: "Valore non valido", error: `Scegli dalla tendina: ${values.join(", ")}` };
    }
  };
  list("kind", KINDS.map(([l]) => l));
  list("status", STATUSES.map(([l]) => l));
  list("tz", TZS.map(([l]) => l));
  for (let r = 2; r <= MAX_ROWS + 1; r++) { ws.getCell(r, col("day")).numFmt = "dd/mm/yyyy"; ws.getCell(r, col("time")).numFmt = "@"; }

  const info = wb.addWorksheet("Istruzioni");
  info.columns = [{ header: "Colonna", width: 24 }, { header: "Obbligatoria", width: 13 }, { header: "Cosa scrivere", width: 90 }];
  info.getRow(1).font = { bold: true };
  COLS.forEach(([h, , req, , help]) => info.addRow([h, req ? "sì" : "", help]));
  info.addRow([]);
  [
    "Una riga = un evento. Cancella o sovrascrivi la riga di esempio (se resta uguale viene ignorata).",
    "Al massimo 500 righe per file. Le righe vuote vengono ignorate.",
    "Se nel pannello c'è già un evento nello stesso giorno, con le stesse persone e un titolo simile (o ancora \"da annunciare\"), prima di salvare ti viene chiesto se sovrascriverlo. Le celle vuote non cancellano le informazioni già presenti.",
    "Prima di salvare, il pannello mostra il controllo di ogni riga: niente viene salvato finché non premi \"Importa\".",
  ].forEach((t) => info.addRow(["", "", t]));
  info.getColumn(3).alignment = { wrapText: true, vertical: "top" };

  const buf = await wb.xlsx.writeBuffer();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  a.download = "modello-eventi.xlsx";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- Lettura del file ----------
export const norm = (s) => String(s ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\*/g, "").replace(/\s+/g, " ").trim();
// valore di una cella ExcelJS → testo o Date
export function cellValue(v) {
  if (v == null) return "";
  if (v instanceof Date) return v;
  if (typeof v === "object") {
    if (v.richText) return v.richText.map((r) => r.text).join("");
    if (v.text != null) return typeof v.text === "object" ? cellValue(v.text) : v.text; // link
    if (v.result != null) return cellValue(v.result); // formula
    return "";
  }
  return v;
}
export async function readXlsx(file, cols = COLS, sheet = "Eventi") {
  const X = await lib();
  const wb = new X.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const ws = wb.getWorksheet(sheet) || wb.worksheets[0];
  const rows = [];
  ws.eachRow({ includeEmpty: false }, (row) => { const vals = []; for (let i = 1; i <= Math.max(cols.length, row.cellCount); i++) vals.push(cellValue(row.getCell(i).value)); rows.push(vals); });
  return reorder(rows, cols);
}
// CSV con virgola o punto e virgola (Excel italiano usa ";"), virgolette per i testi con separatori
export function parseCsv(text, cols = COLS) {
  text = text.replace(/^﻿/, "");
  const first = text.split(/\r?\n/)[0] || "";
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : ",";
  const rows = [];
  let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); rows.push(row); row = []; cur = "";
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return reorder(rows, cols);
}
// le colonne si riconoscono dall'intestazione, quindi l'ordine nel file può cambiare
function reorder(rows, COLS) {
  const head = (rows.shift() || []).map(norm);
  const idx = COLS.map(([h]) => head.indexOf(norm(h)));
  const missing = COLS.filter((c, i) => c[2] && idx[i] < 0).map(([h]) => h);
  if (missing.length) throw new Error(`Nel file mancano le colonne: ${missing.join(", ")}. Usa il modello.`);
  return rows.map((r) => Object.fromEntries(COLS.map(([, key], i) => [key, idx[i] >= 0 ? r[idx[i]] ?? "" : ""])));
}

// ---------- Controllo delle righe (R-IMP-7/8) ----------
export function parseDay(v) {
  if (v instanceof Date) return `${v.getUTCFullYear()}-${String(v.getUTCMonth() + 1).padStart(2, "0")}-${String(v.getUTCDate()).padStart(2, "0")}`;
  if (typeof v === "number" && v > 20000) return parseDay(new Date(Math.round((v - 25569) * 86400000))); // numero di serie di Excel
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/);
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return valid(y, +m[2], +m[1]);
  }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return valid(+m[1], +m[2], +m[3]);
  return null;
}
function valid(y, mo, d) {
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null;
}
function parseTime(v) {
  if (v instanceof Date) return `${String(v.getUTCHours()).padStart(2, "0")}:${String(v.getUTCMinutes()).padStart(2, "0")}`;
  if (typeof v === "number" && v >= 0 && v < 1) { const min = Math.round(v * 1440); return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`; }
  const m = String(v).trim().match(/^(\d{1,2})[:.](\d{2})(?:[:.]\d{2})?\s*(am|pm)?$/i);
  if (!m) return null;
  let h = +m[1];
  if (m[3]) { if (h > 12) return null; h = (h % 12) + (/pm/i.test(m[3]) ? 12 : 0); }
  return h < 24 && +m[2] < 60 ? `${String(h).padStart(2, "0")}:${m[2]}` : null;
}
const pick = (pairs, v, extra = {}) => {
  const n = norm(v);
  const hit = pairs.find(([l, val]) => norm(l) === n || norm(val) === n);
  return hit ? hit[1] : extra[n];
};

function checkRows(raw, existing) {
  const people = CONFIG.people || [];
  const countryCodes = new Map();
  for (const lang of ["it", "en"]) for (const [code, name] of countries(lang)) {
    countryCodes.set(norm(code), code);
    countryCodes.set(norm(name.replace(/^\S+\s/, "")), code); // nome senza bandiera
    countryCodes.set(norm(name), code);
  }
  const seen = new Set(); // righe ripetute nel file
  const out = [];
  raw.forEach((r, i) => {
    const line = i + 2; // riga nel foglio (1 = intestazione)
    const vals = Object.values(r).map((v) => (v instanceof Date ? "x" : String(v).trim()));
    if (!vals.some(Boolean)) return; // riga vuota
    if (String(r.title).trim() === EXAMPLE[0]) return; // riga di esempio rimasta uguale
    const errors = [];
    const s = (k) => String(r[k] ?? "").trim();
    const title = s("title");
    if (!title) errors.push("Titolo mancante");
    const day = s("day") || r.day instanceof Date ? parseDay(r.day) : null;
    if (!s("day") && !(r.day instanceof Date)) errors.push("Data mancante");
    else if (!day) errors.push(`Data non valida ("${s("day")}"): usa gg/mm/aaaa`);
    // §30 R-NT-2: ora vuota o "da definire" = evento senza orario
    const noTime = !(r.time instanceof Date) && typeof r.time !== "number" && /^(|[-–—]+|da definire|tba|tbd|n\/?d|\?)$/i.test(s("time"));
    const time = noTime ? "12:00" : parseTime(r.time);
    if (!noTime && !time) errors.push(`Ora non valida ("${s("time")}"): usa hh:mm, oppure lasciala vuota se non è ancora comunicata`);
    let tz = pick(TZS, s("tz"), { rome: ROME, italia: ROME, italy: ROME, thailandia: BANGKOK, thailand: BANGKOK });
    if (!tz && isTz(s("tz")) && s("tz").includes("/")) tz = s("tz");
    if (!s("tz")) errors.push("Fuso orario mancante");
    else if (!tz) errors.push(`Fuso orario non valido ("${s("tz")}"): Bangkok o Roma`);
    const kind = pick(KINDS, s("kind"), { "concert": "concert", "official event": "official", "fanpage event": "fanclub" });
    if (!s("kind")) errors.push("Tipologia mancante");
    else if (!kind) errors.push(`Tipologia non valida ("${s("kind")}")`);
    const status = s("status") ? pick(STATUSES, s("status"), { scheduled: "scheduled", postponed: "postponed", cancelled: "cancelled" }) : "scheduled";
    if (!status) errors.push(`Stato non valido ("${s("status")}")`);
    const ppl = [];
    for (const p of s("people").split(/[,;]/).map((x) => x.trim()).filter(Boolean)) {
      const hit = people.find(([id, name]) => norm(id) === norm(p) || norm(name) === norm(p));
      if (hit) { if (!ppl.includes(hit[0])) ppl.push(hit[0]); } else errors.push(`Persona sconosciuta: "${p}"`);
    }
    let country = "";
    if (s("country")) { country = countryCodes.get(norm(s("country"))) || ""; if (!country) errors.push(`Paese non riconosciuto ("${s("country")}")`); }
    for (const k of ["ticketUrl", "imageUrl"]) if (s(k) && !/^https:\/\/\S+$/i.test(s(k))) errors.push(`Link non valido in "${COLS.find((c) => c[1] === k)[0]}": deve iniziare con https://`);

    const ev = {
      title, kind, status, people: ppl, venue: s("venue"), address: s("address"), city: s("city"), country,
      ticketUrl: s("ticketUrl"), description: s("description"), imageUrl: s("imageUrl"), imageAlt: s("imageAlt"),
      titleEn: s("titleEn"), descriptionEn: s("descriptionEn"), tz, noTime,
    };
    let state = errors.length ? "error" : "ok", options = [], twice = false;
    if (!errors.length) {
      ev.date = zonedToDate(day, time, tz);
      const key = norm(title) + "|" + day;
      twice = seen.has(key);
      seen.add(key);
      // §43: eventi del pannello a cui la riga può corrispondere, con i soli campi che cambierebbero
      options = findMatches(ev, day, existing).map((old) => ({ old, patch: patchFor(old, ev, { statusGiven: Boolean(s("status")) }) }));
      if (twice || (options[0] && !Object.keys(options[0].patch).length)) state = "dup";
      else if (options.length) state = "ask";
    }
    // un titolo vero non si sostituisce con un segnaposto (R-AGG-4): la riga parte da "Salta"
    const onlyHolder = state === "ask" && isPlaceholder(title) && !isPlaceholder(options[0].old.title);
    out.push({ line, ev, errors, state, day, time, options, twice, onlyHolder, choice: onlyHolder ? "skip" : "", target: 0 });
  });
  return out;
}

// ---------- Riquadro nel pannello (R-IMP-1/2) ----------
export function openImport(box, { fb, existing, uniqueSlug, touchMeta, done, ask = async () => true }) {
  box.innerHTML = `<div class="import">
        <ol class="import-steps">
      <li><strong>Scarica il modello</strong> e compilalo (una riga per evento; nel foglio "Istruzioni" trovi cosa scrivere).
        <br>${bt("download", "Scarica il modello", "data-template", "ghost", "button", "Scarica il modello modello-eventi.xlsx")}</li>
      <li><strong>Carica il file compilato</strong> (.xlsx o .csv): scegli il file o trascinalo qui.
        <label class="drop" data-drop><input type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" data-file>
        <span>Trascina qui il file, oppure <u>sceglilo dal computer</u></span></label></li>
      <li><strong>Controlla e importa</strong>: niente viene salvato finché non premi "Importa".</li>
    </ol>
    <div data-result aria-live="polite"></div></div>`;
  const result = box.querySelector("[data-result]");
    box.querySelector("[data-template]").onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try { await downloadTemplate(); } catch (err) { result.innerHTML = `<p class="err">Non sono riuscito a creare il modello: ${esc(err.message)}</p>`; }
    b.disabled = false;
  };
  const drop = box.querySelector("[data-drop]");
  const input = box.querySelector("[data-file]");
  input.onchange = () => input.files[0] && load(input.files[0]);
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); const f = e.dataTransfer.files[0]; if (f) load(f); });

  async function load(file) {
    result.innerHTML = `<p class="muted">Lettura di "${esc(file.name)}"…</p>`;
    let rows;
    try {
      if (/\.csv$/i.test(file.name)) rows = parseCsv(await file.text());
      else if (/\.xlsx$/i.test(file.name)) rows = await readXlsx(file);
      else throw new Error("Formato non supportato: usa .xlsx o .csv.");
      rows = checkRows(rows, existing);
      if (rows.length > MAX_ROWS) throw new Error(`Il file ha ${rows.length} righe: al massimo ${MAX_ROWS} per volta.`);
    } catch (err) {
      console.error(err);
      result.innerHTML = `<p class="err">${esc(err.message)}</p>`;
      return;
    }
    draw(rows);
  }

  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const KIND = Object.fromEntries(KINDS.map(([l, v]) => [v, l])), STATUS = Object.fromEntries(STATUSES.map(([l, v]) => [v, l]));
  const personName = (id) => (CONFIG.people || []).find(([p]) => p === id)?.[1] || id;
  const when = (e) => {
    const tz = evTz(e), d = new Intl.DateTimeFormat("it", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: tz }).format(e.date);
    return e.noTime ? `${d.split(",")[0]}, orario da definire` : `${d} (${tzName(tz)})`;
  };
  const show = (k, e) => (k === "date" ? when(e) : k === "people" ? (e.people || []).map(personName).join(", ") : k === "kind" ? KIND[e.kind] : k === "status" ? STATUS[e.status || "scheduled"] : String(e[k] ?? "").trim());
  const LABEL = { date: "Quando", ...Object.fromEntries(COLS.map(([h, k]) => [k, h])) };

  /** Confronto dei campi che cambiano (R-AGG-5). */
  function diffHtml({ old, patch }) {
    const next = { ...old, ...patch };
    const keys = ["title", "date", "kind", "people", "status", ...Object.keys(patch)].filter((k, i, a) => k in patch && a.indexOf(k) === i && k !== "tz" && k !== "noTime");
    return `<dl class="imp-diff">${keys.map((k) => `<div><dt>${esc(LABEL[k] || k)}</dt><dd><del>${esc(show(k, old)) || "vuoto"}</del><span class="sr-only"> diventa </span><ins>${esc(show(k, next)) || "vuoto"}</ins></dd></div>`).join("")}</dl>`;
  }
  function askHtml(r, i) {
    const many = r.options.length > 1;
    const radio = (v, l) => `<label class="chip"><input type="radio" name="imp-${i}" value="${v}" ${r.choice === v ? "checked" : ""}><span>${l}</span></label>`;
    return `<fieldset class="imp-ask" data-ask="${i}">
      <legend>Riga ${r.line}: ${esc(r.ev.title)}</legend>
      ${many ? `<label>Eventi già presenti quel giorno<select data-target>${r.options.map((o, n) => `<option value="${n}" ${n === r.target ? "selected" : ""}>${esc(o.old.title)}, ${esc(when(o.old))}</option>`).join("")}</select></label>`
        : `<p>C'è già: <strong>${esc(r.options[0].old.title)}</strong>, ${esc(when(r.options[0].old))}</p>`}
      <div data-diff ${r.onlyHolder ? "hidden" : ""}>${diffHtml(r.options[r.target])}</div>
      ${r.onlyHolder ? `<p class="muted">Nel file il titolo è ancora da annunciare, nel pannello c'è già quello vero.</p>` : ""}
      <div class="chips">${r.onlyHolder ? "" : radio("over", "Sovrascrivi")}${radio("new", "Aggiungi come nuovo")}${radio("skip", "Salta")}</div>
      <p class="err" data-clash hidden>Un'altra riga sovrascrive già questo evento: scegli diversamente per una delle due.</p>
    </fieldset>`;
  }

  function draw(rows) {
    const n = (st) => rows.filter((r) => r.state === st).length;
    const asks = rows.map((r, i) => [r, i]).filter(([r]) => r.state === "ask");
    const label = { ok: "✓ Nuovo", ask: "? Da confermare", dup: "⚠ Già presente", error: "✕ Errore" };
    const row = (r) => `<tr class="${r.state}"><td>${r.line}</td><td>${label[r.state]}</td><td>${esc(r.ev.title || "—")}</td>
        <td>${r.day && r.time ? `${r.day.split("-").reverse().join("/")} ${r.ev.noTime ? "orario da definire" : r.time}${r.ev.tz ? ` (${esc(tzName(r.ev.tz))})` : ""}` : "—"}</td>
        <td>${r.errors.length ? esc(r.errors.join(" · ")) : r.state === "dup" ? r.twice ? "Riga ripetuta nel file: non viene importata due volte." : "Niente di nuovo rispetto a quello che c'è già: non viene importata." : r.state === "ask" ? "Scegli qui sopra cosa fare." : esc([r.ev.city, r.ev.venue].filter(Boolean).join(", "))}</td></tr>`;
    if (!rows.length) { result.innerHTML = `<p class="err">Nel file non ci sono eventi da importare.</p>`; return; }
    result.innerHTML = `
      <p class="import-sum"><strong>${plural(n("ok"), "nuovo", "nuovi")}</strong> · <strong>${n("ask")} da confermare</strong> · ${n("dup")} già presenti · ${n("error")} con errori</p>
      ${asks.length ? `<section class="imp-asks" aria-labelledby="imp-asks-t"><h3 id="imp-asks-t">Questi eventi forse ci sono già</h3>
        <p class="muted">Sovrascrivendo cambia solo quello che vedi nel confronto. Commenti e indirizzo della pagina restano.</p>
        ${asks.length > 1 ? `<div class="actions">${bt("check", "Sovrascrivi tutti", 'data-all="over"', "ghost")}${bt("close", "Salta tutti", 'data-all="skip"', "ghost")}</div>` : ""}
        ${asks.map(([r, i]) => askHtml(r, i)).join("")}</section>` : ""}
      <div class="import-table" tabindex="0" role="region" aria-label="Controllo delle righe"><table><thead><tr><th scope="col">Riga</th><th scope="col">Esito</th><th scope="col">Titolo</th><th scope="col">Quando</th><th scope="col">Dettagli</th></tr></thead><tbody>
      ${rows.map(row).join("")}
      </tbody></table></div>
      <div class="actions">${bt("upload", "Importa", "data-go", "")}<span class="muted" data-plan role="status"></span></div>`;
    const go = result.querySelector("[data-go]");
    const box = (i) => result.querySelector(`[data-ask="${i}"]`);
    const plan = () => ({
      add: rows.filter((r) => r.state === "ok" || (r.state === "ask" && r.choice === "new")),
      over: rows.filter((r) => r.state === "ask" && r.choice === "over"),
      skip: rows.filter((r) => r.state === "ask" && r.choice === "skip"),
      todo: asks.filter(([r]) => !r.choice).length,
    });
    const summary = ({ add, over, skip }) => [plural(add.length, "nuovo", "nuovi"), plural(over.length, "sovrascritto", "sovrascritti"), plural(skip.length, "saltato", "saltati")].join(", ");
    /** Aggiorna riepilogo, doppioni e pulsante (R-AGG-6/7). */
    function sync() {
      const p = plan();
      const ids = p.over.map((r) => r.options[r.target].old.id);
      let clash = 0;
      for (const [r, i] of asks) {
        const bad = r.choice === "over" && ids.filter((id) => id === r.options[r.target].old.id).length > 1;
        if (bad) clash++;
        box(i).querySelector("[data-clash]").hidden = !bad;
      }
      go.disabled = Boolean(p.todo || clash || !(p.add.length + p.over.length));
      result.querySelector("[data-plan]").textContent = p.todo ? `Prima scegli cosa fare: ${plural(p.todo, "riga manca", "righe mancano")}.` : clash ? "Due righe sovrascrivono lo stesso evento." : `${summary(p)}. Le righe con errori non vengono importate.`;
    }
    for (const [r, i] of asks) {
      box(i).addEventListener("change", (e) => {
        if (e.target.matches("[data-target]")) { r.target = Number(e.target.value); box(i).querySelector("[data-diff]").innerHTML = diffHtml(r.options[r.target]); }
        else r.choice = e.target.value;
        sync();
      });
    }
    result.querySelectorAll("[data-all]").forEach((b) => (b.onclick = () => {
      const used = new Set();
      for (const [r, i] of asks) {
        if (b.dataset.all === "skip" || r.onlyHolder) r.choice = "skip";
        else { // ogni evento a una riga sola: se il primo è già preso si prova il successivo
          const free = r.options.findIndex((o) => !used.has(o.old.id));
          if (free >= 0) { r.target = free; used.add(r.options[free].old.id); }
          r.choice = free >= 0 ? "over" : "";
        }
        const f = box(i);
        f.querySelectorAll('[type="radio"]').forEach((x) => (x.checked = x.value === r.choice));
        const sel = f.querySelector("[data-target]");
        if (sel) sel.value = r.target;
        f.querySelector("[data-diff]").innerHTML = diffHtml(r.options[r.target]);
      }
      sync();
    }));
    go.onclick = async () => {
      const p = plan();
      if (await ask(`Importare? ${summary(p)}. Vanno sul sito alla prossima pubblicazione.`, "Importa", "upload")) save(p, `${summary(p)}, ${n("dup")} già presenti, ${n("error")} con errori.`, go);
    };
    sync();
  }

  async function save({ add, over }, message, btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    const { fs, db } = fb;
    try {
      const taken = [], ops = [];
      for (const { ev } of add) {
        const slug = uniqueSlug(eventSlug(ev), null, taken);
        taken.push(slug);
        ops.push((b) => b.set(fs.doc(fs.collection(db, "events")), { ...ev, date: fs.Timestamp.fromDate(ev.date), slug, updatedAt: fs.serverTimestamp() }));
      }
      for (const r of over) { // stesso documento e stesso indirizzo (R-AGG-9)
        const { old, patch } = r.options[r.target];
        const data = { ...patch, updatedAt: fs.serverTimestamp() };
        if (patch.date) data.date = fs.Timestamp.fromDate(patch.date);
        if (patch.title && isPlaceholder(old.title) && !isPlaceholder(patch.title)) data.createdAt = fs.serverTimestamp(); // stella delle novità (R-AGG-10)
        ops.push((b) => b.update(fs.doc(db, "events", old.id), data));
      }
      for (let i = 0; i < ops.length; i += 400) { // a gruppi (R-IMP-11)
        const batch = fs.writeBatch(db);
        ops.slice(i, i + 400).forEach((op) => op(batch));
        await batch.commit();
      }
      await touchMeta();
      done(`Import finito: ${message}`);
    } catch (err) {
      console.error(err);
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      result.insertAdjacentHTML("beforeend", `<p class="err">Importazione non riuscita: ${esc(err.message)}</p>`);
    }
  }
}

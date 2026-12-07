// Import massivo degli eventi da Excel (spec §22): modello scaricabile, controllo riga per riga, salvataggio a gruppi.
// Tutto nel browser: il file non va su nessun server (R-IMP-10). ExcelJS si scarica solo quando si apre l'import.
import { CONFIG } from "../../site.config.mjs";
import { esc, slugify, eventSlug } from "../lib/util.js";
import { countries } from "../lib/i18n.js";
import { ROME, BANGKOK, zonedToDate, dayKeyIn, evTz, isTz, tzName } from "../lib/tz.js";
import { bt } from "./admin-icons.js";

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
    "Un evento con lo stesso titolo nello stesso giorno di uno già presente non viene importato di nuovo.",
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
  const seen = new Set(existing.map((e) => norm(e.title) + "|" + dayKeyIn(e.date, evTz(e))));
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
    let state = errors.length ? "error" : "ok";
    if (!errors.length) {
      ev.date = zonedToDate(day, time, tz);
      const key = norm(title) + "|" + day;
      if (seen.has(key)) state = "dup"; else seen.add(key);
    }
    out.push({ line, ev, errors, state, day, time });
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
    const ok = rows.filter((r) => r.state === "ok");
    const n = (st) => rows.filter((r) => r.state === st).length;
    const label = { ok: "✓ Pronta", dup: "⚠ Già presente", error: "✕ Errore" };
    result.innerHTML = rows.length ? `
      <p class="import-sum"><strong>${ok.length} pronte</strong> · ${n("dup")} già presenti · ${n("error")} con errori</p>
      <div class="import-table"><table><thead><tr><th scope="col">Riga</th><th scope="col">Esito</th><th scope="col">Titolo</th><th scope="col">Quando</th><th scope="col">Dettagli</th></tr></thead><tbody>
      ${rows.map((r) => `<tr class="${r.state}"><td>${r.line}</td><td>${label[r.state]}</td><td>${esc(r.ev.title || "—")}</td>
        <td>${r.day && r.time ? `${r.day.split("-").reverse().join("/")} ${r.ev.noTime ? "orario da definire" : r.time}${r.ev.tz ? ` (${esc(tzName(r.ev.tz))})` : ""}` : "—"}</td>
        <td>${r.errors.length ? esc(r.errors.join(" · ")) : r.state === "dup" ? "Stesso titolo nello stesso giorno: non verrà importato di nuovo." : esc([r.ev.city, r.ev.venue].filter(Boolean).join(", "))}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="actions">${bt("upload", `Importa ${ok.length} ${ok.length === 1 ? "evento" : "eventi"}`, `data-go ${ok.length ? "" : "disabled"}`, "")}
      <span class="muted"><strong>${ok.length} da importare.</strong> Le righe con errori o già presenti non vengono importate: correggi il file e ricaricalo.</span></div>`
      : `<p class="err">Nel file non ci sono eventi da importare.</p>`;
    const go = result.querySelector("[data-go]");
    if (go) go.onclick = async () => { if (await ask(`Importare ${ok.length} ${ok.length === 1 ? "evento" : "eventi"}? Andranno sul sito alla prossima pubblicazione.`, "Importa", "upload")) save(ok, rows, go); };
  }

  async function save(ok, rows, btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    const { fs, db } = fb;
    try {
      const taken = [];
      for (let i = 0; i < ok.length; i += 400) { // a gruppi (R-IMP-11)
        const batch = fs.writeBatch(db);
        for (const { ev } of ok.slice(i, i + 400)) {
          const slug = uniqueSlug(eventSlug(ev), null, taken);
          taken.push(slug);
          batch.set(fs.doc(fs.collection(db, "events")), { ...ev, date: fs.Timestamp.fromDate(ev.date), slug, updatedAt: fs.serverTimestamp() });
        }
        await batch.commit();
      }
      await touchMeta();
      const n = (st) => rows.filter((r) => r.state === st).length;
      done(`${ok.length} ${ok.length === 1 ? "evento importato" : "eventi importati"}, ${n("dup")} già presenti, ${n("error")} con errori.`);
    } catch (err) {
      console.error(err);
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      result.insertAdjacentHTML("beforeend", `<p class="err">Importazione non riuscita: ${esc(err.message)}</p>`);
    }
  }
}

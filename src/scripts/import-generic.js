// Import da Excel per le liste senza un import dedicato (spec §37 R-MASS-9…12): Video, News, Biografia,
// Timeline, Premi, Cinema, Photocard. Le colonne sono i campi della sezione; restano fuori i campi a più righe
// con una schermata loro (cast, piattaforme, card, immagini, blocchi) e i campi SEO. Tutto nel browser.
import { CONFIG } from "../../site.config.mjs";
import { esc } from "../lib/util.js";
import { bt } from "./admin-icons.js";
import { lib, norm, readXlsx, parseCsv, parseDay } from "./import-events.js";

const MAX_ROWS = 500;
const SIMPLE = (t = "text") => ["text", "url", "textarea", "textarea-short", "number", "date", "datetime", "people"].includes(t) || t.startsWith("select:");
const optsOf = (type) => type.slice(7).split("|").map((o) => o.split("="));
// intestazione corta: il testo prima della parentesi ("Link (YouTube…)" → "Link")
const shortLabel = (label) => label.replace(/^🇬🇧\s*(.*?) in inglese.*$/u, "$1 EN").replace(/\s*\(.*$/s, "").replace(/\s*\/.*$/, "").trim();

// "Già presente" (R-MASS-11)
const DUP = {
  videos: (d) => norm(d.url),
  posts: (d) => d.date && norm(d.title) + "|" + d.date.toISOString().slice(0, 10),
  timeline: (d) => d.date && norm(d.title) + "|" + d.date.toISOString().slice(0, 10),
  awards: (d) => norm(d.title) + "|" + norm(d.category) + "|" + d.year,
  screen: (d) => norm(d.title) + "|" + (d.date?.getFullYear?.() || ""),
  photocards: (d) => norm(d.title) + "|" + d.year,
  pages: (d) => norm(d.title),
  memory: (d) => norm(d.imageUrl), quiz: (d) => norm(d.question), persona: (d) => norm(d.question),
};
const DUP_TEXT = {
  videos: "Stesso link di un video già presente.", posts: "Stesso titolo nello stesso giorno.", timeline: "Stesso titolo nello stesso giorno.",
  awards: "Stesso premio, categoria e anno.", screen: "Stesso titolo nello stesso anno.", photocards: "Stessa edizione nello stesso anno.", pages: "Esiste già una pagina con questo nome.",
  memory: "Stessa foto già presente.", quiz: "Stessa domanda già presente.", persona: "Stessa domanda già presente.",
};

/** Colonne del modello: [intestazione, campo, obbligatoria, larghezza, spiegazione, tipo] */
export function columnsOf(section, people) {
  const seen = new Set();
  return section.fields.filter(([k, , t]) => SIMPLE(t) && !k.startsWith("seo")).map(([k, label, type = "text", req]) => {
    let h = shortLabel(label) || k;
    if (seen.has(norm(h))) h = `${h} (${k})`;
    seen.add(norm(h));
    let help = label;
    if (type.startsWith("select:")) help += `. Tendina: ${optsOf(type).map(([, t]) => t || "(vuoto)").join(", ")}.`;
    if (type === "people") help += `. Nomi separati da virgola, es. "Nut, Hong". Per tutto il gruppo: LYKN. Nomi ammessi: ${people.map(([, n]) => n).join(", ")}.`;
    if (type === "date") help += ". gg/mm/aaaa.";
    if (type === "datetime") help += ". gg/mm/aaaa hh:mm (ora italiana); senza ora vale mezzogiorno.";
    if (type === "number") help += ". Solo numeri.";
    if (type === "url") help += ". Indirizzo completo https://…";
    const width = type.startsWith("textarea") ? 40 : type === "url" ? 36 : 18;
    return [h, k, !!req, width, help, type];
  });
}

async function downloadTemplate(section, cols, col) {
  const X = await lib();
  const wb = new X.Workbook();
  wb.creator = CONFIG.siteName;
  const ws = wb.addWorksheet(section.label, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = cols.map(([h, , req, w]) => ({ header: req ? `${h} *` : h, width: w }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16304F" } };
  cols.forEach(([, , , , , type], i) => {
    for (let r = 2; r <= MAX_ROWS + 1; r++) {
      const cell = ws.getCell(r, i + 1);
      if (type.startsWith("select:")) {
        const vals = optsOf(type).map(([, t]) => t).filter(Boolean);
        cell.dataValidation = { type: "list", allowBlank: true, formulae: [`"${vals.join(",").replace(/"/g, "")}"`], showErrorMessage: true, errorTitle: "Valore non valido", error: `Scegli dalla tendina: ${vals.join(", ")}` };
      }
      if (type === "date" || type === "datetime") cell.numFmt = "@";
      if (type.startsWith("textarea")) cell.alignment = { wrapText: true, vertical: "top" };
    }
  });
  const info = wb.addWorksheet("Istruzioni");
  info.columns = [{ header: "Colonna", width: 24 }, { header: "Obbligatoria", width: 13 }, { header: "Cosa scrivere", width: 90 }];
  info.getRow(1).font = { bold: true };
  cols.forEach(([h, , req, , help]) => info.addRow([h, req ? "sì" : "", help]));
  info.addRow([]);
  [
    "Una riga = un elemento. Le righe vuote vengono ignorate. Al massimo 500 righe per file.",
    `Non viene importato di nuovo: ${DUP_TEXT[col] || "un elemento già presente."}`,
    "Cast, piattaforme, numero di card, immagini e blocchi della biografia non stanno nell'Excel: si aggiungono dal pannello dopo l'import.",
    "Prima di salvare, il pannello mostra il controllo di ogni riga: niente viene salvato finché non premi \"Importa\".",
  ].forEach((t) => info.addRow(["", "", t]));
  info.getColumn(3).alignment = { wrapText: true, vertical: "top" };
  const buf = await wb.xlsx.writeBuffer();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  a.download = `modello-${col}.xlsx`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function parseDateTime(v) {
  if (v instanceof Date) return new Date(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate(), v.getUTCHours() || 12, v.getUTCMinutes());
  const s = String(v).trim();
  const m = s.match(/^(\S+)(?:\s+(\d{1,2})[:.](\d{2}))?$/);
  const day = m && parseDay(m[1]);
  if (!day) return null;
  const [y, mo, d] = day.split("-").map(Number);
  return new Date(y, mo - 1, d, m[2] ? +m[2] : 12, m[3] ? +m[3] : 0);
}

export function checkRows(raw, existing, cols, col, people) {
  const key = DUP[col] || (() => "");
  const seen = new Set(existing.map(key).filter(Boolean));
  const out = [];
  raw.forEach((r, i) => {
    const line = i + 2;
    if (!Object.values(r).some((v) => v instanceof Date || String(v ?? "").trim())) return;
    const errors = [], doc = {};
    for (const [h, k, req, , , type] of cols) {
      const v = r[k], s = v instanceof Date ? "x" : String(v ?? "").trim();
      if (!s) { if (req) errors.push(`${h} mancante`); else if (type === "people") doc[k] = []; else if (type !== "date" && type !== "datetime" && type !== "number") doc[k] = ""; continue; }
      if (type.startsWith("select:")) {
        const hit = optsOf(type).find(([val, t]) => norm(val) === norm(s) || norm(t) === norm(s) || norm(t.replace(/^\P{L}+/u, "")) === norm(s));
        if (hit) doc[k] = hit[0]; else errors.push(`${h} non valido ("${s}")`);
      } else if (type === "people") {
        doc[k] = [];
        for (const p of s.split(/[,;]/).map((x) => x.trim()).filter(Boolean)) {
          const hit = people.find(([id, n]) => norm(id) === norm(p) || norm(n) === norm(p));
          if (hit) { if (!doc[k].includes(hit[0])) doc[k].push(hit[0]); } else errors.push(`Persona sconosciuta: "${p}"`);
        }
      } else if (type === "number") {
        const n = Number(String(v).replace(",", "."));
        if (Number.isFinite(n)) doc[k] = n; else errors.push(`${h}: "${s}" non è un numero`);
      } else if (type === "date") {
        const d = parseDay(v);
        if (d) { const [y, mo, dd] = d.split("-").map(Number); doc[k] = new Date(y, mo - 1, dd, 12); } else errors.push(`${h} non valida ("${s}"): usa gg/mm/aaaa`);
      } else if (type === "datetime") {
        const d = parseDateTime(v);
        if (d) doc[k] = d; else errors.push(`${h} non valida ("${s}"): usa gg/mm/aaaa hh:mm`);
      } else if (type === "url") {
        if (/^https:\/\/\S+$/i.test(s)) doc[k] = s; else errors.push(`Link non valido in "${h}": deve iniziare con https://`);
      } else doc[k] = String(v).trim();
    }
    let state = errors.length ? "error" : "ok";
    if (!errors.length) {
      const kk = key(doc);
      if (kk && seen.has(kk)) state = "dup"; else if (kk) seen.add(kk);
    }
    out.push({ line, doc, errors, state });
  });
  return out;
}

export function openImport(box, { fb, existing, uniqueSlug, touchMeta, done, ask = async () => true, col, section, people, many }) {
  const cols = columnsOf(section, people);
  const COLS = cols.map(([h, k, req]) => [h, k, req]);
  const left = section.fields.filter(([k, , t]) => !SIMPLE(t) && !k.startsWith("seo")).map(([, l]) => shortLabel(l).toLowerCase());
  box.innerHTML = `<div class="import">
    <ol class="import-steps">
      <li><strong>Scarica il modello</strong> e compilalo (una riga per elemento; nel foglio "Istruzioni" trovi cosa scrivere).
        <br>${bt("download", "Scarica il modello", "data-template", "ghost", "button", `Scarica il modello modello-${col}.xlsx`)}
        ${left.length ? `<br><span class="muted">Non stanno nell'Excel e si aggiungono dopo dal pannello: ${esc(left.join(", "))}.</span>` : ""}</li>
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
    try { await downloadTemplate(section, cols, col); } catch (err) { result.innerHTML = `<p class="err">Non sono riuscito a creare il modello: ${esc(err.message)}</p>`; }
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
      if (/\.csv$/i.test(file.name)) rows = parseCsv(await file.text(), COLS);
      else if (/\.xlsx$/i.test(file.name)) rows = await readXlsx(file, COLS, section.label);
      else throw new Error("Formato non supportato: usa .xlsx o .csv.");
      if (rows.length > MAX_ROWS) throw new Error(`Il file ha ${rows.length} righe: al massimo ${MAX_ROWS} per volta.`);
      rows = checkRows(rows, existing, cols, col, people);
    } catch (err) {
      console.error(err);
      result.innerHTML = `<p class="err">${esc(err.message)}</p>`;
      return;
    }
    const ok = rows.filter((r) => r.state === "ok");
    const n = (st) => rows.filter((r) => r.state === st).length;
    const label = { ok: "✓ Pronta", dup: "⚠ Già presente", error: "✕ Errore" };
    const titleCol = cols.find(([, k]) => k === "title") || cols.find(([, k]) => k === "question") || cols[0];
    result.innerHTML = rows.length ? `
      <p class="import-sum"><strong>${ok.length} pronte</strong> · ${n("dup")} già presenti · ${n("error")} con errori</p>
      <div class="import-table"><table><thead><tr><th scope="col">Riga</th><th scope="col">Esito</th><th scope="col">${esc(titleCol[0])}</th><th scope="col">Dettagli</th></tr></thead><tbody>
      ${rows.map((r) => `<tr class="${r.state}"><td>${r.line}</td><td>${label[r.state]}</td><td>${esc(String(r.doc[titleCol[1]] ?? "—"))}</td>
        <td>${r.errors.length ? esc(r.errors.join(" · ")) : r.state === "dup" ? esc(DUP_TEXT[col] || "Già presente.") + " Non verrà importato di nuovo." : ""}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="actions">${bt("upload", `Importa ${ok.length}`, `data-go ${ok.length ? "" : "disabled"}`, "")}
      <span class="muted"><strong>${ok.length} da importare.</strong> Le righe con errori o già presenti non vengono importate.</span></div>`
      : `<p class="err">Nel file non ci sono righe da importare.</p>`;
    const go = result.querySelector("[data-go]");
    if (go) go.onclick = async () => { if (await ask(`Importare ${ok.length} ${ok.length === 1 ? (section.one || "elemento") : many}? Andranno sul sito alla prossima pubblicazione.`, "Importa", "upload")) save(ok, rows, go); };
  }

  async function save(ok, rows, btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    const { fs, db } = fb;
    try {
      const taken = [];
      for (let i = 0; i < ok.length; i += 400) {
        const batch = fs.writeBatch(db);
        for (const { doc } of ok.slice(i, i + 400)) {
          const data = { ...doc };
          for (const [k, v] of Object.entries(data)) if (v instanceof Date) data[k] = fs.Timestamp.fromDate(v);
          if (section.slug) { const slug = uniqueSlug(section.slug(doc), null, taken); taken.push(slug); data.slug = slug; }
          batch.set(fs.doc(fs.collection(db, col)), { ...data, updatedAt: fs.serverTimestamp() });
        }
        await batch.commit();
      }
      await touchMeta();
      done(`Importati: ${ok.length}, ${n("dup")} già presenti, ${n("error")} con errori.`);
    } catch (err) {
      console.error(err);
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      result.insertAdjacentHTML("beforeend", `<p class="err">Importazione non riuscita: ${esc(err.message)}</p>`);
    }
    function n(st) { return rows.filter((r) => r.state === st).length; }
  }
}

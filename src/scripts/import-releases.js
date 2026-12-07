// Import massivo della discografia da Excel (spec §36 R-SPOT-8…10): stesso giro degli eventi (§22),
// modello scaricabile, controllo riga per riga, salvataggio a gruppi. Tutto nel browser.
import { CONFIG } from "../../site.config.mjs";
import { esc, slugify } from "../lib/util.js";
import { zonedToDate, BANGKOK } from "../lib/tz.js";
import { bt } from "./admin-icons.js";
import { lib, norm, readXlsx, parseCsv, parseDay } from "./import-events.js";

const MAX_ROWS = 500;
const SHEET = "Discografia";
export const TYPES = [["Album", "album"], ["EP", "ep"], ["Singolo", "single"]];
const PEOPLE = CONFIG.people || [];
// [intestazione, campo, obbligatoria, larghezza, spiegazione]
export const COLS = [
  ["Titolo", "title", true, 30, "Titolo inglese ufficiale, quello tra parentesi su Spotify (es. You Shine I Choose)."],
  ["Titolo thai", "titleTh", false, 30, "Titolo originale in thai (es. ล็อกมง). Vuoto se il titolo è solo inglese."],
  ["Artista", "artist", true, 12, `Tendina: ${PEOPLE.map(([, n]) => n).join(", ")}. LYKN per le uscite del gruppo, il nome del membro per i singoli solisti.`],
  ["Con", "featuring", false, 26, "Artisti ospiti, es. \"Bow Maylada\" o \"Joong Archen & Pond Naravit\"."],
  ["Tipo", "type", true, 10, "Tendina: Album, EP, Singolo."],
  ["Data", "day", true, 13, "Data di uscita, gg/mm/aaaa."],
  ["Link Spotify", "spotifyUrl", false, 44, "https://open.spotify.com/album/…"],
  ["Link YouTube", "youtubeUrl", false, 40, "Video ufficiale, https://www.youtube.com/watch?v=…"],
  ["Copertina (URL)", "coverUrl", false, 44, "Indirizzo https://… dell'immagine."],
  ["Brani", "tracks", false, 50, "Solo album ed EP: un brano per riga (nella cella: Alt+Invio per andare a capo)."],
  ["Descrizione", "description", false, 40, "Testo libero."],
  ["Descrizione EN", "descriptionEn", false, 40, "Descrizione in inglese (facoltativa)."],
];
const EXAMPLE = ["Esempio: Song Title", "ชื่อเพลง", "LYKN", "", "Singolo", "16/12/2026", "", "", "", "", "", ""];

async function downloadTemplate() {
  const X = await lib();
  const wb = new X.Workbook();
  wb.creator = CONFIG.siteName;
  fillWorkbook(wb, [EXAMPLE], true);
  const buf = await wb.xlsx.writeBuffer();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  a.download = "modello-discografia.xlsx";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Foglio "Discografia" con tendine + foglio "Istruzioni". Usato anche per il file già compilato (R-SPOT-9). */
export function fillWorkbook(wb, rows, example = false) {
  const ws = wb.addWorksheet(SHEET, { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = COLS.map(([h, , req, w]) => ({ header: req ? `${h} *` : h, width: w }));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16304F" } };
  rows.forEach((r) => ws.addRow(r));
  if (example) ws.getRow(2).font = { italic: true, color: { argb: "FF6B7C8C" } };
  const col = (key) => COLS.findIndex((c) => c[1] === key) + 1;
  for (let r = 2; r <= MAX_ROWS + 1; r++) {
    const list = (key, values) => { ws.getCell(r, col(key)).dataValidation = { type: "list", allowBlank: true, formulae: [`"${values.join(",")}"`], showErrorMessage: true, errorTitle: "Valore non valido", error: `Scegli dalla tendina: ${values.join(", ")}` }; };
    list("type", TYPES.map(([l]) => l));
    list("artist", PEOPLE.map(([, n]) => n));
    ws.getCell(r, col("day")).numFmt = "@";
    ws.getCell(r, col("tracks")).alignment = { wrapText: true, vertical: "top" };
  }
  const info = wb.addWorksheet("Istruzioni");
  info.columns = [{ header: "Colonna", width: 18 }, { header: "Obbligatoria", width: 13 }, { header: "Cosa scrivere", width: 90 }];
  info.getRow(1).font = { bold: true };
  COLS.forEach(([h, , req, , help]) => info.addRow([h, req ? "sì" : "", help]));
  info.addRow([]);
  [
    "Una riga = un'uscita (album, EP o singolo). La riga di esempio, se resta uguale, viene ignorata.",
    "Un'uscita con lo stesso link Spotify, o con lo stesso titolo nello stesso giorno, di una già presente non viene importata di nuovo.",
    "Prima di salvare, il pannello mostra il controllo di ogni riga: niente viene salvato finché non premi \"Importa\".",
  ].forEach((t) => info.addRow(["", "", t]));
  info.getColumn(3).alignment = { wrapText: true, vertical: "top" };
}

const spotifyKey = (u) => (String(u || "").match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(album|track|playlist)\/(\w+)/) || []).slice(1).join(":");

export function checkRows(raw, existing) {
  const seen = new Set();
  for (const e of existing) {
    if (spotifyKey(e.spotifyUrl)) seen.add("s:" + spotifyKey(e.spotifyUrl));
    if (e.date) seen.add("t:" + norm(e.title) + "|" + e.date.toISOString().slice(0, 10));
  }
  const out = [];
  raw.forEach((r, i) => {
    const line = i + 2;
    const s = (k) => String(r[k] ?? "").trim();
    if (!Object.values(r).some((v) => v instanceof Date || String(v).trim())) return;
    if (s("title") === EXAMPLE[0]) return;
    const errors = [];
    const title = s("title");
    if (!title) errors.push("Titolo mancante");
    const day = r.day instanceof Date || s("day") ? parseDay(r.day) : null;
    if (!s("day") && !(r.day instanceof Date)) errors.push("Data mancante");
    else if (!day) errors.push(`Data non valida ("${s("day")}"): usa gg/mm/aaaa`);
    const type = TYPES.find(([l, v]) => norm(l) === norm(s("type")) || v === norm(s("type")) || (norm(s("type")) === "single" && v === "single"))?.[1];
    if (!s("type")) errors.push("Tipo mancante");
    else if (!type) errors.push(`Tipo non valido ("${s("type")}"): Album, EP o Singolo`);
    const artist = s("artist") ? PEOPLE.find(([id, n]) => norm(id) === norm(s("artist")) || norm(n) === norm(s("artist")))?.[0] : "lykn";
    if (!artist) errors.push(`Artista sconosciuto ("${s("artist")}")`);
    for (const k of ["spotifyUrl", "youtubeUrl", "coverUrl"]) if (s(k) && !/^https:\/\/\S+$/i.test(s(k))) errors.push(`Link non valido in "${COLS.find((c) => c[1] === k)[0]}": deve iniziare con https://`);
    const rel = {
      title, titleTh: s("titleTh"), artist, featuring: s("featuring"), type,
      spotifyUrl: s("spotifyUrl"), youtubeUrl: s("youtubeUrl"), coverUrl: s("coverUrl"),
      tracks: String(r.tracks ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean).join("\n"),
      description: s("description"), descriptionEn: s("descriptionEn"),
    };
    let state = errors.length ? "error" : "ok";
    if (!errors.length) {
      rel.date = zonedToDate(day, "12:00", BANGKOK); // mezzogiorno in Thailandia: stesso giorno anche in Italia
      const keys = [spotifyKey(rel.spotifyUrl) && "s:" + spotifyKey(rel.spotifyUrl), "t:" + norm(title) + "|" + rel.date.toISOString().slice(0, 10)].filter(Boolean);
      if (keys.some((k) => seen.has(k))) state = "dup"; else keys.forEach((k) => seen.add(k));
    }
    out.push({ line, rel, errors, state, day });
  });
  return out;
}

export function openImport(box, { fb, existing, uniqueSlug, touchMeta, done, ask = async () => true }) {
  box.innerHTML = `<div class="import">
    <ol class="import-steps">
      <li><strong>Scarica il modello</strong> e compilalo (una riga per uscita; nel foglio "Istruzioni" trovi cosa scrivere).
        <br>${bt("download", "Scarica il modello", "data-template", "ghost", "button", "Scarica il modello modello-discografia.xlsx")}</li>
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
      if (/\.csv$/i.test(file.name)) rows = parseCsv(await file.text(), COLS);
      else if (/\.xlsx$/i.test(file.name)) rows = await readXlsx(file, COLS, SHEET);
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
    const who = (id) => PEOPLE.find(([k]) => k === id)?.[1] || "";
    const typeL = (v) => TYPES.find(([, x]) => x === v)?.[0] || "";
    result.innerHTML = rows.length ? `
      <p class="import-sum"><strong>${ok.length} pronte</strong> · ${n("dup")} già presenti · ${n("error")} con errori</p>
      <div class="import-table"><table><thead><tr><th scope="col">Riga</th><th scope="col">Esito</th><th scope="col">Titolo</th><th scope="col">Uscita</th><th scope="col">Dettagli</th></tr></thead><tbody>
      ${rows.map((r) => `<tr class="${r.state}"><td>${r.line}</td><td>${label[r.state]}</td><td>${esc(r.rel.title || "—")}${r.rel.titleTh ? ` <span lang="th">${esc(r.rel.titleTh)}</span>` : ""}</td>
        <td>${r.day ? r.day.split("-").reverse().join("/") : "—"}</td>
        <td>${r.errors.length ? esc(r.errors.join(" · ")) : r.state === "dup" ? "Già nella discografia: non verrà importata di nuovo." : esc([typeL(r.rel.type), who(r.rel.artist), r.rel.featuring && `con ${r.rel.featuring}`].filter(Boolean).join(" · "))}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="actions">${bt("upload", `Importa ${ok.length} ${ok.length === 1 ? "uscita" : "uscite"}`, `data-go ${ok.length ? "" : "disabled"}`, "")}
      <span class="muted"><strong>${ok.length} da importare.</strong> Le righe con errori o già presenti non vengono importate.</span></div>`
      : `<p class="err">Nel file non ci sono uscite da importare.</p>`;
    const go = result.querySelector("[data-go]");
    if (go) go.onclick = async () => { if (await ask(`Importare ${ok.length} ${ok.length === 1 ? "uscita" : "uscite"}? Andranno sul sito alla prossima pubblicazione.`, "Importa", "upload")) save(ok, rows, go); };
  }

  async function save(ok, rows, btn) {
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    const { fs, db } = fb;
    try {
      const taken = [];
      for (let i = 0; i < ok.length; i += 400) {
        const batch = fs.writeBatch(db);
        for (const { rel } of ok.slice(i, i + 400)) {
          const slug = uniqueSlug(slugify(rel.title), null, taken);
          taken.push(slug);
          const doc = Object.fromEntries(Object.entries(rel).filter(([, v]) => v !== "" && v != null));
          batch.set(fs.doc(fs.collection(db, "releases")), { ...doc, date: fs.Timestamp.fromDate(rel.date), slug, updatedAt: fs.serverTimestamp() });
        }
        await batch.commit();
      }
      await touchMeta();
      const n = (st) => rows.filter((r) => r.state === st).length;
      done(`${ok.length} ${ok.length === 1 ? "uscita importata" : "uscite importate"}, ${n("dup")} già presenti, ${n("error")} con errori.`);
    } catch (err) {
      console.error(err);
      btn.disabled = false;
      btn.removeAttribute("aria-busy");
      result.insertAdjacentHTML("beforeend", `<p class="err">Importazione non riuscita: ${esc(err.message)}</p>`);
    }
  }
}

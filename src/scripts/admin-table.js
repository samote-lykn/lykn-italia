// Tabelle del pannello (spec §44): colonne di ogni sezione, ordinamento, filtri nelle intestazioni, etichette dei filtri attivi.
// Qui c'è solo la tabella: dati, selezione, modifica ed eliminazione restano in admin.js.
import { esc } from "../lib/util.js";
import { evTz, fmtIn, tzName, ROME } from "../lib/tz.js";
import { ico, bt } from "./admin-icons.js";
import { cellBtn } from "./admin-cell.js";

const has = (text, q) => String(text || "").toLowerCase().includes(q.trim().toLowerCase());
const collator = new Intl.Collator("it", { numeric: true, sensitivity: "base" });
const short = (d, tz = ROME) => new Intl.DateTimeFormat("it", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: tz }).format(d);
const muted = (t) => (t ? `<small>${esc(t)}</small>` : "");

/**
 * Colonne per sezione. Ogni colonna:
 * k chiave · label intestazione · cell(d) HTML · sub(d) testo sotto il titolo quando la colonna è nascosta · sort(d) valore da ordinare
 * by "date" | "text" | "num" (nomi dell'ordinamento) · w larghezza · main colonna principale · wide solo su computer
 * f filtro: { type: "text" | "multi" | "one" | "range", options(docs), test(d, valore), day(d) per gli intervalli }
 */
export function tableDefs({ PEOPLE, MEMBERS, personName, missingEn, relLinks, pcTotal, dateLabel }) {
  const names = (ids = []) => ids.map(personName).join(", ");
  const from = (map) => ({ options: () => Object.entries(map), name: (v) => map[v] || v || "" });
  const text = (get) => ({ type: "text", test: (d, v) => has(get(d), v) });
  const title = (o = {}) => ({ k: "title", label: "Titolo", main: true, by: "text", cell: (d) => `<strong>${esc(d.title)}</strong>`, sort: (d) => d.title, f: text((d) => `${d.title} ${d.titleEn || ""}`), ...o });
  const pick = (k, label, map, get, o = {}) => ({ k, label, by: "text", cell: (d) => esc(from(map).name(get(d))), sort: (d) => from(map).name(get(d)), f: { type: "multi", options: from(map).options, test: (d, v) => v.includes(get(d)) }, ...o });
  const people = (o = {}, get = (d) => d.people || [], list = PEOPLE) => ({ k: "people", label: "Persone", by: "text", w: "132px", cell: (d) => esc(names(get(d))), sort: (d) => names(get(d)), f: { type: "multi", options: () => list, test: (d, v) => v.some((p) => get(d).includes(p)) }, ...o });
  const year = (o = {}) => ({ k: "year", label: "Anno", by: "num", w: "110px", cell: (d) => esc(d.year || ""), sort: (d) => Number(d.year) || null, f: { type: "multi", options: (docs) => [...new Set(docs.map((d) => d.year).filter(Boolean).map(String))].sort().reverse().map((y) => [y, y]), test: (d, v) => v.includes(String(d.year)) }, ...o });
  const date = (label, o = {}) => ({ k: "date", label, by: "date", w: "156px", cell: (d) => (d.date ? esc(short(d.date)) : ""), sort: (d) => (d.date ? +d.date : null), f: { type: "range", day: (d) => (d.date ? fmtIn(d.date, "it", "key", ROME) : "") }, ...o });
  const english = (missing) => ({
    k: "en", label: "Inglese", by: "text", w: "112px", wide: true, cell: (d) => (missing(d) ? `<span class="tb-miss">Manca</span>` : `<span class="tb-ok">✓<span class="sr-only"> C'è</span></span>`),
    sub: (d) => (missing(d) ? "senza inglese" : ""), sort: (d) => (missing(d) ? "a" : "b"),
    f: { type: "one", options: () => [["no", "Manca"], ["yes", "C'è"]], test: (d, v) => missing(d) === (v === "no") },
  });
  const place = (get) => ({ k: "place", label: "Luogo", by: "text", w: "13%", wide: true, cell: (d) => esc(get(d)), sort: get, f: text((d) => `${get(d)} ${d.address || ""} ${d.country || ""}`) });
  const answers = (d) => [1, 2, 3, 4].map((i) => d["a" + i]).filter(Boolean);
  const question = title({ k: "question", label: "Domanda", cell: (d) => `<strong>${esc(d.question)}</strong>`, sort: (d) => d.question, f: text((d) => `${d.question} ${d.questionEn || ""}`) });

  return {
    events: { sort: ["date", "desc"], cols: [
      date("Data e ora", {
        cell: (d) => `${esc(short(d.date, evTz(d)))}${muted(d.noTime ? "orario da definire" : `${fmtIn(d.date, "it", "time", evTz(d))} (${tzName(evTz(d))})`)}`,
        sub: (d) => `${short(d.date, evTz(d))}, ${d.noTime ? "orario da definire" : `${fmtIn(d.date, "it", "time", evTz(d))} (${tzName(evTz(d))})`}`,
        f: { type: "range", day: (d) => fmtIn(d.date, "it", "key", evTz(d)) },
      }),
      title(), people(), place((d) => [d.venue, d.city].filter(Boolean).join(", ")),
      pick("kind", "Tipologia", { concert: "Concerto", official: "Evento ufficiale", fanclub: "Evento fanpage" }, (d) => d.kind, { w: "124px", wide: true }),
      pick("status", "Stato", { scheduled: "In programma", postponed: "Rinviato", cancelled: "Annullato" }, (d) => d.status || "scheduled", { w: "112px", wide: true, sub: (d) => ({ postponed: "Rinviato", cancelled: "Annullato" })[d.status] || "" }),
      english((d) => missingEn("events", d)),
    ] },
    releases: { sort: ["date", "desc"], cols: [
      date("Uscita"),
      title({ cell: (d) => `<strong>${esc(d.title)}</strong>${d.titleTh ? ` <span lang="th">${esc(d.titleTh)}</span>` : ""}`, f: text((d) => `${d.title} ${d.titleTh || ""}`) }),
      { k: "artist", label: "Artista", by: "text", w: "120px", cell: (d) => esc(personName(d.artist || "lykn")), sort: (d) => personName(d.artist || "lykn"), f: { type: "multi", options: () => PEOPLE, test: (d, v) => v.includes(d.artist || "lykn") } },
      pick("type", "Tipologia", { album: "Album", ep: "EP", single: "Singolo" }, (d) => d.type, { w: "130px", wide: true }),
      { k: "links", label: "Link", by: "num", w: "130px", wide: true, cell: (d) => relLinks(d) || muted("nessun link"), sub: relLinks, subHtml: true, sort: (d) => [d.spotifyUrl, d.youtubeUrl, d.otherUrl].filter(Boolean).length,
        f: { type: "one", options: () => [["spotify", "Senza Spotify"], ["youtube", "Senza YouTube"], ["both", "Senza Spotify né YouTube"], ["any", "Senza almeno uno dei due"]],
          test: (d, v) => ({ spotify: !d.spotifyUrl, youtube: !d.youtubeUrl, both: !d.spotifyUrl && !d.youtubeUrl, any: !d.spotifyUrl || !d.youtubeUrl })[v] } },
      english((d) => missingEn("releases", d)),
    ] },
    posts: { sort: ["date", "desc"], cols: [date("Data"), title(), english((d) => missingEn("posts", d))] },
    pages: { sort: ["order", "asc"], cols: [
      { k: "order", label: "Ordine", by: "num", w: "110px", cell: (d) => esc(d.order ?? ""), sub: (d) => (d.order == null ? "" : `n. ${d.order}`), sort: (d) => d.order ?? null },
      title({ label: "Nome", cell: (d) => `<strong>${esc(d.title)}</strong>${muted(d.role)}` }),
      pick("type", "Tipo", { band: "Pagina band", member: "Membro" }, (d) => d.type, { w: "160px" }),
    ] },
    timeline: { sort: ["date", "asc"], cols: [
      date("Data", { cell: (d) => esc(dateLabel(d)), w: "180px" }),
      title({ cell: (d) => `<strong>${esc(d.title)}</strong>${d.url ? muted("con link") : ""}`, f: text((d) => `${d.title} ${d.description || ""}`) }), people({ w: "22%" }),
    ] },
    awards: { sort: ["year", "desc"], cols: [
      year(), title({ label: "Premio" }),
      { k: "category", label: "Categoria", by: "text", w: "22%", wide: true, cell: (d) => esc(d.category || ""), sort: (d) => d.category, f: text((d) => d.category) },
      pick("result", "Esito", { won: "Vinto", nominated: "Nomination" }, (d) => (d.result === "won" ? "won" : "nominated"), { w: "130px" }), people({ w: "18%", wide: true }),
    ] },
    screen: { sort: ["date", "desc"], cols: [
      date("Uscita"), title(), pick("kind", "Tipo", { series: "Serie", film: "Film" }, (d) => d.kind || "series", { w: "110px", wide: true }),
      people({ label: "Membri", w: "22%" }, (d) => (d.cast || []).map((c) => c.person), MEMBERS), english((d) => missingEn("screen", d)),
    ] },
    photocards: { sort: ["year", "desc"], cols: [
      year(), title({ cell: (d) => `<strong>${esc(d.title)}</strong>${muted(`${pcTotal(d)} card`)}` }),
      { ...place((d) => [d.city, d.country].filter(Boolean).join(", ")), w: "24%", wide: false },
      pick("scope", "Tipo", { lykn: "Solo LYKN", gmmtv: "GMMTV" }, (d) => d.scope || "lykn", { w: "140px", wide: true }),
    ] },
    memory: { sort: ["person", "asc"], cols: [
      { k: "photo", label: "Foto", main: true, by: "text", cell: (d) => `<span class="tb-photo">${d.imageUrl ? `<img class="adm-thumb" src="${esc(d.imageUrl)}" alt="" loading="lazy">` : ""}<span>${esc(d.imageAlt || "senza descrizione")}</span></span>`, sort: (d) => d.imageAlt, f: text((d) => d.imageAlt) },
      { k: "person", label: "Membro", by: "text", w: "180px", cell: (d) => `<strong>${esc(personName(d.person))}</strong>`, sub: (d) => personName(d.person), sort: (d) => personName(d.person), f: { type: "multi", options: () => MEMBERS, test: (d, v) => v.includes(d.person) } },
    ] },
    quiz: { sort: ["question", "asc"], cols: [question,
      { k: "answers", label: "Risposte", by: "text", w: "34%", cell: (d) => `${esc(d["a" + (d.correct || 1)] || "")}${muted(`giusta su ${answers(d).length}`)}`, sub: (d) => `→ ${d["a" + (d.correct || 1)] || ""}`, sort: (d) => d["a" + (d.correct || 1)], f: text((d) => answers(d).join(" ")) },
      english((d) => !d.questionEn)] },
    persona: { sort: null, natural: "Ordine del gioco", cols: [
      { ...question, cell: (d) => `<strong>${esc(d.question)}</strong>${d.order == null ? "" : muted(`n. ${d.order}`)}` },
      { k: "answers", label: "Risposte", by: "num", w: "34%", cell: (d) => `${answers(d).length} risposte`, sort: (d) => answers(d).length, f: text((d) => answers(d).join(" ")) },
      english((d) => !d.questionEn)] },
  };
}

// ---------- stato ----------
const isSet = (v) => (Array.isArray(v) ? v.length > 0 : v && typeof v === "object" ? Boolean(v.from || v.to) : Boolean(v));
export const activeKeys = (def, st) => def.cols.filter((c) => c.f && isSet(st[c.k])).map((c) => c.k);
const passes = (c, d, v) => (c.f.type === "range" ? ((day) => Boolean(day) && (!v.from || day >= v.from) && (!v.to || day <= v.to))(c.f.day(d)) : c.f.test(d, v));
export const tableFilter = (def, st, docs) => {
  const on = def.cols.filter((c) => c.f && isSet(st[c.k]));
  return docs.filter((d) => on.every((c) => passes(c, d, st[c.k])));
};

const sortKey = (col) => `adminSort:${col}`;
/** Ordine salvato della sezione (R-TAB-4), o quello di partenza. */
export function readSort(col, def) {
  try {
    const [k, dir] = JSON.parse(localStorage.getItem(sortKey(col)) || "[]");
    if (def.cols.some((c) => c.k === k) && ["asc", "desc"].includes(dir)) return [k, dir];
  } catch {}
  return def.sort;
}
const saveSort = (col, s) => { try { s ? localStorage.setItem(sortKey(col), JSON.stringify(s)) : localStorage.removeItem(sortKey(col)); } catch {} };
function sorted(def, sort, list) {
  if (!sort) return list;
  const c = def.cols.find((x) => x.k === sort[0]), dir = sort[1] === "desc" ? -1 : 1;
  const none = (v) => v === null || v === undefined || v === "";
  return list.map((d) => [c.sort(d), d]).sort(([a], [b]) => {
    if (none(a) || none(b)) return none(a) - none(b); // senza valore: sempre in fondo
    return dir * (typeof a === "number" ? a - b : collator.compare(a, b));
  }).map(([, d]) => d);
}

// ---------- filtri ----------
const itDay = (key) => key.split("-").reverse().join("/");
function valueText(c, v, docs) {
  if (c.f.type === "text") return `"${v}"`;
  if (c.f.type === "range") return [v.from && `dal ${itDay(v.from)}`, v.to && `al ${itDay(v.to)}`].filter(Boolean).join(" ");
  const map = Object.fromEntries(c.f.options(docs));
  return [v].flat().map((x) => map[x] || x).join(", ");
}
function fieldHtml(c, st, docs, where) {
  const id = `tf-${where}-${c.k}`, v = st[c.k], a = `data-tf="${c.k}"`;
  if (c.f.type === "text") return `<label for="${id}">${c.label}<input id="${id}" type="search" ${a} value="${esc(v || "")}" autocomplete="off" placeholder="Cerca…"></label>`;
  if (c.f.type === "range") return `<fieldset><legend>${c.label}</legend><div class="tb-range"><label for="${id}">Dal<input id="${id}" type="date" ${a} data-part="from" value="${esc(v?.from || "")}"></label><label for="${id}-b">Al<input id="${id}-b" type="date" ${a} data-part="to" value="${esc(v?.to || "")}"></label></div></fieldset>`;
  const one = c.f.type === "one", on = [v || []].flat();
  const opt = (val, l, checked) => `<label class="tb-opt"><input type="${one ? "radio" : "checkbox"}" ${one ? `name="${id}"` : ""} ${a} value="${esc(val)}" ${checked ? "checked" : ""}> ${esc(l)}</label>`;
  return `<fieldset><legend>${c.label}</legend><div class="tb-opts">${one ? opt("", "Tutti", !on.length) : ""}${c.f.options(docs).map(([val, l]) => opt(val, l, on.includes(val))).join("")}</div></fieldset>`;
}
/** Legge un campo appena toccato e lo scrive nello stato. */
function readField(def, st, el, root) {
  const c = def.cols.find((x) => x.k === el.dataset.tf);
  if (!c) return false;
  if (c.f.type === "text" || c.f.type === "one") st[c.k] = el.value;
  else if (c.f.type === "range") st[c.k] = { ...st[c.k], [el.dataset.part]: el.value };
  else st[c.k] = [...root.querySelectorAll(`[data-tf="${c.k}"]:checked`)].map((x) => x.value);
  return true;
}

const sortName = (c, dir) => `${c.label}: ${{ date: ["dal più vecchio", "dal più recente"], num: ["crescente", "decrescente"], text: ["A–Z", "Z–A"] }[c.by][dir === "asc" ? 0 : 1]}`;
const sortOptions = (def, sort, brief) => `${def.natural ? `<option value="">${def.natural}</option>` : ""}${def.cols.map((c) => ["asc", "desc"].map((dir) => `<option value="${c.k}|${dir}" ${sort?.[0] === c.k && sort[1] === dir ? "selected" : ""}>${brief ? `${c.label} ${dir === "asc" ? "↑" : "↓"}` : sortName(c, dir)}</option>`).join("")).join("")}`;

/**
 * Tabella viva dentro box. Le intestazioni si disegnano una volta sola: filtrando cambiano solo le righe,
 * così il riquadro del filtro resta aperto e niente si sposta.
 */
export function mountTable(box, { col, def, st, docs, info, selBox, actions, nameOf, emptyMsg, openDialog, onList, onRows, onCell }) {
  let sort = readSort(col, def), list = [], calendar = null;
  const byKey = (k) => def.cols.find((c) => c.k === k);
  const mainKey = def.cols.find((c) => c.main).k;

  const head = () => `<tr role="row"><th role="columnheader" scope="col" class="tb-sel"><label class="sel-box"><input type="checkbox" data-sel-all aria-label="Seleziona tutti"></label></th>
    ${def.cols.map((c, i) => `<th role="columnheader" scope="col" data-col="${c.k}" class="${c.wide ? "wide" : ""}" ${c.w ? `style="width:${c.w}"` : ""}><div class="tb-h">
      <button type="button" class="tb-sort" data-sort="${c.k}"><span>${c.label}</span>${ico("up", "ico tb-arrow")}</button>
      ${c.f ? `<button type="button" class="tb-filter" data-fopen="${c.k}" aria-expanded="false" aria-controls="tb-pop-${c.k}" aria-label="Filtra per ${c.label}" title="Filtra per ${c.label}">${ico("filter")}</button>` : ""}</div>
      ${c.f ? `<div class="tb-pop ${i > def.cols.length / 2 ? "right" : ""}" id="tb-pop-${c.k}" role="group" aria-label="Filtro ${c.label}" hidden></div>` : ""}</th>`).join("")}
    <th role="columnheader" scope="col" class="tb-act"><span class="sr-only">Azioni</span></th></tr>`;

  const sub = (c, d) => { const t = c.sub ? c.sub(d) : c.cell(d); return t ? `<span class="${c.wide ? "s-wide" : ""}">${c.sub && !c.subHtml ? esc(t) : t}</span>` : ""; };
  const row = (d) => `<tr role="row"><td role="cell" class="tb-sel">${selBox(d)}</td>${def.cols.map((c) => `<td role="cell" class="${c.wide ? "wide" : ""} ${c.main ? "tb-main" : "tb-extra"}">${c.cell(d)}${c.main ? `<div class="tb-sub">${def.cols.filter((x) => !x.main).map((x) => sub(x, d)).join("")}</div>` : ""}${c.edit ? cellBtn(c, d, nameOf(d)) : ""}</td>`).join("")}<td role="cell" class="tb-act"><span class="row-actions">${actions(d, nameOf(d))}</span></td></tr>`;

  function drawInfo() {
    const on = activeKeys(def, st);
    info.innerHTML = `<p class="fcount" id="fcount" role="status" aria-live="polite" tabindex="-1">${list.length} di ${docs.length}</p>
      ${on.map((k) => `<button type="button" class="tb-chip" data-unf="${k}" aria-label="Togli il filtro ${esc(byKey(k).label)}">${esc(byKey(k).label)}: ${esc(valueText(byKey(k), st[k], docs))}${ico("close")}</button>`).join("")}
      ${on.length ? bt("reset", "Azzera filtri", "data-reset") : ""}`;
    document.querySelectorAll("[data-tfilters]").forEach((b) => b.classList.toggle("on", on.length > 0));
    box.querySelectorAll("[data-fopen]").forEach((b) => { const a = on.includes(b.dataset.fopen), l = `Filtra per ${byKey(b.dataset.fopen).label}${a ? " (filtro attivo)" : ""}`; b.classList.toggle("on", a); b.setAttribute("aria-label", l); b.title = l; });
  }
  function drawSort() {
    box.querySelectorAll("th[data-col]").forEach((th) => { const a = sort?.[0] === th.dataset.col; a ? th.setAttribute("aria-sort", sort[1] === "asc" ? "ascending" : "descending") : th.removeAttribute("aria-sort"); });
    const s = box.querySelector("[data-sortsel]");
    if (s) s.value = sort ? sort.join("|") : "";
  }
  function rows() {
    const body = box.querySelector("tbody");
    body.innerHTML = list.length ? list.map(row).join("") : `<tr role="row" class="tb-none"><td role="cell" colspan="${def.cols.length + 2}">${emptyMsg()}</td></tr>`;
    onRows(body);
  }
  /** Rilegge filtri e ordine e ridisegna le righe. */
  function draw() {
    list = sorted(def, sort, tableFilter(def, st, docs));
    onList(calendar ? [] : list);
    if (calendar) calendar(list); else { rows(); drawSort(); }
    drawInfo();
  }
  function setSort(s) {
    sort = s || def.sort;
    saveSort(col, s);
    list = sorted(def, sort, tableFilter(def, st, docs));
    if (!calendar) { rows(); drawSort(); }
  }

  // ---- riquadro del filtro sotto l'intestazione ----
  let open = null;
  const close = (focus) => {
    if (!open) return;
    open.setAttribute("aria-expanded", "false");
    const pop = box.querySelector(`#${open.getAttribute("aria-controls")}`);
    const btn = open;
    open = null;
    if (focus) btn.focus();
    if (pop) { pop.hidden = true; pop.innerHTML = ""; pop.closest("th").classList.remove("open"); }
  };
  function toggle(btn) {
    const was = open === btn;
    close();
    if (was) return;
    const c = byKey(btn.dataset.fopen), pop = box.querySelector(`#tb-pop-${c.k}`);
    pop.innerHTML = `${fieldHtml(c, st, docs, "h")}<div class="tb-pop-foot">${bt("reset", "Togli", `data-unf-in="${c.k}"`)}${bt("check", "Fatto", "data-fdone", "")}</div>`;
    pop.hidden = false;
    pop.closest("th").classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    open = btn;
    pop.querySelector("input")?.focus({ preventScroll: true });
    const below = pop.getBoundingClientRect().bottom + 12 - innerHeight;
    if (below > 0) scrollBy({ top: below });
  }
  const outside = (e) => {
    if (!box.isConnected) return document.removeEventListener("pointerdown", outside);
    if (open && !e.target.closest("th.open")) close();
  };
  document.addEventListener("pointerdown", outside);

  function shell() {
    open = null;
    if (calendar) return;
    box.innerHTML = `<div class="tb-bar"><label class="sel-all"><input type="checkbox" data-sel-all> Tutti</label>
        <label class="tb-order"><span class="sr-only">Ordina per (↑ crescente, ↓ decrescente)</span><select data-sortsel>${sortOptions(def, sort, true)}</select></label>
        ${bt("filter", "Filtri", "data-tfilters")}</div>
      <table class="tb" role="table" aria-label="${esc(def.label)}"><thead role="rowgroup">${head()}</thead><tbody role="rowgroup"></tbody></table>`;
  }

  /** Tutti i filtri in un riquadro: telefono, iPad e vista Calendario (R-TAB-7, R-TAB-11). */
  function allFilters() {
    const body = () => `${calendar ? "" : `<label>Ordina per<select data-sortsel>${sortOptions(def, sort)}</select></label>`}${def.cols.filter((c) => c.f).map((c) => fieldHtml(c, st, docs, "d")).join("")}`;
    const dlg = openDialog(`Filtri: ${def.label}`, `<div class="tb-all">${body()}</div>`, `${bt("reset", "Azzera", "data-freset")}${bt("check", "Mostra", "data-ed-cancel", "")}`);
    const wrap = dlg.querySelector(".tb-all"), msg = dlg.querySelector(".form-msg");
    const count = () => (msg.textContent = `${list.length} di ${docs.length}`);
    wrap.addEventListener("input", (e) => {
      if (e.target.matches("[data-sortsel]")) return setSort(e.target.value ? e.target.value.split("|") : null);
      if (readField(def, st, e.target, wrap)) { draw(); count(); }
    });
    dlg.querySelector("form").addEventListener("submit", (e) => e.preventDefault());
    dlg.querySelector("[data-freset]").onclick = () => { reset(); wrap.innerHTML = body(); count(); };
    count();
  }
  const reset = () => { Object.keys(st).forEach((k) => delete st[k]); draw(); };

  box.addEventListener("click", (e) => {
    const cell = e.target.closest("[data-cell]");
    if (cell) return onCell(cell, docs.find((d) => d.id === cell.dataset.id), byKey(cell.dataset.cell));
    const s = e.target.closest("[data-sort]"), f = e.target.closest("[data-fopen]"), off = e.target.closest("[data-unf-in]");
    if (s) {
      close();
      const same = sort?.[0] === s.dataset.sort;
      setSort(!same ? [s.dataset.sort, "asc"] : sort[1] === "asc" ? [sort[0], "desc"] : def.natural ? null : [sort[0], "asc"]);
    } else if (f) toggle(f);
    else if (off) { delete st[off.dataset.unfIn]; close(true); draw(); }
    else if (e.target.closest("[data-fdone]")) close(true);
    else if (e.target.closest("[data-tfilters]")) allFilters();
  });
  box.addEventListener("input", (e) => {
    if (e.target.matches("[data-sortsel]")) return setSort(e.target.value ? e.target.value.split("|") : null);
    const pop = e.target.closest(".tb-pop");
    if (pop && readField(def, st, e.target, pop)) draw();
  });
  box.addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") { e.stopPropagation(); close(true); }
    else if (e.key === "Enter" && e.target.matches(".tb-pop input")) { e.preventDefault(); close(true); }
  });
  box.addEventListener("focusin", (e) => { if (open && !e.target.closest("th.open")) close(); });
  info.addEventListener("click", (e) => {
    const c = e.target.closest("[data-unf]");
    if (c) delete st[c.dataset.unf], draw();
    else if (e.target.closest("[data-reset]")) reset();
    else return;
    info.querySelector("[data-unf], .fcount").focus();
  });

  return {
    draw, allFilters, mainKey,
    /** Posizione della riga nella lista mostrata (-1 = nascosta dai filtri). */
    indexOf: (id) => list.findIndex((d) => d.id === id),
    /** fn(list) per la vista Calendario, null per la tabella. */
    setCalendar(fn) { calendar = fn; shell(); draw(); },
  };
}

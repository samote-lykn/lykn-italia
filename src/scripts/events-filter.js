// Filtri della pagina Live (spec §16.3): titolo, giorno, persone presenti. I filtri stanno nell'indirizzo.
import { T, pageLang, LOCALE } from "../lib/i18n.js";
const lang = pageLang();
const t = T(lang);
const form = document.querySelector("[data-filters]");
if (form) {
  form.hidden = false;
  const cards = [...document.querySelectorAll(".event[data-day]")];
  const groups = [...document.querySelectorAll("[data-group]")];
  const none = document.querySelector(".no-results");
  const count = form.querySelector(".filter-count");
  const norm = (s = "") => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

  // stato iniziale dall'indirizzo, es. ?giorno=2026-12-16&persone=nut,hong&q=fan
  const params = new URLSearchParams(location.search);
  form.elements.q.value = params.get("q") || "";
  form.elements.giorno.value = /^\d{4}-\d{2}-\d{2}$/.test(params.get("giorno") || "") ? params.get("giorno") : "";
  const sel = new Set((params.get("persone") || "").split(",").filter(Boolean));
  form.querySelectorAll('[name="persone"]').forEach((c) => (c.checked = sel.has(c.value)));

  function apply() {
    const q = norm(form.elements.q.value);
    const day = form.elements.giorno.value;
    const people = [...form.querySelectorAll('[name="persone"]:checked')].map((c) => c.value);
    let shown = 0;
    for (const card of cards) {
      const evPeople = (card.dataset.people || "").split(",").filter(Boolean);
      const okQ = !q || norm(card.dataset.title).includes(q);
      const okDay = !day || card.dataset.day === day;
      // D24: "lykn" = tutto il gruppo, quindi vale per qualunque membro selezionato
      const okPeople = !people.length || evPeople.includes("lykn") || people.some((p) => evPeople.includes(p));
      const ok = okQ && okDay && okPeople;
      card.hidden = !ok;
      if (ok) shown++;
    }
    for (const g of groups) {
      const any = g.querySelector(".event:not([hidden])");
      const placeholder = g.querySelector("[data-none]");
      g.hidden = !any && !placeholder;
      if (placeholder) placeholder.hidden = Boolean(q || day || people.length);
    }
    const active = Boolean(q || day || people.length);
    none.hidden = !active || shown > 0;
    count.textContent = active ? t(shown === 1 ? "f.found1" : "f.foundN", { n: shown }) : t("f.total", { n: cards.length });

    const p = new URLSearchParams();
    if (day) p.set("giorno", day);
    if (people.length) p.set("persone", people.join(","));
    if (q) p.set("q", form.elements.q.value.trim());
    const qs = p.toString().replace(/%2C/g, ",");
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    if (typeof drawWeek === "function") drawWeek();
    // quanti filtri sono attivi nella finestra "Altri filtri"
    const extra = (q ? 1 : 0) + (day ? 1 : 0);
    if (moreN) { moreN.hidden = !extra; moreN.textContent = extra; }
  }

  // ---------- Settimana da scorrere (R-V17-13): sette quadranti, frecce per la settimana prima o dopo ----------
  const daysBox = form.querySelector("[data-week-days]");
  const weekLabel = form.querySelector("[data-week-label]");
  const loc = LOCALE[lang];
  const fWd = new Intl.DateTimeFormat(loc, { weekday: "short" });
  const fLong = new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" });
  const fMon = new Intl.DateTimeFormat(loc, { month: "short" });
  const fRange = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" });
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fromKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const mondayOf = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  let monday = mondayOf(form.elements.giorno.value ? fromKey(form.elements.giorno.value) : new Date());
  function drawWeek() {
    const counts = {};
    for (const c of cards) counts[c.dataset.day] = (counts[c.dataset.day] || 0) + 1; // giorno nel fuso scelto (tz-view.js)
    const todayK = key(new Date()), sel = form.elements.giorno.value;
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; });
    weekLabel.textContent = `${fRange.formatRange ? fRange.formatRange(days[0], days[6]) : fRange.format(days[0])}`;
    daysBox.innerHTML = days.map((d, i) => {
      const k = key(d), n = counts[k] || 0, day = fLong.format(d);
      const label = t(n === 0 ? "f.day0" : n === 1 ? "f.day1" : "f.dayN", { day, n });
      const mon = i === 0 || d.getDate() === 1 ? `<span class="mo">${fMon.format(d).replace(".", "")}</span>` : "";
      return `<button type="button" class="wk-day${k === todayK ? " today" : ""}${n ? " has" : ""}" data-day="${k}" aria-pressed="${k === sel}" aria-label="${label}">
        <span class="wd">${fWd.format(d).replace(".", "")}</span><span class="dn">${d.getDate()}</span>${mon}<span class="dots" aria-hidden="true">${"•".repeat(Math.min(n, 3))}</span></button>`;
    }).join("");
  }
  daysBox.addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]");
    if (!b) return;
    form.elements.giorno.value = form.elements.giorno.value === b.dataset.day ? "" : b.dataset.day; // secondo clic = togli il filtro
    apply();
    daysBox.querySelector(`[data-day="${b.dataset.day}"]`)?.focus();
  });
  form.querySelectorAll("[data-wk]").forEach((b) => b.addEventListener("click", () => { monday.setDate(monday.getDate() + 7 * Number(b.dataset.wk)); drawWeek(); }));
  document.addEventListener("tzchange", () => { apply(); });

  // ---------- Altri filtri in una finestra: titolo e giorno preciso ----------
  const dlg = form.querySelector("[data-more-dialog]");
  const moreBtn = form.querySelector("[data-more]");
  const moreN = form.querySelector("[data-more-n]");
  moreBtn.addEventListener("click", () => { dlg.showModal(); form.elements.q.focus(); });
  dlg.querySelectorAll("[data-more-close]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  dlg.addEventListener("close", () => moreBtn.focus());
  form.elements.giorno.addEventListener("change", () => { if (form.elements.giorno.value) { monday = mondayOf(fromKey(form.elements.giorno.value)); drawWeek(); } });

  form.addEventListener("input", apply);
  form.addEventListener("submit", (e) => e.preventDefault());
  document.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", () => {
    form.reset();
    monday = mondayOf(new Date());
    apply();
    daysBox.querySelector(".wk-day")?.focus();
  }));
  apply();
}

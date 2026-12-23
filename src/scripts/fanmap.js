// Colora la cartina dei fan (spec §19) con i conteggi di stats/countries: { IT: 12, TH: 30, … }.
import { DEMO_MODE } from "../../site.config.mjs";
import { firebase } from "./firebase.js";
import { reduceMotion } from "./effetti.js";
import { T, pageLang, countryLabel } from "../lib/i18n.js";

const box = document.querySelector("[data-fanmap]");
if (box) init(box);

async function init(box) {
  const lang = pageLang();
  const t = T(lang);
  const svg = box.querySelector("svg");
  const tip = box.querySelector(".fanmap-tip");
  const top = box.querySelector("[data-top]");
  const total = box.querySelector("[data-total]");
  const note = box.querySelector("[data-note]");
  const msgs = (n) => (n === 1 ? t("map.msg1") : t("map.msgN", { n }));

  let counts = {};
  try {
    if (DEMO_MODE) {
      counts = { TH: 34, IT: 21, PH: 15, ID: 11, US: 8, BR: 6, JP: 5, FR: 4, DE: 3, MX: 3, ES: 2, GB: 2, AU: 1, VN: 4, MY: 3, CN: 2, KR: 2 };
      note.textContent = t("map.demo");
      note.hidden = false;
    } else {
      const { fs, db } = await firebase();
      const snap = await fs.getDoc(fs.doc(db, "stats", "countries"));
      counts = snap.exists() ? snap.data() : {};
    }
  } catch (err) {
    console.warn("Cartina dei fan non disponibile:", err);
  }
  counts = Object.fromEntries(Object.entries(counts).filter(([k, v]) => /^[A-Z]{2}$/.test(k) && v > 0));
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = entries[0]?.[1] || 1;

  // colore: dal giallo all'arancione, in scala logaritmica così anche i paesi con pochi messaggi si vedono
  const paths = [...svg.querySelectorAll("path")];
  const lit = [];
  for (const p of paths) {
    const n = counts[p.dataset.c];
    if (!n) continue;
    const k = 0.25 + 0.75 * (Math.log(n + 1) / Math.log(max + 1));
    p.style.setProperty("--k", k.toFixed(3));
    p.classList.add("on");
    lit.push(p);
  }
  if (!reduceMotion) lit.sort(() => Math.random() - 0.5).forEach((p, i) => p.style.setProperty("--delay", `${300 + i * 70}ms`));
  box.classList.add("ready");

  const nCountries = entries.length;
  const nMsgs = entries.reduce((s, [, v]) => s + v, 0);
  total.textContent = nCountries ? `${nCountries === 1 ? t("map.countries1") : t("map.countriesN", { n: nCountries })} · ${msgs(nMsgs)}` : "";
  top.innerHTML = entries.length
    ? entries.slice(0, 5).map(([c, n]) => `<li><span>${countryLabel(c, lang)}</span><b>${msgs(n)}</b></li>`).join("")
    : `<li class="muted">${t("map.empty")}</li>`;

  // nome e numero al passaggio del mouse o al tocco
  const show = (e) => {
    const p = e.target.closest?.("path.on");
    if (!p) { tip.hidden = true; return; }
    const r = box.querySelector(".fanmap-wrap").getBoundingClientRect();
    tip.textContent = `${countryLabel(p.dataset.c, lang)} · ${msgs(counts[p.dataset.c])}`;
    tip.style.left = `${e.clientX - r.left}px`;
    tip.style.top = `${e.clientY - r.top}px`;
    tip.hidden = false;
  };
  svg.addEventListener("pointermove", show);
  svg.addEventListener("pointerdown", show);
  svg.addEventListener("pointerleave", () => (tip.hidden = true));
}

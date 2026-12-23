// Home nel browser: biglietto, mascotte, settimana e photocard con l'ora vera di chi guarda (spec §42).
import { homeView } from "../lib/home.js";
import { T, pageLang } from "../lib/i18n.js";
import { currentTz } from "./tz-view.js";
import { reduceMotion, swapText } from "./effetti.js";
import { eNuovo } from "./visita.js";

const box = document.querySelector("[data-home]");
if (box) init(box);

function init(box) {
  const lang = pageLang(), t = T(lang);
  const { events, people } = JSON.parse(box.querySelector("[data-home-events]").textContent);
  const base = box.dataset.base;
  const $ = (s) => document.querySelector(s);
  const ticket = $("[data-biglietto]"), lupo = $(".lupo"), voice = $("[data-voce]"), fresh = $("[data-novita]");
  let last = "";

  function draw() {
    const v = homeView(events, { tz: currentTz(), lang, people, base, isNew: (e) => eNuovo(e.n), animate: true });
    if (v.ticket !== last) { // non ridisegnare un biglietto uguale: resterebbe strappato solo per un attimo
      last = v.ticket;
      ticket.innerHTML = v.ticket;
      ticket.classList.remove("strappato");
      ticket.classList.toggle("solo", v.solo);
    }
    lupo.dataset.umore = v.mood;
    swapText(voice, v.voice);
    $("[data-settimana]").innerHTML = v.week;
    document.querySelectorAll("[data-prossima]").forEach((p) => (p.textContent = v.next[p.dataset.prossima] || t("h.noDate")));
    fresh.hidden = !v.fresh;
    fresh.textContent = v.fresh === 1 ? t("h.fresh1") : t("h.freshN", { n: v.fresh });
  }
  draw();
  document.addEventListener("tzchange", draw);
  // scheda rimasta aperta: al ritorno, se è cambiato il giorno o un evento è finito, si aggiorna
  let day = new Date().toDateString();
  document.addEventListener("visibilitychange", () => {
    const d = new Date().toDateString();
    if (!document.hidden && d !== day) { day = d; draw(); }
  });

  // salvare la data stacca il talloncino (R-DIA-12); il pulsante resta dov'è
  ticket.addEventListener("click", (e) => {
    const a = e.target.closest("[data-salva]");
    if (!a) return;
    ticket.classList.add("strappato");
    swapText(a.querySelector("span"), t("h.saved"));
  });
  lupo.addEventListener("click", () => { lupo.classList.remove("ciao"); void lupo.offsetWidth; lupo.classList.add("ciao"); });
  if (!reduceMotion) {
    const pup = lupo.querySelectorAll(".pup");
    addEventListener("pointermove", (e) => {
      const r = lupo.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, k = Math.hypot(x, y) || 1;
      pup.forEach((p) => (p.style.transform = `translate(${(x / k) * 5}px,${(y / k) * 4}px)`));
    }, { passive: true });
  }

  // copia dell'indirizzo del calendario per le altre app
  const copy = $("[data-copia]");
  copy?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copia); swapText(copy.querySelector("span"), t("h.copied")); }
    catch { prompt(t("h.copy"), copy.dataset.copia); }
  });
}

// Home in the browser: ticket, mascot, week and photocards with the viewer's real time (spec §42).
import { homeView } from "../lib/home.js";
import { T, pageLang } from "../lib/i18n.js";
import { currentTz } from "./tz-view.js";
import { reduceMotion, swapText } from "./effects.js";
import { isNewEvent } from "./visit.js";

const box = document.querySelector("[data-home]");
if (box) init(box);

function init(box) {
  const lang = pageLang(), t = T(lang);
  const { events, people } = JSON.parse(box.querySelector("[data-home-events]").textContent);
  const base = box.dataset.base;
  const $ = (s) => document.querySelector(s);
  const ticket = $("[data-daycard]"), wolf = $(".mascot"), voice = $("[data-voice]"), fresh = $("[data-whatsnew]");
  let last = "";

  function draw() {
    const v = homeView(events, { tz: currentTz(), lang, people, base, isNew: (e) => isNewEvent(e.n), animate: true });
    if (v.ticket !== last) { // don't redraw an identical ticket: it would stay torn only for a moment
      last = v.ticket;
      ticket.innerHTML = v.ticket;
      ticket.classList.remove("torn");
      ticket.classList.toggle("solo", v.solo);
    }
    wolf.dataset.mood = v.mood;
    swapText(voice, v.voice);
    $("[data-weekstrip]").innerHTML = v.week;
    document.querySelectorAll("[data-nextdate]").forEach((p) => (p.textContent = v.next[p.dataset.nextdate] || t("h.noDate")));
    fresh.hidden = !v.fresh;
    fresh.textContent = v.fresh === 1 ? t("h.fresh1") : t("h.freshN", { n: v.fresh });
  }
  draw();
  document.addEventListener("tzchange", draw);
  // tab left open: on return, if the day changed or an event ended, it updates
  let day = new Date().toDateString();
  document.addEventListener("visibilitychange", () => {
    const d = new Date().toDateString();
    if (!document.hidden && d !== day) { day = d; draw(); }
  });

  // saving the date detaches the stub (R-DIA-12); the button stays where it is
  ticket.addEventListener("click", (e) => {
    const a = e.target.closest("[data-savedate]");
    if (!a) return;
    ticket.classList.add("torn");
    swapText(a.querySelector("span"), t("h.saved"));
  });
  wolf.addEventListener("click", () => { wolf.classList.remove("hello"); void wolf.offsetWidth; wolf.classList.add("hello"); });
  if (!reduceMotion) {
    const pup = wolf.querySelectorAll(".pupil");
    addEventListener("pointermove", (e) => {
      const r = wolf.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, k = Math.hypot(x, y) || 1;
      pup.forEach((p) => (p.style.transform = `translate(${(x / k) * 5}px,${(y / k) * 4}px)`));
    }, { passive: true });
  }

  // copy of the calendar address for other apps
  const copy = $("[data-copy]");
  copy?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copy); swapText(copy.querySelector("span"), t("h.copied")); }
    catch { prompt(t("h.copy"), copy.dataset.copy); }
  });
}

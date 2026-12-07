// Calendario della home (spec §16.2): cambio mese senza ricaricare, frecce da tastiera, mese vuoto.
import { monthHtml, monthLabel, groupByDay, monthKey, nextMonthWithEvents } from "../lib/calendar.js";
import { dayKeyIn } from "../lib/tz.js";
import { currentTz } from "./tz-view.js";
import { reduceMotion } from "./fx.js";
import { T, pageLang } from "../lib/i18n.js";

const cal = document.querySelector("[data-cal]");
if (cal) {
  const { events, colors, people } = JSON.parse(cal.querySelector("[data-cal-events]").textContent);
  // giorni nel fuso scelto da chi guarda (spec §23, R-TZ-8): un evento può cambiare giorno
  const regroup = () => { const tz = currentTz(); events.forEach((e) => (e.d = dayKeyIn(new Date(e.t), e.z || tz))); return groupByDay(events); };
  const lang = pageLang();
  const t = T(lang);
  const opts = { lang, people, colors };
  let byDay = regroup();
  const base = cal.dataset.base;
  const body = cal.querySelector(".cal-body");
  const label = cal.querySelector(".cal-month");
  const empty = cal.querySelector(".cal-empty");
  const today = dayKeyIn(new Date(), currentTz());
  const [ty, tm] = today.split("-").map(Number);
  let y = ty, m = tm - 1;

  function render(dir = 0) {
    body.innerHTML = monthHtml(y, m, byDay, today, base, opts);
    label.textContent = monthLabel(y, m, lang);
    const has = events.some((e) => e.d.startsWith(monthKey(y, m)));
    empty.hidden = has;
    if (!has) {
      const next = nextMonthWithEvents(y, m, events);
      empty.innerHTML = next
        ? `${t("cal.empty")} <button type="button" class="link-btn" data-goto="${next.y}-${next.m}">${t("cal.goto", { m: monthLabel(next.y, next.m, lang) })}</button>`
        : `${t("cal.empty")} <a href="${base}">${t("btn.allDates")}</a>`;
    }
    if (dir && !reduceMotion) {
      body.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }
  function go(dy, dm, dir) {
    const d = new Date(Date.UTC(dy, dm, 1));
    y = d.getUTCFullYear(); m = d.getUTCMonth();
    render(dir);
  }

  cal.querySelectorAll("[hidden][data-prev], [hidden][data-next], [hidden][data-today]").forEach((b) => (b.hidden = false));
  cal.querySelector("[data-prev]").addEventListener("click", () => go(y, m - 1, -1));
  cal.querySelector("[data-next]").addEventListener("click", () => go(y, m + 1, 1));
  cal.querySelector("[data-today]").addEventListener("click", () => go(ty, tm - 1, 0));
  empty.addEventListener("click", (e) => {
    const b = e.target.closest("[data-goto]");
    if (!b) return;
    const [ny, nm] = b.dataset.goto.split("-").map(Number);
    go(ny, nm, 1);
    body.querySelector("a.has")?.focus();
  });

  // frecce: sinistra/destra tra i giorni con eventi, su/giù di una settimana
  body.addEventListener("keydown", (e) => {
    const a = e.target.closest("a.has");
    if (!a || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    const links = [...body.querySelectorAll("a.has")];
    const i = links.indexOf(a);
    let target;
    if (e.key === "ArrowLeft") target = links[i - 1];
    if (e.key === "ArrowRight") target = links[i + 1];
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      const d = new Date(a.dataset.key + "T12:00:00Z");
      d.setUTCDate(d.getUTCDate() + (e.key === "ArrowUp" ? -7 : 7));
      target = body.querySelector(`a[data-key="${d.toISOString().slice(0, 10)}"]`);
    }
    if (target) { e.preventDefault(); target.focus(); }
  });

  document.addEventListener("tzchange", () => { byDay = regroup(); render(); });
  render();
}

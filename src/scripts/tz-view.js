// Times in the zone chosen by the visitor (spec §23.2). The choice ("auto" or a zone) is in localStorage "tz".
// Updates: [data-when] ("when" text), [data-tsfmt] (a part of the date), the event cards
// (box with day and month, data-day for the filters) and tells the calendar with the "tzchange" event.
import { T, pageLang } from "../lib/i18n.js";
import { fmtIn, dayKeyIn, tzName, deviceTz, allTz, gmtLabel, cityOf, isTz, ROME, BANGKOK } from "../lib/tz.js";
import { whenText } from "../lib/when.js";

const lang = pageLang();
const t = T(lang);

export function tzChoice() {
  let c = "auto";
  try { c = localStorage.getItem("tz") || "auto"; } catch {}
  return c === "auto" || !isTz(c) ? "auto" : c;
}
export const currentTz = () => (tzChoice() === "auto" ? deviceTz() : tzChoice());

function render() {
  const tz = currentTz();
  document.querySelectorAll("[data-when]").forEach((el) => {
    el.textContent = whenText(new Date(el.dataset.when), el.dataset.evtz || ROME, tz, lang, el.hasAttribute("data-full"), el.hasAttribute("data-notime"));
  });
  document.querySelectorAll("[data-tsfmt]").forEach((el) => {
    el.textContent = fmtIn(new Date(el.dataset.ts), lang, el.dataset.tsfmt, el.hasAttribute("data-notime") ? el.dataset.evtz || ROME : tz).replace(/\.$/, "");
  });
  document.querySelectorAll(".event[data-ts]").forEach((card) => {
    const d = new Date(card.dataset.ts);
    const z = card.hasAttribute("data-notime") ? card.dataset.evtz || ROME : tz; // without a time: always the venue's day
    card.dataset.day = dayKeyIn(d, z);
    const box = card.querySelector("time.date");
    if (box) {
      box.querySelector("span").textContent = dayKeyIn(d, z).slice(8, 10);
      box.querySelector("small").textContent = fmtIn(d, lang, "mon", z).replace(".", "");
    }
  });
  document.dispatchEvent(new CustomEvent("tzchange", { detail: { tz } }));
}

function fillSelect(sel) {
  const quick = [ROME, BANGKOK];
  const others = allTz().filter((z) => !quick.includes(z) && z.includes("/"))
    .map((z) => [z, `${cityOf(z)} (${gmtLabel(z)})`]).sort((a, b) => a[1].localeCompare(b[1]));
  const opt = (v, label) => `<option value="${v}">${label}</option>`;
  sel.innerHTML = opt("auto", t("tz.auto", { tz: tzName(deviceTz(), lang) }))
    + quick.map((z) => opt(z, tzName(z, lang).replace(/^./, (c) => c.toUpperCase()))).join("")
    + `<optgroup label="${t("tz.others")}">${others.map(([z, l]) => opt(z, l)).join("")}</optgroup>`;
  sel.value = tzChoice();
}

const selects = [...document.querySelectorAll("[data-tz-select]")];
selects.forEach((sel) => {
  fillSelect(sel);
  sel.closest("[data-tz-pick]").hidden = false;
  sel.addEventListener("change", () => {
    try { localStorage.setItem("tz", sel.value); } catch {}
    selects.forEach((s) => (s.value = sel.value));
    render();
  });
});
render();

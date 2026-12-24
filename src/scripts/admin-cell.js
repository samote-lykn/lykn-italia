// Modifica diretta nelle celle delle tabelle del pannello (spec §48).
// Qui c'è solo il riquadro sulla cella: campi, lettura e salvataggio arrivano da admin.js.
import { esc } from "../lib/util.js";
import { ico, bt } from "./admin-icons.js";

/** Campi che si modificano in ogni colonna (R-INL-5: gli altri restano nella finestra). */
export const INLINE = {
  events: { date: ["date"], title: ["title"], people: ["people"], place: ["venue", "city"], kind: ["kind"], status: ["status"], en: ["titleEn"] },
  releases: { date: ["date"], title: ["title", "titleTh"], artist: ["artist"], type: ["type"], links: ["spotifyUrl", "youtubeUrl", "otherUrl"] },
  posts: { date: ["date"], title: ["title"], en: ["titleEn"] },
  pages: { order: ["order"], title: ["title", "role"], type: ["type"] },
  timeline: { date: ["date", "precision"], title: ["title"], people: ["people"] },
  awards: { year: ["year"], title: ["title"], category: ["category"], result: ["result"], people: ["people"] },
  screen: { date: ["date"], title: ["title"], kind: ["kind"], en: ["titleEn"] },
  photocards: { year: ["year"], title: ["title"], place: ["city", "country"], scope: ["scope"] },
  memory: { photo: ["imageAlt"], person: ["person"] },
  quiz: { question: ["question"], en: ["questionEn"] },
  persona: { question: ["question"], en: ["questionEn"] },
};

/** Pulsante trasparente grande come la cella: così funzionano anche tastiera e screen reader. */
export const cellBtn = (c, d, name) =>
  `<button type="button" class="tb-ed" data-cell="${c.k}" data-id="${esc(d.id)}" aria-haspopup="dialog" aria-expanded="false" aria-label="Modifica ${esc(c.label)}: ${esc(name)}">${ico("edit")}</button>`;

const snapshot = (form) => JSON.stringify([...new FormData(form)]);

/**
 * Apre il riquadro sulla cella di btn. html = campi già pronti, onReady(form) per collegarli.
 * save(form) salva; se fallisce lancia l'errore, che compare nel riquadro senza perdere il testo (R-INL-6).
 */
export function openCell(box, btn, { title, html, note = "", onReady, save }) {
  const td = btn.closest("td"), ac = new AbortController(), on = { signal: ac.signal };
  const form = document.createElement("form");
  form.className = "tb-cell";
  form.noValidate = true;
  form.setAttribute("role", "dialog");
  form.setAttribute("aria-label", title);
  form.innerHTML = `${html}${note ? `<p class="muted tb-cell-note">${esc(note)}</p>` : ""}<p class="form-msg" role="status" aria-live="polite"></p>
    <div class="tb-cell-foot">${bt("close", "Annulla", "data-cx")}${bt("save", "Salva", "data-cs", "", "submit")}</div>`;
  box.append(form);
  onReady?.(form);
  const start = snapshot(form), msg = form.querySelector(".form-msg");
  const dirty = () => snapshot(form) !== start;

  const dockH = () => { const k = document.getElementById("adm-dock")?.getBoundingClientRect(); return k?.height && k.top > innerHeight / 2 ? innerHeight - k.top : 0; };
  // resta sulla cella senza uscire dalla tabella; in fondo alla pagina sale, così Salva non finisce sotto il menu
  const place = () => {
    const b = box.getBoundingClientRect(), r = td.getBoundingClientRect();
    if (!r.width) return;
    const w = Math.min(Math.max(r.width, form.elements.tz ? 370 : 320), b.width);
    form.style.display = "none";
    const last = document.documentElement.scrollHeight - scrollY - dockH() - 12;
    form.style.display = "";
    form.style.width = `${w}px`;
    form.style.left = `${Math.max(0, Math.min(r.left - b.left, b.width - w))}px`;
    const head = box.querySelector("tbody").getBoundingClientRect().top;
    form.style.top = `${Math.max(head, Math.min(r.top, last - form.offsetHeight)) - b.top}px`;
  };
  const close = (focus) => {
    if (ac.signal.aborted) return;
    ac.abort();
    form.remove();
    btn.setAttribute("aria-expanded", "false");
    if (focus && btn.isConnected) btn.focus({ preventScroll: true });
  };
  place();
  btn.setAttribute("aria-expanded", "true");
  form.querySelector("input:not(:disabled), select, textarea")?.focus({ preventScroll: true });
  const r = form.getBoundingClientRect(), top = document.querySelector("header.top").getBoundingClientRect().bottom + 56;
  const end = innerHeight - dockH();
  const move = r.top < top ? r.top - top : Math.min(Math.max(0, r.bottom + 12 - end), r.top - top);
  if (move) scrollBy({ top: move });

  const out = (e) => !form.contains(e.target) && !e.target.closest?.("dialog");
  const gone = () => !form.isConnected && (close(), true);
  document.addEventListener("pointerdown", (e) => { if (!gone() && out(e) && !dirty()) close(); }, on);
  // R-INL-3: con una modifica in sospeso un clic fuori non fa altro, così non si perde e non si salva per sbaglio
  document.addEventListener("click", (e) => {
    if (gone() || !out(e)) return;
    if (!dirty()) return close();
    e.preventDefault();
    e.stopPropagation();
    msg.textContent = "C'è una modifica in sospeso: premi Salva o Annulla.";
    form.querySelector("[data-cs]").focus();
  }, { capture: true, ...on });
  document.addEventListener("focusin", (e) => { if (!gone() && out(e) && !dirty()) close(); }, on);
  addEventListener("resize", () => { if (!gone()) place(); }, on);
  form.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); } });
  form.querySelector("[data-cx]").onclick = () => close(true);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const b = form.querySelector("[data-cs]");
    if (b.disabled) return;
    if (!dirty()) return close(true);
    if (!form.reportValidity()) return;
    b.disabled = true;
    msg.textContent = "Salvataggio…";
    try {
      await save(form, () => close());
    } catch (err) {
      console.error(err);
      msg.textContent = `Salvataggio non riuscito: ${err.message}`;
      b.disabled = false;
    }
  };
}

// Finestra "Crea il tuo ticket" (spec §49). Tutto succede nel browser: il nome non esce da qui (R-TCK-11).
import { T, pageLang } from "../lib/i18n.js";
import { ticketData } from "../lib/ticket.js";
import { imagePdf } from "../lib/pdf.js";
import { drawTicket, fullHeight, loadArt, loadFonts, FULL_W } from "./ticket-draw.js";

const dlg = document.querySelector("[data-ticket]");
if (dlg) init(dlg);

function init(dlg) {
  const lang = pageLang(), t = T(lang), form = dlg.querySelector("form"), canvas = dlg.querySelector("canvas");
  const info = JSON.parse(dlg.querySelector("[data-ticket-ev]").textContent);
  const { nome, colore, lupo } = form.elements, msg = dlg.querySelector("[data-ticket-msg]"), err = dlg.querySelector("[data-ticket-err]");
  let art = null, turn = 0, ev, fixed;
  const who = () => nome.value.replace(/\s+/g, " ").trim();

  /** Disegna; se intanto è partito un disegno più nuovo, lascia a lui. */
  async function draw(file) {
    const me = file ? turn : ++turn, name = who() || t("tk.you");
    const pick = form.querySelector("[name=colore]:checked");
    dlg.querySelector("[data-ticket-color]").textContent = pick.dataset.nome;
    [art] = await Promise.all([art || loadArt(ev.logo), loadFonts(fixed + name)]);
    if (!file && me !== turn) return;
    canvas.parentElement.style.aspectRatio = `${FULL_W} / ${fullHeight(ev)}`;
    form.style.setProperty("--ticket", colore.value); // i disegni della scelta di LYKYOU hanno il colore del ticket
    const opt = { name, color: colore.value, lupo: lupo.value };
    if (file) return drawTicket(file, ev, art, opt);
    drawTicket(canvas, ev, art, opt, Math.min(1.5, (canvas.parentElement.clientWidth * (devicePixelRatio || 1)) / FULL_W));
    canvas.setAttribute("aria-label", t("tk.alt", { title: ev.title, name }));
  }
  const show = () => draw().catch(() => { msg.textContent = t("tk.fail"); });

  // il biglietto della home si ridisegna: si ascolta il documento, e l'evento è quello del pulsante premuto
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ticket-open]");
    if (!b) return;
    const list = info.ev ? [info.ev] : JSON.parse(document.querySelector("[data-home-events]").textContent).events;
    ev = ticketData(list.find((x) => x.s === b.dataset.ticketOpen), info, lang);
    fixed = [ev.title, ev.kind, ev.day, ev.month, ev.warn, ev.credits, ev.owner, ev.site, t("tk.you"), ...ev.cols.flatMap((k) => [k.label, k.value, k.note])].join(" ");
    msg.textContent = err.textContent = "";
    nome.removeAttribute("aria-invalid");
    dlg.showModal();
    show();
  });
  dlg.querySelector("[data-ticket-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  addEventListener("resize", () => { if (dlg.open) show(); });
  form.addEventListener("input", () => {
    msg.textContent = "";
    if (who()) { err.textContent = ""; nome.removeAttribute("aria-invalid"); }
    show();
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!who()) {
      err.textContent = t("tk.need"); nome.setAttribute("aria-invalid", "true"); nome.focus();
      return;
    }
    const type = e.submitter?.value === "pdf" ? "pdf" : "png";
    msg.textContent = t("tk.wait");
    try {
      const full = document.createElement("canvas");
      await draw(full);
      const blob = await new Promise((ok, no) => full.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), type === "pdf" ? "image/jpeg" : "image/png", 0.95));
      const file = type === "pdf" ? imagePdf(new Uint8Array(await blob.arrayBuffer()), full.width, full.height, `${ev.title} – ${who()}`) : blob;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file); a.download = `ticket-${ev.slug}.${type}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      msg.textContent = t("tk.done", { type: type.toUpperCase() });
    } catch { msg.textContent = t("tk.fail"); }
  });
}

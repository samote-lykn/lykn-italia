// "Create your ticket" dialog (spec §49). Everything happens in the browser: the name never leaves it (R-TCK-11).
import { T, pageLang } from "../lib/i18n.js";
import { ticketData } from "../lib/ticket.js";
import { imagePdf } from "../lib/pdf.js";
import { drawTicket, fullHeight, loadArt, loadFonts, FULL_W } from "./ticket-draw.js";

const dlg = document.querySelector("[data-ticket]");
if (dlg) init(dlg);

function init(dlg) {
  const lang = pageLang(), t = T(lang), form = dlg.querySelector("form"), canvas = dlg.querySelector("canvas");
  const info = JSON.parse(dlg.querySelector("[data-ticket-ev]").textContent);
  const { name, color, wolf } = form.elements, msg = dlg.querySelector("[data-ticket-msg]"), err = dlg.querySelector("[data-ticket-err]");
  let art = null, turn = 0, ev, fixed;
  const who = () => name.value.replace(/\s+/g, " ").trim();

  /** Draws; if a newer drawing has started in the meantime, leaves it to that one. */
  async function draw(file) {
    const me = file ? turn : ++turn, name = who() || t("tk.you");
    const pick = form.querySelector("[name=color]:checked");
    dlg.querySelector("[data-ticket-color]").textContent = pick.dataset.colorname;
    [art] = await Promise.all([art || loadArt(ev.logo), loadFonts(fixed + name)]);
    if (!file && me !== turn) return;
    canvas.parentElement.style.aspectRatio = `${FULL_W} / ${fullHeight(ev)}`;
    form.style.setProperty("--ticket", color.value); // the drawings of the LYKYOU choice have the ticket's colour
    const opt = { name, color: color.value, wolf: wolf.value };
    if (file) return drawTicket(file, ev, art, opt);
    drawTicket(canvas, ev, art, opt, Math.min(1.5, (canvas.parentElement.clientWidth * (devicePixelRatio || 1)) / FULL_W));
    canvas.setAttribute("aria-label", t("tk.alt", { title: ev.title, name }));
  }
  const show = () => draw().catch(() => { msg.textContent = t("tk.fail"); });

  // the home ticket gets redrawn: we listen to the document, and the event is that of the button pressed
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ticket-open]");
    if (!b) return;
    const list = info.ev ? [info.ev] : JSON.parse(document.querySelector("[data-home-events]").textContent).events;
    ev = ticketData(list.find((x) => x.s === b.dataset.ticketOpen), info, lang);
    fixed = [ev.title, ev.kind, ev.day, ev.month, ev.warn, ev.credits, ev.owner, ev.site, t("tk.you"), ...ev.cols.flatMap((k) => [k.label, k.value, k.note])].join(" ");
    msg.textContent = err.textContent = "";
    name.removeAttribute("aria-invalid");
    dlg.showModal();
    show();
  });
  dlg.querySelector("[data-ticket-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  addEventListener("resize", () => { if (dlg.open) show(); });
  form.addEventListener("input", () => {
    msg.textContent = "";
    if (who()) { err.textContent = ""; name.removeAttribute("aria-invalid"); }
    show();
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!who()) {
      err.textContent = t("tk.need"); name.setAttribute("aria-invalid", "true"); name.focus();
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

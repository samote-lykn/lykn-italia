// Piccoli effetti condivisi. Con "riduci animazioni" i testi cambiano senza movimento.
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Cambio di testo in tre tempi, da transitions.dev (MIT): esce verso l'alto, cambia, entra dal basso. */
export function swapText(el, text) {
  if (!el || el.textContent === text) return;
  // un pulsante tiene la sua larghezza anche con un testo più corto: quelli accanto non si spostano
  const btn = el.closest(".btn");
  if (btn) btn.style.minWidth = `${btn.getBoundingClientRect().width}px`;
  if (reduceMotion) { el.textContent = text; return; }
  el.classList.add("is-exit");
  setTimeout(() => {
    el.textContent = text;
    el.classList.replace("is-exit", "is-enter-start");
    void el.offsetHeight;
    el.classList.remove("is-enter-start");
  }, 150);
}

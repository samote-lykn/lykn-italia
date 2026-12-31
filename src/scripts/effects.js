// Small shared effects. With reduced motion the texts change without movement.
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Text change in three beats, from transitions.dev (MIT): leaves upwards, changes, enters from below. */
export function swapText(el, text) {
  if (!el || el.textContent === text) return;
  // a button keeps its width even with a shorter text: its neighbours don't move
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

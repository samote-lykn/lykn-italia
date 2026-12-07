// Pulsante fisso ↑ per tornare in cima alla pagina (R-V17-10).
// Compare solo dopo che si è scesi un po' nella pagina.
const box = document.querySelector(".scroll-help");
if (box) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const btn = box.querySelector('[data-scroll="top"]');
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus?.({ preventScroll: true });
  });
  const update = () => box.classList.toggle("off", window.scrollY < 300);
  addEventListener("scroll", update, { passive: true });
  update();
}

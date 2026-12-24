// Decide quando far arrivare LYKYOU in 3D (spec §50.4). Finché non serve, qui non si scarica né three.js né il modello.
const box = document.querySelector("[data-lykyou]");
if (box) {
  const avvia = box.querySelector("[data-avvia]"), tasti = box.querySelector(".tred-tasti");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rete = navigator.connection;
  const aRichiesta = calmo || rete?.saveData || /2g/.test(rete?.effectiveType || "");
  let lupo, partito, coda; // coda: il pulsante premuto mentre il 3D sta ancora arrivando
  const stato = (s) => { box.dataset.stato = s; };

  const parti = () => (partito ??= (async () => {
    try {
      const { crea } = await import("./lykyou/scena.js");
      lupo = await crea(box, { calmo, perso: () => { lupo = null; stato("fermo"); } });
      const fuoco = document.activeElement === avvia;
      stato("vivo");
      if (fuoco) tasti.querySelector("[data-fa]").focus();
      if (coda) lupo[coda]();
    } catch { stato("fermo"); } // R-3D-13: resta l'immagine, senza messaggi
  })());

  tasti.addEventListener("click", (e) => {
    const fa = e.target.closest("[data-fa]")?.dataset.fa;
    if (!fa) return;
    if (lupo) lupo[fa](); else { coda = fa; parti(); }
  });
  tasti.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && lupo) { e.preventDefault(); lupo.gira(d); }
  });
  avvia.addEventListener("click", () => { avvia.textContent = box.dataset.attesa; avvia.setAttribute("aria-busy", "true"); parti(); });

  if (aRichiesta) stato("tocco");
  else {
    stato("attesa");
    new IntersectionObserver((v, o) => { if (v.some((x) => x.isIntersecting)) { o.disconnect(); parti(); } }, { rootMargin: "120px 0px" }).observe(box);
  }
}

// Apre il mondo di LYKYOU (spec §51). three.js e il modello si scaricano solo qui, non nelle altre pagine.
const box = document.querySelector("[data-mondo]");
if (box) {
  const avvia = box.querySelector("[data-avvia]"), voce = box.querySelector("[data-voce]"), cielo = box.querySelector("[data-cielo]"), suoni = box.querySelector("[data-suoni]"), tempesta = box.querySelector("[data-tempesta]"), aCasa = box.querySelector('[data-fa="casa"] b'), menu = box.querySelector("[data-menu]"), giochi = box.querySelector(".mondo-fare");
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, rete = navigator.connection, frasi = JSON.parse(box.dataset.frasi);
  const stato = (s) => { box.dataset.stato = s; };
  // altezza vera della barra in alto, che cambia tra telefono e computer
  const alto = document.querySelector(".top");
  const misura = () => box.style.setProperty("--alto", `${alto.offsetHeight}px`);
  if (alto) { misura(); new ResizeObserver(misura).observe(alto); }

  let mondo, partito, quando = 0, attesa;
  // le frasi per chi usa uno screen reader: al massimo una ogni 4 secondi, così non si accavallano
  const dire = (k) => {
    clearTimeout(attesa);
    attesa = setTimeout(() => { quando = Date.now(); voce.textContent = frasi[k] || ""; }, Math.max(0, 4000 - (Date.now() - quando)));
  };
  const cambio = (ora) => {
    box.dataset.ora = ora;
    cielo.querySelector("b").textContent = ora === "notte" ? cielo.dataset.giorno : cielo.dataset.notte;
  };
  // "Temporale" diventa "Sereno", e viceversa
  const burrasca = (si) => {
    box.toggleAttribute("data-burrasca", si);
    tempesta.querySelector("b").textContent = si ? tempesta.dataset.sereno : tempesta.dataset.temporale;
  };
  // quando LYKYOU è nella baita, "A casa" diventa "Esci"
  new MutationObserver(() => { aCasa.textContent = "dentro" in box.dataset ? box.dataset.esci : box.dataset.casa; }).observe(box, { attributeFilter: ["data-dentro"] });
  let ballo;
  const parti = () => (partito ??= (async () => {
    const fuoco = document.activeElement === avvia;
    stato("attesa");
    try {
      const { crea } = await import("./mondo/mondo.js");
      mondo = await crea(box, { calmo, dire, cambio, burrasca, quadri: JSON.parse(box.dataset.quadri), perso: () => { ballo?.via(); mondo = null; stato("fermo"); } });
      ballo = (await import("./mondo/musica.js")).musica(box, { mondo: () => mondo, calmo, menu });
      stato("vivo");
      if (fuoco) menu.focus();
      if (import.meta.env.DEV) box.mondo = mondo; // solo in sviluppo, per le prove
    } catch (e) { if (import.meta.env.DEV) console.error(e); stato("fermo"); }
  })());

  // la riga di istruzioni se ne va dopo il primo gesto
  const giocato = () => setTimeout(() => { box.dataset.giocato = ""; }, 2500);
  box.querySelector("canvas").addEventListener("pointerdown", giocato, { once: true });
  // il menu dei giochi: si chiude dopo la scelta, toccando fuori o con Esc
  const apri = (si) => {
    if (giochi.hidden === !si) return;
    if (!si && giochi.contains(document.activeElement)) menu.focus({ preventScroll: true });
    giochi.hidden = !si;
    menu.setAttribute("aria-expanded", String(si));
    menu.querySelector("b").textContent = si ? menu.dataset.chiudi : menu.dataset.apri;
  };
  menu.addEventListener("click", () => apri(giochi.hidden));
  giochi.addEventListener("click", (e) => {
    const fa = e.target.closest("[data-fa]")?.dataset.fa;
    if (fa) { apri(false); if (fa === "balla") ballo?.chiedi(); else { ballo?.via(); mondo?.[fa](); } giocato(); }
  });
  document.addEventListener("pointerdown", (e) => { if (!giochi.contains(e.target) && !menu.contains(e.target)) apri(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") apri(false); });
  cielo.addEventListener("click", () => mondo?.cielo());
  tempesta.addEventListener("click", () => { mondo?.temporale(); giocato(); });
  suoni.addEventListener("click", () => suoni.setAttribute("aria-pressed", String(!!mondo?.suoni())));
  avvia.addEventListener("click", parti);
  if (rete?.saveData || /2g/.test(rete?.effectiveType || "")) stato("tocco"); else parti();
}

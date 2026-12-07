// Testata della home: pioggia, fulmini, conto alla rovescia e, se il dispositivo la regge, il vetro 3D (spec §14.4–14.5).
// Senza 3D resta la versione statica: titolo cromato in HTML con schegge ferme o fluttuanti.
import { canFlash, reduceMotion } from "./fx.js";
import { T, pageLang } from "../lib/i18n.js";
const t = T(pageLang());

const hero = document.querySelector("[data-hero]");
if (hero) init(hero);

// §34 R-LOAD-7: avvisa la schermata di caricamento che la testata è pronta (o che resta statica)
const ready = () => dispatchEvent(new Event("hero:ready"));

function init(hero) {
  const flashEl = hero.querySelector(".hero-flash");
  const hint = hero.querySelector(".hero-hint");
  let visible = true;
  let gl = null;

  /* ---------- lampo (mai più di uno ogni 5 secondi) ---------- */
  function flash(x = hero.clientWidth / 2, y = 0) {
    const strong = canFlash();
    flashEl.style.setProperty("--x", x + "px");
    flashEl.style.setProperty("--y", y + "px");
    flashEl.animate(
      strong
        ? [{ opacity: 0 }, { opacity: 0.55, offset: 0.12 }, { opacity: 0.2, offset: 0.3 }, { opacity: 0.35, offset: 0.4 }, { opacity: 0 }]
        : [{ opacity: 0 }, { opacity: 0.22, offset: 0.15 }, { opacity: 0 }],
      { duration: strong ? 1100 : 600, easing: "ease-out" },
    );
    return strong;
  }

  /* ---------- pioggia ---------- */
  const rain = hero.querySelector(".hero-rain");
  const rc = rain.getContext("2d");
  let drops = [];
  function sizeRain() {
    const d = 1; // righe sottili e trasparenti: la risoluzione piena non si nota e costa il quadruplo
    rain.width = hero.clientWidth * d; rain.height = hero.clientHeight * d;
    rc.setTransform(d, 0, 0, d, 0, 0);
    drops = Array.from({ length: Math.round(hero.clientWidth / 22) }, () => ({
      x: Math.random() * hero.clientWidth, y: Math.random() * hero.clientHeight, v: 5 + Math.random() * 6, l: 14 + Math.random() * 26,
    }));
  }
  function rainFrame() {
    if (!visible) return;
    const w = hero.clientWidth, h = hero.clientHeight;
    rc.clearRect(0, 0, w, h);
    rc.strokeStyle = "rgba(150,210,255,.16)";
    rc.lineWidth = 1;
    rc.beginPath();
    for (const p of drops) {
      rc.moveTo(p.x, p.y); rc.lineTo(p.x - p.l * 0.12, p.y + p.l);
      p.y += p.v; p.x -= p.v * 0.12;
      if (p.y > h) { p.y = -p.l; p.x = Math.random() * (w + 100); }
    }
    rc.stroke();
    requestAnimationFrame(rainFrame);
  }

  /* ---------- temporale: un fulmine ogni 5–11 secondi ---------- */
  let stormTimer;
  function storm() {
    clearTimeout(stormTimer);
    stormTimer = setTimeout(() => {
      if (visible && !document.hidden) gl ? gl.storm(flash(Math.random() * hero.clientWidth, 0)) : flash(Math.random() * hero.clientWidth, 0);
      storm();
    }, 8000 + Math.random() * 8000);
  }

  /* ---------- conto alla rovescia al prossimo concerto ---------- */
  const cd = hero.querySelector("[data-countdown]");
  if (cd) {
    const noTime = cd.hasAttribute("data-notime"); // §30: solo i giorni, la data è salvata a mezzogiorno del giorno dell'evento
    const at = new Date(cd.dataset.countdown).getTime() - (noTime ? 12 * 3600000 : 0);
    const [od, oh, om] = ["[data-d]", "[data-h]", "[data-m]"].map((q) => cd.querySelector(q));
    const days = document.querySelector("[data-days]");
    const p2 = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const s = Math.max(0, Math.floor((at - Date.now()) / 1000));
      const d = noTime ? Math.ceil(s / 86400) : Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
      const today = noTime && d === 0; // §30: "Oggi" invece di "00 giorni"
      od.textContent = today ? od.dataset.today : p2(d);
      if (oh) { oh.textContent = p2(h); om.textContent = p2(m); }
      if (days) { days.textContent = today ? days.dataset.today : d; days.parentElement.classList.toggle("today", today); }
      document.querySelectorAll("[data-dl]").forEach((l) => { l.hidden = today; l.textContent = d === 1 ? l.dataset.one : l.dataset.many; });
    };
    tick();
    setInterval(tick, 30000);
  }

  // parallasse delle schegge statiche
  const name = hero.querySelector("[data-hero-name]");
  // §34: la lettera che si anima e quella col riempimento cromato sono due elementi diversi.
  // Se coincidono, Chrome durante l'animazione mostra il riempimento come un rettangolo bianco.
  if (!reduceMotion) {
    name.innerHTML = [...name.textContent.trim()].map((c, i) => `<span class="l" style="--i:${i}"><span class="lc">${c}</span></span>`).join("");
    name.classList.add("split");
  }

  const statics = hero.querySelector(".hero-static");
  hero.addEventListener("pointermove", (e) => {
    if (gl || reduceMotion) return;
    const r = hero.getBoundingClientRect();
    statics.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    statics.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });

  if (reduceMotion) return ready(); // §14.5: solo schegge ferme e colori

  sizeRain();
  new ResizeObserver(sizeRain).observe(hero);
  new IntersectionObserver(([en]) => {
    const was = visible;
    visible = en.isIntersecting;
    gl?.setActive(visible);
    if (visible && !was) requestAnimationFrame(rainFrame);
  }).observe(hero);
  requestAnimationFrame(rainFrame);
  storm();

  /* ---------- vetro 3D: solo se il dispositivo lo regge ---------- */
  if (!canRun3D()) return ready();
  const start = () => import("./hero3d.js").then(async ({ startHero3D }) => {
    const title = hero.querySelector("[data-hero-name]").textContent.trim();
    const subtitle = ""; // niente "FAN SITE" sotto il titolo 3D: copriva il motto (lo dicono già testata e occhiello)
    gl = await startHero3D(hero, {
      title, subtitle, flash,
      onHint: (k) => { hint.textContent = k ? t(k) : "…"; },
    });
    // §34: se la schermata di caricamento è ancora davanti, il titolo 3D sostituisce quello HTML di colpo
    // (niente dissolvenza incrociata con due LYKN di misure diverse) e la schermata se ne va dopo il primo fotogramma
    const h = document.documentElement;
    if (h.classList.contains("ld-now") && !h.classList.contains("ld-done")) hero.classList.add("instant");
    hero.classList.add("is-3d");
    requestAnimationFrame(() => requestAnimationFrame(ready));
    hint.hidden = false;
    hero.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, input")) return;
      const r = hero.getBoundingClientRect();
      gl.hit(e.clientX - r.left, e.clientY - r.top);
    });
    hint.addEventListener("click", () => gl.hit(hero.clientWidth * 0.57, hero.clientHeight * 0.44));
    // prima rottura automatica, una volta
    setTimeout(() => gl.hit(hero.clientWidth * 0.57, hero.clientHeight * 0.42), 1100);
  }).catch((err) => { console.warn("Testata 3D non disponibile:", err); ready(); });
  // si carica dopo che la pagina è pronta e utilizzabile
  // con la schermata di caricamento davanti (§34) parte subito, altrimenti quando il browser è libero
  const covered = () => document.documentElement.classList.contains("ld-now");
  const later = () => (covered() ? start() : "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 400));
  document.readyState === "complete" ? later() : addEventListener("load", later, { once: true });
}

function canRun3D() {
  const nav = navigator;
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

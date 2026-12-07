// Atmosfera "Notte azzurra" (spec §17.2, §17.4, R-V14-1, R-V14-2):
// particelle di luce e piccoli frammenti di vetro su un solo canvas, alone che segue il mouse,
// luce del cursore sui pannelli di vetro, barra in alto più piena dopo lo scroll.
import { reduceMotion } from "./fx.js";

const fine = matchMedia("(pointer: fine)").matches;
const top = document.querySelector(".top");
addEventListener("scroll", () => top?.classList.toggle("scrolled", scrollY > 40), { passive: true });

// Cielo stellato (R-V17-11): stelle fisse e piccole dietro a tutto il sito, che brillano piano.
// Con "riduci animazioni" le stelle restano, ma ferme.
const sky = document.querySelector(".sky");
let S = [];
const makeStars = () => {
  const n = Math.min(300, Math.round((innerWidth * innerHeight) / 5200)); // meno stelle (richiesta diretta)
  S = Array.from({ length: n }, () => {
    const big = Math.random() < 0.05;
    return {
      x: Math.random() * innerWidth, y: Math.random() * innerHeight * 1.3,
      r: big ? 1.3 + Math.random() * 0.9 : 0.6 + Math.random() * 0.6, big,
      a: big ? 0.7 + Math.random() * 0.2 : 0.35 + Math.random() * 0.45, tw: Math.random() * 6.28, sp: 0.015 + Math.random() * 0.035,
      hue: Math.random() < 0.15 ? "195,190,255" : Math.random() < 0.3 ? "190,240,250" : "245,250,255",
    };
  });
};
// Sprite già disegnate (una per colore): disegnare con shadowBlur a ogni fotogramma era la parte più lenta.
const SPRITES = {};
const sprite = (hue, big) => {
  const k = hue + big;
  if (SPRITES[k]) return SPRITES[k];
  const R = big ? 14 : 4, c = document.createElement("canvas");
  c.width = c.height = R * 2 * 2;
  const g = c.getContext("2d");
  g.scale(2, 2);
  const grd = g.createRadialGradient(R, R, 0, R, R, R);
  grd.addColorStop(0, `rgba(${hue},1)`); grd.addColorStop(big ? 0.12 : 0.35, `rgba(${hue},.9)`); grd.addColorStop(big ? 0.3 : 1, `rgba(${hue},${big ? 0.25 : 0})`); grd.addColorStop(1, `rgba(${hue},0)`);
  g.fillStyle = grd; g.fillRect(0, 0, R * 2, R * 2);
  if (big) { // piccola croce di luce
    g.fillStyle = `rgba(${hue},.55)`;
    g.fillRect(R * 0.15, R - 0.4, R * 1.7, 0.8); g.fillRect(R - 0.4, R * 0.15, 0.8, R * 1.7);
  }
  return (SPRITES[k] = { c, R });
};
const drawStars = (cx, still) => {
  const H = innerHeight * 1.3, par = scrollY * 0.03;
  for (const s of S) {
    if (!still) s.tw += s.sp;
    const y = (((s.y - par) % H) + H) % H;
    if (y > innerHeight + 14) continue;
    cx.globalAlpha = still ? s.a : s.a * (0.6 + 0.4 * Math.sin(s.tw));
    const { c, R } = sprite(s.hue, s.big);
    const z = s.big ? s.r / 1.6 : s.r / 0.9; // la dimensione della stella scala lo sprite
    cx.drawImage(c, s.x - R * z, y - R * z, R * 2 * z, R * 2 * z);
  }
  cx.globalAlpha = 1;
};
if (sky && reduceMotion) {
  const cx = sky.getContext("2d");
  const still = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    sky.width = innerWidth * d; sky.height = innerHeight * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    makeStars(); drawStars(cx, true);
  };
  still();
  addEventListener("resize", still);
}
if (sky && !reduceMotion) {
  const cx = sky.getContext("2d");
  let P = [];
  const HUES = ["150,215,255", "150,215,255", "150,215,255", "185,180,255", "184,241,245"];
  const spawn = (anywhere) => {
    const shard = Math.random() < 0.16;
    return {
      x: Math.random() * innerWidth, y: anywhere ? Math.random() * innerHeight : innerHeight + 12,
      r: shard ? 3 + Math.random() * 5 : 0.6 + Math.random() * 1.7, v: 0.1 + Math.random() * 0.4,
      w: Math.random() * 6.28, tw: Math.random() * 6.28, shard,
      hue: Math.random() < 0.05 ? "255,154,213" : HUES[(Math.random() * HUES.length) | 0],
    };
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    sky.width = innerWidth * d; sky.height = innerHeight * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    // sul telefono metà delle particelle (R-V14-2)
    const n = Math.min(140, Math.round((innerWidth * innerHeight) / (fine ? 14000 : 28000)));
    P = Array.from({ length: n }, () => spawn(true));
    makeStars();
  };
  let last = 0;
  const frame = (t) => {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    // a ogni fotogramma: con lo scorrimento della pagina le stelle si muovono (parallasse) e a 30 fps scattavano
    last = t;
    cx.clearRect(0, 0, innerWidth, innerHeight);
    drawStars(cx, false);
    const par = scrollY * 0.15;
    for (const p of P) {
      p.y -= p.v; p.w += 0.006; p.x += Math.sin(p.w) * 0.25; p.tw += 0.04;
      if (p.y < -20) Object.assign(p, spawn(false));
      const H = innerHeight + 40;
      const y = (((p.y - par * p.v) % H) + H) % H - 20; // parallasse: le particelle più veloci scorrono di più
      const a = 0.35 + 0.35 * Math.sin(p.tw);
      cx.save();
      cx.translate(p.x, y);
      if (p.shard) {
        cx.rotate(p.w * 3);
        cx.globalAlpha = a * 0.8;
        cx.strokeStyle = `rgba(${p.hue},.9)`; cx.fillStyle = `rgba(${p.hue},.12)`; cx.lineWidth = 0.8;
        cx.beginPath(); cx.moveTo(0, -p.r); cx.lineTo(p.r * 0.8, p.r * 0.6); cx.lineTo(-p.r * 0.7, p.r * 0.4); cx.closePath();
        cx.fill(); cx.stroke();
      } else {
        cx.globalAlpha = a;
        const { c, R } = sprite(p.hue, false), z = p.r * 1.6;
        cx.drawImage(c, -R * z, -R * z, R * 2 * z, R * 2 * z);
      }
      cx.restore();
    }
  };
  size();
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(size, 150); });
  requestAnimationFrame(frame);
}

// alone del cursore e luce sui pannelli: solo con il mouse (R-V14-2)
const halo = document.querySelector(".halo");
if (halo && fine && !reduceMotion) {
  let hx = innerWidth / 2, hy = innerHeight / 2, tx = hx, ty = hy, moving = false;
  addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    halo.classList.add("on");
    const panel = e.target.closest?.(".glass, .cal, .video, .postcard, .event, .release");
    if (panel) {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty("--gx", `${e.clientX - r.left}px`);
      panel.style.setProperty("--gy", `${e.clientY - r.top}px`);
    }
    if (!moving) { moving = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener("pointerleave", () => halo.classList.remove("on"));
  function loop() {
    hx += (tx - hx) * 0.08; hy += (ty - hy) * 0.08;
    halo.style.transform = `translate(${hx}px, ${hy}px)`;
    if (Math.abs(tx - hx) + Math.abs(ty - hy) > 0.5) requestAnimationFrame(loop);
    else moving = false;
  }
} else halo?.remove();

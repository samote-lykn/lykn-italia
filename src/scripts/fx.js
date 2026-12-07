// Effetti condivisi dal sito (testata 3D, "Ci sarò!", bacheca):
// numeri casuali ripetibili, schema di frattura, titolo cromato su canvas, coriandoli, limite ai lampi.

export const COLORS = ["#B9B4FF", "#7CCBFF", "#FFFFFF", "#D9EEF8", "#FF9AD5", "#B8F1F5"];
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Generatore pseudo-casuale con seme (mulberry32).
export function rng(seed = Math.random() * 1e9) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fotosensibilità: al massimo un lampo ogni 5 secondi (spec §14.5).
let lastFlash = -Infinity;
export function canFlash() {
  const now = performance.now();
  if (now - lastFlash < 5000) return false;
  lastFlash = now;
  return true;
}

/*
 * Frattura "a ragnatela" come un vetro colpito in un punto:
 * raggi che partono dall'impatto + anelli concentrici irregolari.
 * Restituisce le schegge (poligoni ritagliati sul rettangolo W×H) e i segmenti delle crepe.
 */
export function fracture(W, H, px, py, { spokes = 13, seed, first = 0.06 } = {}) {
  const rnd = rng(seed);
  const minDim = Math.min(W, H);
  const maxR = Math.hypot(Math.max(px, W - px), Math.max(py, H - py)) * 1.15;
  const step = (Math.PI * 2) / spokes;
  const base = rnd() * Math.PI * 2;
  const angles = Array.from({ length: spokes }, (_, i) => base + i * step + (rnd() - 0.5) * step * 0.55);

  const radii = [minDim * 0.012];
  let r = minDim * first;
  while (r < maxR) { radii.push(r); r *= 1.38 + rnd() * 0.42; }
  radii.push(maxR * 1.6);

  const V = angles.map((a) => radii.map((rr, k) => {
    const aa = a + (k ? (rnd() - 0.5) * step * 0.22 : 0);
    const rj = k ? rr * (0.86 + rnd() * 0.28) : rr;
    return [px + Math.cos(aa) * rj, py + Math.sin(aa) * rj];
  }));

  const K = radii.length;
  const cells = [];
  const cracks = [];
  const minArea = minDim * minDim * 0.00003;
  for (let i = 0; i < spokes; i++) {
    const j = (i + 1) % spokes;
    for (let k = 0; k < K - 1; k++) {
      const q = [V[i][k], V[i][k + 1], V[j][k + 1], V[j][k]];
      let polys = [q];
      if (rnd() < 0.38) {
        polys = rnd() < 0.5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]];
      }
      for (const p of polys) {
        const c = clipRect(p, W, H);
        if (c.length >= 3 && area(c) > minArea) cells.push(cell(c, px, py));
      }
      cracks.push(seg(V[i][k], V[i][k + 1], px, py));
      if (k > 0) cracks.push(seg(V[i][k], V[j][k], px, py));
    }
  }
  return { cells, cracks, maxR };
}

function area(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s / 2);
}

function cell(pts, px, py) {
  let cx = 0, cy = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) {
    cx += x; cy += y;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  cx /= pts.length; cy /= pts.length;
  return { pts, cx, cy, x0, y0, w: x1 - x0, h: y1 - y0, area: area(pts), dist: Math.hypot(cx - px, cy - py) };
}

function seg(a, b, px, py) {
  return { x1: a[0], y1: a[1], x2: b[0], y2: b[1], d: Math.min(Math.hypot(a[0] - px, a[1] - py), Math.hypot(b[0] - px, b[1] - py)) };
}

// Ritaglio di un poligono sul rettangolo [0,W]×[0,H] (Sutherland–Hodgman).
function clipRect(poly, W, H) {
  const edges = [
    (p) => p[0] >= 0, (p) => p[0] <= W, (p) => p[1] >= 0, (p) => p[1] <= H,
  ];
  const cut = [
    (a, b) => lerpAt(a, b, (0 - a[0]) / (b[0] - a[0])),
    (a, b) => lerpAt(a, b, (W - a[0]) / (b[0] - a[0])),
    (a, b) => lerpAt(a, b, (0 - a[1]) / (b[1] - a[1])),
    (a, b) => lerpAt(a, b, (H - a[1]) / (b[1] - a[1])),
  ];
  let out = poly;
  for (let e = 0; e < 4 && out.length; e++) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
      const ci = edges[e](cur), pi = edges[e](prev);
      if (ci) { if (!pi) out.push(cut[e](prev, cur)); out.push(cur); }
      else if (pi) out.push(cut[e](prev, cur));
    }
  }
  return out;
}
const lerpAt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// Titolo "LYKN" cromato + "FAN SITE" disegnato su canvas (usato come texture da B e C).
export async function drawTitle(cv, W, H, { background = false, title = "LYKN", subtitle = "FAN SITE" } = {}) {
  await Promise.all([
    document.fonts.load('900 100px "Unbounded"'),
    document.fonts.load('400 20px "Unbounded"'),
  ]).catch(() => {});
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, W, H);

  if (background) {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.36, 0, W * 0.5, H * 0.36, Math.max(W, H) * 0.75);
    g.addColorStop(0, "#14305A"); g.addColorStop(0.45, "#0A1626"); g.addColorStop(0.8, "#050B16");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const rnd = rng(7);
    const tints = ["124,203,255", "185,180,255", "184,241,245", "255,154,213"];
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W, y = rnd() * H * 0.9, r = (0.02 + rnd() * 0.07) * Math.max(W, H);
      const b = ctx.createRadialGradient(x, y, 0, x, y, r);
      const t = tints[i % tints.length];
      b.addColorStop(0, `rgba(${t},${0.12 + rnd() * 0.2})`); b.addColorStop(0.7, `rgba(${t},0.05)`); b.addColorStop(1, `rgba(${t},0)`);
      ctx.fillStyle = b; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  const size = Math.min(W * 0.22, H * 0.34);
  const base = H * 0.5 + size * 0.28;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `900 ${size}px "Unbounded", "Arial Black", sans-serif`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${-size * 0.03}px`;
  const top = base - size * 0.75, bot = base + size * 0.02;
  const chrome = ctx.createLinearGradient(0, top, 0, bot);
  [[0, "#FFFFFF"], [0.34, "#E4F4FA"], [0.5, "#9FB8C6"], [0.58, "#F4FCFF"], [0.8, "#C6DCE6"], [1, "#FFFFFF"]]
    .forEach(([o, c]) => chrome.addColorStop(o, c));
  ctx.fillStyle = chrome;
  ctx.shadowColor = "rgba(124,203,255,.6)";
  ctx.shadowBlur = size * 0.28;
  ctx.fillText(title, W / 2, base);
  ctx.shadowBlur = 0;
  ctx.shadowColor = "#2A3D55"; ctx.shadowOffsetY = Math.max(1, size * 0.012);
  ctx.fillText(title, W / 2, base);
  ctx.shadowColor = "transparent"; ctx.shadowOffsetY = 0;

  const sub = size * 0.095;
  ctx.font = `400 ${sub}px "Unbounded", sans-serif`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${sub * 0.5}px`;
  ctx.fillStyle = "#EAF4F8";
  ctx.fillText(subtitle, W / 2 + sub * 0.25, base + size * 0.34);
  return { size, base };
}

// Coriandoli su un <canvas> sovrapposto. confettiAt(x, y) crea da solo un canvas fisso a tutto schermo.
let shared;
export function confettiAt(x, y, n = 160, power = 0.8) {
  if (reduceMotion) return;
  if (!shared) {
    const c = document.createElement("canvas");
    c.className = "confetti-layer";
    c.setAttribute("aria-hidden", "true");
    document.body.append(c);
    shared = new Confetti(c);
  }
  shared.burst(x, y, n, power);
}

export class Confetti {
  constructor(canvas) {
    this.c = canvas;
    this.ctx = canvas.getContext("2d");
    this.p = [];
    this.running = false;
    this.resize();
    addEventListener("resize", () => this.resize());
  }
  resize() {
    this.d = Math.min(devicePixelRatio || 1, 2);
    this.c.width = innerWidth * this.d;
    this.c.height = innerHeight * this.d;
  }
  burst(x, y, n = 220, power = 1) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (2 + Math.random() * 11) * power;
      const glitter = Math.random() < 0.25;
      this.p.push({
        x, y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5 * power,
        r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, tilt: Math.random() * 6.28,
        w: glitter ? 3 : 7 + Math.random() * 7, h: glitter ? 3 : 3 + Math.random() * 4,
        c: COLORS[(Math.random() * COLORS.length) | 0], life: 0, max: 110 + Math.random() * 90, glitter,
      });
    }
    if (!this.running) { this.running = true; requestAnimationFrame(() => this.tick()); }
  }
  tick() {
    const { ctx, d } = this;
    ctx.clearRect(0, 0, this.c.width, this.c.height);
    for (const p of this.p) {
      p.vy += 0.16; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx + Math.sin(p.tilt) * 0.6; p.y += p.vy; p.r += p.vr; p.tilt += 0.14; p.life++;
      const fade = Math.min(1, Math.max(0, 1 - (p.life - p.max * 0.7) / (p.max * 0.3)));
      ctx.save();
      ctx.globalAlpha = p.glitter ? fade * (0.5 + 0.5 * Math.sin(p.life * 0.6)) : fade;
      ctx.translate(p.x * d, p.y * d);
      ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.tilt));
      ctx.fillStyle = p.c;
      ctx.fillRect((-p.w / 2) * d, (-p.h / 2) * d, p.w * d, p.h * d);
      ctx.restore();
    }
    this.p = this.p.filter((p) => p.life < p.max);
    if (this.p.length) requestAnimationFrame(() => this.tick());
    else { this.running = false; ctx.clearRect(0, 0, this.c.width, this.c.height); }
  }
}

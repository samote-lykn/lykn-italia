// LYKYOU as the site's mark: same head, same control points as the 404 (one canon), eyes straight ahead.
// Two coats (his own / Italian flag) and two cuts: "big" keeps pencil detail, "small" has heavy lines for 32-60 px.
import { Gfx, PENCIL, oval, sample, heart, type Ctx, type Env, type P } from "./core";
import { Film } from "./film";
import { INK, FUR, FURSH, CREAM, HEAD, HEAD_RUNS, HEADSH, EAR_L, EAR_R, RUFF, runs, star } from "./lykyou404";
type Cut = { flag: boolean; small: boolean };
const NAVY = "#17305c", GREEN = "#1fa35c", RED = "#e8434f";
const stroke = (g: Gfx, pts: P[], w: number, color: string) => { const c = g.cur; g.mark(pts, w); c.save(); c.lineWidth = w; c.lineJoin = "round"; c.strokeStyle = color; g.path(c, pts); c.stroke(); c.restore(); };

const open = (g: Gfx, pts: P[], w: number, color: string) => { const c = g.cur; g.mark(pts, w); c.save(); c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.strokeStyle = color; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); };
const MUZZLE: P[] = [[300, 520], [330, 468], [400, 444], [450, 440], [510, 446], [576, 472], [604, 524], [580, 580], [520, 608], [450, 616], [380, 608], [322, 578]];

const drawMark = (g: Gfx, { flag, small }: Cut) => {
  const k = small ? 3.1 : 1.75, ink = flag ? NAVY : INK, z = small ? 1.13 : 1.05;
  const pen = (p: P[], w: number, seed: number, o = {}) => small ? open(g, sample(p, false, 8), w * k * 1.15, ink) : g.pen(p, { seed, w: w * k, color: ink, opacity: 0.95, boil: 0, wobble: 0.7, taper: 0.4, ...o });
  const tex = small ? "plain" : "paint";
  // cut-out border: he stays readable on a dark browser tab and on any page
  g.group("plain", () => { const w = small ? 58 : 46; [HEAD, RUFF].forEach((s) => { g.fill(s, "#fffdf8"); stroke(g, s, w, "#fffdf8"); }); });
  g.group("paint", () => g.form(RUFF, flag ? "#2c4f8c" : "#6b5366", flag ? "#17305c" : "#43324a", { seed: 900, light: [-4, -6] }));
  g.group("ink", () => ([[[250, 648], [316, 690], [300, 742]], [[300, 742], [350, 716], [402, 682]], [[402, 682], [424, 730], [448, 776]], [[448, 776], [474, 726], [492, 682]], [[492, 682], [546, 716], [602, 742]], [[602, 742], [586, 690], [650, 648]]] as P[][]).forEach((s, i) => pen(s, small ? 4.6 : 4, 910 + i)));
  g.group("paint", () => {
    const c = g.cur; c.save(); g.path(c, HEAD); c.clip();
    if (flag) {
      g.form(HEAD, "#fffdf8", "#d9e2ee", { seed: 1000, light: [-7, -9], alpha: 1 });
      const L: P[] = runs([[-40, 0], [180, -10], [366, 0]], [[366, 0], [372, 180], [362, 360], [374, 520], [364, 700]], [[364, 700], [160, 706], [-40, 700]], [[-40, 700], [-46, 350], [-40, 0]]);
      const R: P[] = L.map(([x, y]) => [900 - x, y] as P).reverse();
      g.fill(L, GREEN); g.fill(R, RED);
      // pools and lifts, so each band is a wash and not a flat print
      g.wash([[90, 300], [230, 230], [340, 260], [350, 400], [220, 440], [90, 420]], "#6cc98f", { seed: 1002, alpha: 0.42, dx: 0, dy: 0, shrink: 1, rim: false });
      g.wash([[560, 270], [680, 250], [760, 360], [700, 430], [570, 400]], "#ff8a86", { seed: 1003, alpha: 0.42, dx: 0, dy: 0, shrink: 1, rim: false });
      c.save(); g.path(c, L); c.clip(); g.wash([[40, 560], [200, 590], [366, 610], [366, 670], [180, 660], [60, 620]], "#0f6e3d", { seed: 1004, alpha: 0.4, dx: 0, dy: 0, shrink: 1, rim: false }); c.restore();
      c.save(); g.path(c, R); c.clip(); g.wash(HEADSH, "#9c1f3d", { seed: 1005, alpha: 0.27, dx: 0, dy: 0, shrink: 1, rim: false }); c.restore();
    } else {
      g.form(HEAD, FUR, FURSH, { seed: 1000, light: [-7, -9], alpha: 1 });
      g.wash(HEADSH, "#a994b4", { seed: 1001, alpha: 0.32, dx: 0, dy: 0, shrink: 1, rim: false });
    }
    c.restore();
  });
  if (!flag) g.group("paint", () => g.wash([[300, 272], [450, 250], [600, 272], [560, 330], [450, 346], [340, 330]], "#e3bfa8", { seed: 1006, alpha: 0.26, dx: 0, dy: 0, shrink: 1, rim: false }), { blur: 14 });
  if (flag) g.group("plain", () => g.wash(MUZZLE, "#fffdf8", { seed: 1012, alpha: 1, dx: 0, dy: 0, shrink: 0.985, rim: false }));
  g.group(tex, () => {
    g.form(EAR_L, flag ? "#a9e0bd" : "#f0a5a8", flag ? "#6cc98f" : "#c9778a", { seed: 1010, light: [-4, -5] }); g.form(EAR_R, flag ? "#ffc0bd" : "#f0a5a8", flag ? "#f58f90" : "#c9778a", { seed: 1011, light: [-4, -5] });
    g.wash(MUZZLE, flag ? "#fffdf8" : CREAM, { seed: 1012, alpha: 0.97, dx: 0, dy: 0, shrink: 1, rim: !flag });
    [220, 680].forEach((x, i) => g.wash(oval(x, 502, 50, 42), flag ? "#ffb4b6" : "#f08f95", { seed: 1020 + i, alpha: flag ? 0.92 : 0.62, dx: 0, dy: 0, shrink: 1, rim: false }));
  });
  const E = (x: number, y: number) => oval(x, y, 64 * z, 69 * z, 12), lx = 300, rx = 604, ey = 404;
  g.group(tex, () => { [E(lx, ey), E(rx, ey)].forEach((e, i) => { g.fill(sample(e, true, 6), "#fffdf8"); g.form(e, i ? "#a3cde6" : "#ffcf55", i ? "#5b95c0" : "#e59a2c", { seed: 1030 + i, light: [4, 9], alpha: 1 }); }); });
  const q = small ? 1.28 : 1.12;
  g.group(tex, () => { g.fill(star(lx + 4, ey + 12, 35 * q), flag ? NAVY : "#4a3850"); g.fill(sample(heart(rx + 2, ey + 14, 31 * q), true, 4), flag ? NAVY : "#4a3850"); });
  g.group("plain", () => { [lx, rx].forEach((x) => { g.fill(sample(oval(x - 27, ey - 34, 21, 19), true, 6), "#fffdf8"); if (!small) g.fill(sample(oval(x + 38, ey - 22, 8, 8), true, 6), "#fffdf8"); }); });
  const n = small ? 1.18 : 1, N = ([[410, 478], [430, 464], [470, 464], [490, 478], [484, 500], [462, 512], [450, 516], [438, 512], [416, 500]] as P[]).map(([x, y]) => [450 + (x - 450) * n, 490 + (y - 490) * n] as P);
  g.group(tex, () => g.form(N, flag ? "#2b4677" : "#5b4358", flag ? "#17305c" : "#38293c", { seed: 1040, light: [-3, -4], hi: [434, 476, 9, 5, -14] }));
  g.group("ink", () => {
    HEAD_RUNS.forEach((s, i) => pen(s, 6, 1100 + i * 3));
    if (!small) ([[[272, 234], [290, 172], [318, 118]], [[318, 118], [338, 164], [348, 220]], [[556, 214], [570, 160], [594, 112]], [[594, 112], [620, 168], [634, 232]]] as P[][]).forEach((s, i) => pen(s, 4, 1160 + i));
    const lid = (x: number, m: number): P[] => ([[2, 72], [-42, 56], [-65, 12], [-57, -40], [-16, -70], [32, -64], [61, -27], [62, 16], [56, 36]] as P[]).map(([u, v]) => [x + u * m * z, ey + v * z] as P);
    pen(lid(lx, 1), 5.4, 1170); pen(lid(rx, -1), 5.4, 1171);
    pen([[450, 514], [436, 546], [404, 562], [366, 562], [336, 546], [322, 520]], 5, 1175); pen([[322, 520], [304, 520], [286, 517]], 5, 1176);
    ([[[450, 514], [466, 544], [496, 564]], [[496, 564], [508, 552], [522, 543]], [[522, 543], [544, 552], [566, 564]], [[566, 564], [574, 542], [582, 522]], [[582, 522], [600, 520], [616, 517]]] as P[][]).forEach((s, i) => pen(s, 5, 1180 + i));
    if (!small) {
      ([[[206, 512], [213, 500], [222, 490]], [[236, 518], [243, 507], [250, 498]], [[660, 518], [667, 506], [674, 498]], [[690, 512], [697, 500], [702, 492]]] as P[][]).forEach((s, i) => pen(s, 3, 1190 + i, { color: "#d25c6c" }));
      ([[[748, 420], [768, 414], [790, 414]], [[738, 446], [758, 446], [778, 442]], [[716, 542], [734, 542], [752, 536]], [[118, 408], [136, 414], [150, 424]], [[430, 226], [436, 244], [434, 262]], [[452, 222], [456, 244], [452, 270]], [[474, 226], [474, 242], [470, 258]]] as P[][]).forEach((s, i) => pen(s, 2, 1200 + i, { opacity: 0.5, retrace: false }));
    }
  });
};
const film = (title: string, cut: Cut): Film => ({
  meta: { title, W: 1080, H: 1080, fps: 30, bpm: 60, durationFrames: 1 }, assets: { images: {} },
  shots: [{ id: title, start: 0, end: 1, draw: (ctx: Ctx, _f: number, env: Env) => { const g = new Gfx(ctx, env, 0, PENCIL); g.push(9, 66, 1.18); drawMark(g, cut); g.pop(); } }],
});
export const lykyouLogo = film("logo", { flag: false, small: false }), lykyouLogoS = film("logo-s", { flag: false, small: true });
export const lykyouFlag = film("flag", { flag: true, small: false }), lykyouFlagS = film("flag-s", { flag: true, small: true });

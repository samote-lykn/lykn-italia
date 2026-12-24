// Doodle set for the site: LYKYOU over the ticket (three moods), one head per member colour, pencil frames, small objects.
// Same head and same pencil as the 404 and the logo. Clear background everywhere.
import { Gfx, PENCIL, oval, sample, heart, type Ctx, type Env, type P } from "./core";
import { Film } from "./film";
import { INK, FUR, FURSH, CREAM, HEAD, HEAD_RUNS, HEADSH, EAR_L, EAR_R, runs, star } from "./lykyou404";
const NAVY = "#17305c", WHITE = "#fffdf8";
type Coat = { fur: string; sh: string; deep: string; ear: string; earSh: string; muzzle: string };
const OWN: Coat = { fur: FUR, sh: FURSH, deep: "#a994b4", ear: "#f0a5a8", earSh: "#c9778a", muzzle: CREAM };
// "tutto" is the whole head; the others are the layers the home page moves (eyeballs, pupils, lids and glints, closed eyes)
type Part = "tutto" | "testa" | "occhi" | "pupille" | "palpebre" | "chiusi";
type Mood = "sveglio" | "canta" | "dorme";
const MUZZLE: P[] = [[300, 520], [330, 468], [400, 444], [450, 440], [510, 446], [576, 472], [604, 524], [580, 580], [520, 608], [450, 616], [380, 608], [322, 578]];
const open = (g: Gfx, pts: P[], w: number, color: string) => { const c = g.cur; g.mark(pts, w); c.save(); c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.strokeStyle = color; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore(); };

const head = (g: Gfx, coat: Coat, mood: Mood, k: number, rim: number, part: Part = "tutto") => {
  const has = (p: Part) => part === "tutto" || part === p;
  const line = (p: P[], w: number, seed: number, o = {}) => g.pen(p, { seed, w: w * k, color: INK, opacity: 0.95, boil: 0, wobble: 0.7, taper: 0.3, ...o });
  if (rim) g.group("plain", () => { g.fill(HEAD, WHITE); open(g, [...HEAD, HEAD[0]], rim, WHITE); });
  if (has("testa")) { g.group("plain", () => g.fill(HEAD, WHITE));
  g.group("paint", () => { g.form(HEAD, coat.fur, coat.sh, { seed: 1000, light: [-7, -9], alpha: 1 }); g.wash(HEADSH, coat.deep, { seed: 1001, alpha: 0.32, dx: 0, dy: 0, shrink: 1, rim: false }); });
  g.group("paint", () => {
    g.form(EAR_L, coat.ear, coat.earSh, { seed: 1010, light: [-4, -5] }); g.form(EAR_R, coat.ear, coat.earSh, { seed: 1011, light: [-4, -5] });
    g.wash(MUZZLE, coat.muzzle, { seed: 1012, alpha: 0.96, dx: 0, dy: 0, shrink: 1 });
    [220, 680].forEach((x, i) => g.wash(oval(x, 502, 50, 42), "#f08f95", { seed: 1020 + i, alpha: 0.62, dx: 0, dy: 0, shrink: 1, rim: false }));
  });
  }
  const lx = 300, rx = 604, ey = 404, z = 1.05;
  if (mood !== "dorme") {
    if (has("occhi")) [lx, rx].forEach((x, i) => { const e = oval(x, ey, 64 * z, 69 * z, 12); g.group("paint", () => { g.fill(sample(e, true, 6), WHITE); g.form(e, i ? "#a3cde6" : "#ffcf55", i ? "#5b95c0" : "#e59a2c", { seed: 1030 + i, light: [4, 9], alpha: 1 }); }); });
    if (has("pupille")) g.group("paint", () => { g.fill(star(lx + 4, ey + 12, 40), "#4a3850"); g.fill(sample(heart(rx + 2, ey + 14, 35), true, 4), "#4a3850"); });
    if (has("palpebre")) g.group("plain", () => [lx, rx].forEach((x) => { g.fill(sample(oval(x - 27, ey - 34, 21, 19), true, 6), WHITE); g.fill(sample(oval(x + 38, ey - 22, 8, 8), true, 6), WHITE); }));
  }
  if (mood === "canta" && has("testa")) g.group("paint", () => { const m = runs([[352, 540], [450, 560], [548, 540]], [[548, 540], [540, 600], [500, 634], [450, 640], [400, 634], [360, 600], [352, 540]]); g.form(m, "#8e2f45", "#5f1f35", { seed: 1050, light: [-3, -4] }); g.wash([[392, 612], [450, 592], [508, 612], [488, 632], [450, 638], [412, 632]], "#f48a92", { seed: 1051, alpha: 0.95, dx: 0, dy: 0, shrink: 1, rim: false }); });
  if (has("testa")) g.group("paint", () => g.form([[410, 478], [430, 464], [470, 464], [490, 478], [484, 500], [462, 512], [450, 516], [438, 512], [416, 500]], "#5b4358", "#38293c", { seed: 1040, light: [-3, -4], hi: [434, 476, 9, 5, -14] }));
  g.group("ink", () => {
    if (has("testa")) { HEAD_RUNS.forEach((s, i) => line(s, 6, 1100 + i * 3));
    ([[[272, 234], [290, 172], [318, 118]], [[318, 118], [338, 164], [348, 220]], [[556, 214], [570, 160], [594, 112]], [[594, 112], [620, 168], [634, 232]]] as P[][]).forEach((s, i) => line(s, 4, 1160 + i)); }
    if (mood === "dorme" && has("chiusi")) {
      line([[232, 398], [262, 432], [304, 444], [346, 432], [374, 398]], 6, 1170); line([[532, 398], [562, 432], [604, 444], [646, 432], [674, 398]], 6, 1171);
      ([[[246, 420], [234, 432]], [[360, 420], [372, 432]], [[546, 420], [534, 432]], [[660, 420], [672, 432]]] as P[][]).forEach((s, i) => line([s[0], [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], s[1]], 4, 1175 + i));
    } else if (mood !== "dorme" && has("palpebre")) {
      const lid = (x: number, m: number): P[] => ([[2, 72], [-42, 56], [-65, 12], [-57, -40], [-16, -70], [32, -64], [61, -27], [62, 16], [56, 36]] as P[]).map(([u, v]) => [x + u * m * z, ey + v * z] as P);
      line(lid(lx, 1), 5.4, 1170); line(lid(rx, -1), 5.4, 1171);
    }
    if (!has("testa")) return;
    if (mood === "canta") line([[352, 540], [360, 600], [400, 634], [450, 640], [500, 634], [540, 600], [548, 540]], 5, 1180);
    if (mood === "canta") { line([[450, 514], [450, 536], [450, 558]], 4.4, 1181); line([[334, 534], [392, 556], [450, 560], [508, 556], [566, 534]], 5, 1182); }
    else {
      line([[450, 514], [436, 546], [404, 562], [366, 562], [336, 546], [322, 520]], 5, 1175); line([[322, 520], [304, 520], [286, 517]], 5, 1176);
      ([[[450, 514], [466, 544], [496, 564]], [[496, 564], [508, 552], [522, 543]], [[522, 543], [544, 552], [566, 564]], [[566, 564], [574, 542], [582, 522]], [[582, 522], [600, 520], [616, 517]]] as P[][]).forEach((s, i) => line(s, 5, 1180 + i));
    }
    ([[[206, 512], [213, 500], [222, 490]], [[236, 518], [243, 507], [250, 498]], [[660, 518], [667, 506], [674, 498]], [[690, 512], [697, 500], [702, 492]]] as P[][]).forEach((s, i) => line(s, 3, 1190 + i, { color: "#d25c6c" }));
    ([[[748, 420], [768, 414], [790, 414]], [[738, 446], [758, 446], [778, 442]], [[118, 408], [136, 414], [150, 424]], [[430, 226], [436, 244], [434, 262]], [[452, 222], [456, 244], [452, 270]], [[474, 226], [474, 242], [470, 258]]] as P[][]).forEach((s, i) => line(s, 2.2, 1200 + i, { opacity: 0.55, retrace: false }));
  });
};
const paw = (g: Gfx, cx: number, s: number) => {
  const p: P[] = [[cx - 62, 640], [cx - 60, 606], [cx - 34, 584], [cx + 4, 580], [cx + 40, 588], [cx + 62, 612], [cx + 62, 652], [cx + 52, 690], [cx + 18, 704], [cx - 24, 703], [cx - 54, 686]];
  g.group("plain", () => g.fill(sample(p.map(([x, y]) => [x + 3, y + 7] as P), true, 6), NAVY, 0.22), { blur: 5 });
  g.group("plain", () => g.fill(sample(p, true, 6), WHITE));
  g.group("paint", () => g.form(p, "#f3e4da", FURSH, { seed: s, light: [-5, -7], alpha: 1 }));
  g.group("ink", () => { g.pen(p, { seed: s + 1, closed: true, w: 10, color: INK, boil: 0, wobble: 0.6, taper: 0.1 }); [-20, 18].forEach((d, i) => g.pen([[cx + d, 664], [cx + d + 1, 680], [cx + d, 696]], { seed: s + 3 + i, w: 7.5, color: INK, boil: 0, wobble: 0.4, taper: 0.4 })); });
};
const film = (title: string, W: number, H: number, paint: (g: Gfx) => void): Film => ({ meta: { title, W, H, fps: 30, bpm: 60, durationFrames: 1 }, assets: { images: {} }, shots: [{ id: title, start: 0, end: 1, draw: (ctx: Ctx, _f: number, env: Env) => paint(new Gfx(ctx, env, 0, PENCIL)) }] });
const peek = (mood: Mood) => film("lupo-" + mood, 900, 712, (g) => {
  g.push(0, mood === "canta" ? -4 : 34, 1); head(g, OWN, mood, 1.75, 0); g.pop();
  const m = g.main; m.save(); m.setTransform(g.env.scale, 0, 0, g.env.scale, 0, 0); m.clearRect(0, 646, 900, 80); m.restore();
  paw(g, 268, 1300); paw(g, 634, 1320);
});
export const lupoSveglio = peek("sveglio"), lupoCanta = peek("canta"), lupoDorme = peek("dorme");
// the same head in layers, for the home page
const layer = (title: string, mood: Mood, part: Part, dy = 34) => film(title, 900, 712, (g) => {
  g.push(0, dy, 1); head(g, OWN, mood, 1.75, 0, part); g.pop();
  if (part === "testa") { const m = g.main; m.save(); m.setTransform(g.env.scale, 0, 0, g.env.scale, 0, 0); m.clearRect(0, 646, 900, 80); m.restore(); }
});
export const stTesta = layer("testa", "sveglio", "testa"), stCanta = layer("testa-canta", "canta", "testa", -4), stOcchi = layer("occhi", "sveglio", "occhi"), stPupille = layer("pupille", "sveglio", "pupille"), stPalpebre = layer("palpebre", "sveglio", "palpebre"), stChiusi = layer("chiusi", "dorme", "chiusi");
export const stZampe = film("zampe", 900, 712, (g) => { paw(g, 268, 1300); paw(g, 634, 1320); });
// the member heads, on a wet patch of their own colour
const MEMBERS: Record<string, [string, string, string]> = { lykyou: ["#ecdcd3", "#bfaebf", "#b4dfff"], nut: ["#f3928a", "#c44f52", "#fbd2cd"], hong: ["#93d6b4", "#4f9f79", "#cdeedd"], tui: ["#ffdb70", "#d9a02c", "#fff0bd"], william: ["#9cc3f7", "#5f8fd0", "#cfe2fc"], lego: ["#f9afc8", "#d3748f", "#fdd9e2"] };
const member = (id: string) => film("membro-" + id, 720, 960, (g) => {
  const [a, b, c] = MEMBERS[id], s = id.length * 7;
  g.group("paint", () => { g.wash([[70, 180], [200, 70], [390, 96], [560, 60], [668, 210], [640, 400], [676, 600], [610, 830], [430, 890], [250, 860], [96, 880], [50, 650], [90, 420]], c, { seed: 40 + s, alpha: 0.95, dx: 0, dy: 0, shrink: 1 }); g.wash([[380, 640], [600, 560], [640, 800], [420, 880], [180, 850], [240, 720]], a, { seed: 41 + s, alpha: 0.35, dx: 0, dy: 0, shrink: 1, rim: false }); });
  g.group("paint", () => ([[120, 130, 13], [612, 138, 9], [92, 760, 9], [622, 742, 14], [590, 800, 7]] as number[][]).forEach(([x, y, r], i) => g.wash(oval(x, y, r, r * 0.9, 8), a, { seed: 60 + i + s, alpha: 0.8, dx: 0, dy: 0, shrink: 1 })));
  g.push(43, 230, 0.705, 0); head(g, id === "lykyou" ? OWN : { fur: a, sh: b, deep: b, ear: c, earSh: a, muzzle: WHITE }, "sveglio", 1.9, 34); g.pop();
});
export const mLykyou = member("lykyou"), mNut = member("nut"), mHong = member("hong"), mTui = member("tui"), mWilliam = member("william"), mLego = member("lego");
// pencil frames, nine-slice: corner 60, middle 600 that stretches to the side it is on
const frame = (title: string, w: number, color: string, op: number, Z = 720, amp0 = 1) => film(title, Z, Z, (g) => {
  const pass = (seed: number, amp: number, ww: number, o: number, inset: number) => {
    const wob = (t: number, k: number) => amp * (Math.sin(t * Math.PI * (k % 2 ? 2 : 1)) * 0.8 + Math.sin(t * Math.PI * (k + 2)) * 0.3) * (k % 3 ? 1 : -1), pr = (t: number) => ww * (1 + 0.22 * Math.sin(t * Math.PI * 4 + seed) - 0.22 * Math.sin(seed));
    const mid: [P, number, P][] = [], R = 42, a = inset, b = Z - inset;
    const side = (f: (t: number, d: number) => P, n: P, k: number) => { for (let i = 0; i <= 160; i++) { const t = i / 160, inn = Math.max(0, Math.min(1, (a + R + t * (b - a - 2 * R) - 60) / (Z - 120))); mid.push([f(t, wob(inn, k)), pr(inn), n]); } };
    const corner = (cx: number, cy: number, a0: number) => { for (let i = 1; i < 16; i++) { const an = a0 + (i / 16) * Math.PI / 2; mid.push([[cx + Math.cos(an) * R, cy + Math.sin(an) * R], pr(0), [Math.cos(an), Math.sin(an)]]); } };
    const L = b - a - 2 * R;
    side((t, d) => [a + R + t * L, a + d], [0, -1], 1); corner(b - R, a + R, -Math.PI / 2); side((t, d) => [b + d, a + R + t * L], [1, 0], 2); corner(b - R, b - R, 0);
    side((t, d) => [b - R - t * L, b + d], [0, 1], 3); corner(a + R, b - R, Math.PI / 2); side((t, d) => [a + d, b - R - t * L], [-1, 0], 4); corner(a + R, a + R, Math.PI);
    const c = g.cur; g.touch(0, 0, Z, Z); c.fillStyle = color; c.globalAlpha = o; c.beginPath();
    mid.forEach(([p, v, n], i) => (i ? c.lineTo(p[0] + n[0] * v / 2, p[1] + n[1] * v / 2) : c.moveTo(p[0] + n[0] * v / 2, p[1] + n[1] * v / 2))); c.closePath();
    mid.forEach(([p, v, n], i) => (i ? c.lineTo(p[0] - n[0] * v / 2, p[1] - n[1] * v / 2) : c.moveTo(p[0] - n[0] * v / 2, p[1] - n[1] * v / 2))); c.closePath(); c.fill("evenodd"); c.globalAlpha = 1;
  };
  g.group("ink", () => { pass(1, 3 * amp0, w, op, 9); pass(2.4, -4 * amp0, w * 0.36, op * 0.42, 11); });
});
export const corniceForte = frame("cornice-forte", 7.4, NAVY, 1), corniceLeggera = frame("cornice-leggera", 4.2, "#6f86ab", 0.9), cornicePiccola = frame("cornice-piccola", 7, NAVY, 1, 220, 0.45), corniceCampo = frame("cornice-campo", 6, "#6f86ab", 1, 220, 0.45), corniceNo = frame("cornice-no", 7, "#a3203a", 1, 220, 0.45), corniceSi = frame("cornice-si", 7, "#17633f", 1, 220, 0.45);
// little things beside the words
export const busta = film("busta", 640, 480, (g) => {
  g.push(26, 18, 1, 0); g.push(300, 220, 1, -0.07); g.push(-300, -220, 1);
  const body = runs([[58, 118], [300, 112], [546, 120]], [[546, 120], [552, 260], [544, 392]], [[544, 392], [300, 398], [60, 390]], [[60, 390], [52, 254], [58, 118]]);
  g.group("plain", () => g.fill(body.map(([x, y]) => [x + 7, y + 14] as P), NAVY, 0.2), { blur: 8 }); g.group("plain", () => g.fill(body, WHITE));
  g.group("paint", () => { g.form(body, "#fff6ea", "#e6d5cf", { seed: 5, light: [-6, -7], alpha: 1 }); g.wash([[62, 122], [180, 214], [300, 288], [420, 214], [542, 124], [300, 116]], "#ffe39a", { seed: 6, alpha: 0.75, dx: 0, dy: 0, shrink: 1 }); });
  g.group("ink", () => { ([[[58, 118], [300, 112], [546, 120]], [[546, 120], [552, 260], [544, 392]], [[544, 392], [300, 398], [60, 390]], [[60, 390], [52, 254], [58, 118]], [[60, 120], [176, 216], [300, 290]], [[300, 290], [424, 214], [544, 122]], [[62, 388], [140, 316], [222, 246]], [[542, 390], [462, 316], [380, 246]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 10 + i, w: 7, color: INK, boil: 0, wobble: 0.8, taper: 0.35 })); g.hatch(400, 366, 120, { n: 13, len: 34, angle: -1.0, seed: 40, opacity: 0.3, pw: 2.4, color: INK }); });
  g.group("paint", () => { const h = sample(heart(300, 280, 56), true, 5); g.fill(h, WHITE); g.form(heart(300, 280, 56), "#ee6b78", "#b83a52", { seed: 30, light: [-5, -6], hi: [278, 262, 9, 6, -30] }); });
  g.group("ink", () => g.pen(heart(300, 280, 56), { seed: 31, closed: true, w: 5.5, color: INK, boil: 0, wobble: 0.5, taper: 0.2 }));
  g.pop(); g.pop(); g.pop();
});
export const calendario = film("calendario", 560, 560, (g) => {
  g.push(280, 280, 1, 0.06); g.push(-280, -280, 1);
  const pg = runs([[70, 110], [280, 104], [492, 110]], [[492, 110], [498, 300], [490, 492]], [[490, 492], [280, 498], [74, 490]], [[74, 490], [64, 300], [70, 110]]), top = runs([[70, 110], [280, 104], [492, 110]], [[492, 110], [496, 160], [496, 206]], [[496, 206], [280, 212], [66, 206]], [[66, 206], [66, 160], [70, 110]]);
  g.group("plain", () => g.fill(pg.map(([x, y]) => [x + 7, y + 14] as P), NAVY, 0.2), { blur: 8 }); g.group("plain", () => g.fill(pg, WHITE));
  g.group("paint", () => { g.form(top, "#ee6b78", "#c2465c", { seed: 5, light: [-5, -6], alpha: 1 }); g.wash([[320, 380], [490, 300], [488, 488], [200, 492]], "#cfdcec", { seed: 6, alpha: 0.5, dx: 0, dy: 0, shrink: 1, rim: false }); g.form(star(280, 356, 96, 0.08), "#ffce2e", "#e59a2c", { seed: 7, light: [-5, -6], hi: [256, 326, 12, 8, -30] }); });
  g.group("ink", () => { ([[[70, 110], [280, 104], [492, 110]], [[492, 110], [498, 300], [490, 492]], [[490, 492], [280, 498], [74, 490]], [[74, 490], [64, 300], [70, 110]], [[66, 206], [280, 212], [496, 206]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 10 + i, w: 7, color: INK, boil: 0, wobble: 0.8, taper: 0.3 })); const st = star(280, 356, 96, 0.08); st.forEach((p, i) => { const q = st[(i + 1) % 10]; g.pen([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q], { seed: 20 + i, w: 6, color: INK, boil: 0, wobble: 0.5, taper: 0.2 }); }); [170, 390].forEach((x, i) => g.pen([[x - 4, 146], [x - 16, 100], [x + 2, 66], [x + 18, 98], [x + 6, 142]], { seed: 40 + i, w: 8, color: INK, boil: 0, wobble: 0.5, taper: 0.2 })); });
  g.pop(); g.pop();
});

// ---- small star, card back, games, empty pages
const starInk = (g: Gfx, st: P[], w: number, seed: number) => st.forEach((p, i) => { const q = st[(i + 1) % 10]; g.pen([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q], { seed: seed + i, w, color: INK, boil: 0, wobble: 0.5, taper: 0.15 }); });
export const stella = film("stella", 200, 200, (g) => { const st = star(100, 106, 80, 0.06); g.group("plain", () => g.fill(st, WHITE)); g.group("paint", () => g.form(st, "#ffce2e", "#e59a2c", { seed: 7, light: [-4, -5], alpha: 1 })); g.group("ink", () => { const c = NAVY; st.forEach((p, i) => { const q = st[(i + 1) % 10]; open(g, [p, q], 13, c); }); }); });
const card = (g: Gfx, x: number, y: number, a: number, seed: number, fill: string, inside: () => void) => {
  g.push(x, y, 1, a);
  const c = runs([[-92, -126], [0, -130], [94, -125]], [[94, -125], [98, 0], [92, 127]], [[92, 127], [0, 130], [-94, 126]], [[-94, 126], [-97, 0], [-92, -126]]);
  g.group("plain", () => g.fill(c.map(([u, v]) => [u + 6, v + 11] as P), NAVY, 0.2), { blur: 7 }); g.group("plain", () => g.fill(c, WHITE));
  g.group("paint", () => g.wash(oval(0, 0, 82, 116, 8).map(([u, v]) => [u * 1.02, v] as P), fill, { seed, alpha: 0.95, dx: 0, dy: 0, shrink: 1 }));
  inside();
  g.group("ink", () => ([[[-92, -126], [0, -130], [94, -125]], [[94, -125], [98, 0], [92, 127]], [[92, 127], [0, 130], [-94, 126]], [[-94, 126], [-97, 0], [-92, -126]]] as P[][]).forEach((s, i) => g.pen(s, { seed: seed + 20 + i, w: 6.5, color: INK, boil: 0, wobble: 0.7, taper: 0.25 })));
  g.pop();
};
const mini = (g: Gfx, x: number, y: number, k: number, coat: Coat, mood: Mood = "sveglio", rim = 34) => { g.push(x - 450 * k, y - 350 * k, k); head(g, coat, mood, 2.3, rim); g.pop(); };
const tint = (id: string): Coat => { const [a, b, c] = MEMBERS[id]; return { fur: a, sh: b, deep: b, ear: c, earSh: a, muzzle: WHITE }; };
export const gMemory = film("g-memory", 480, 360, (g) => {
  card(g, 158, 180, -0.13, 50, "#b4dfff", () => { const st = star(0, 4, 48, -0.05); g.group("paint", () => g.form(st, "#ffce2e", "#e59a2c", { seed: 9, light: [-4, -5], alpha: 1 })); g.group("ink", () => starInk(g, st, 5, 60)); });
  card(g, 324, 184, 0.1, 90, "#ffe39a", () => mini(g, 0, 0, 0.2, OWN));
});
export const gQuiz = film("g-quiz", 480, 360, (g) => {
  const b = runs([[70, 70], [230, 46], [400, 64]], [[400, 64], [430, 150], [404, 238]], [[404, 238], [320, 258], [236, 258]], [[236, 258], [200, 296], [150, 318]], [[150, 318], [168, 286], [168, 256]], [[168, 256], [110, 252], [72, 236]], [[72, 236], [46, 150], [70, 70]]);
  g.group("plain", () => g.fill(b.map(([x, y]) => [x + 6, y + 12] as P), NAVY, 0.2), { blur: 7 }); g.group("plain", () => g.fill(b, WHITE));
  g.group("paint", () => g.wash(b.map(([x, y]) => [235 + (x - 235) * 0.95, 165 + (y - 165) * 0.93] as P).filter((_, i) => i % 4 === 0), "#ffe39a", { seed: 5, alpha: 0.9, dx: 0, dy: 0, shrink: 1 }));
  const q: P[] = [[186, 128], [196, 98], [232, 84], [270, 96], [280, 130], [256, 158], [236, 176], [234, 200]];
  g.group("plain", () => { open(g, sample(q, false, 8), 27, INK); open(g, [[233, 230], [234, 231]], 30, INK); });
  g.group("paint", () => { open(g, sample(q, false, 8), 14, "#ee6b78"); open(g, [[233, 230], [234, 231]], 17, "#ee6b78"); });
  g.group("ink", () => ([[[70, 70], [230, 46], [400, 64]], [[400, 64], [430, 150], [404, 238]], [[404, 238], [320, 258], [236, 258]], [[236, 258], [200, 296], [150, 318]], [[150, 318], [168, 286], [168, 256]], [[168, 256], [110, 252], [72, 236]], [[72, 236], [46, 150], [70, 70]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 20 + i, w: 7, color: INK, boil: 0, wobble: 0.8, taper: 0.25 })));
  const st = star(396, 296, 40, 0.2); g.group("paint", () => g.form(st, "#ffce2e", "#e59a2c", { seed: 9, light: [-3, -4], alpha: 1 })); g.group("ink", () => starInk(g, st, 5, 60));
});
export const gPersona = film("g-persona", 480, 360, (g) => { mini(g, 128, 130, 0.27, tint("hong")); mini(g, 356, 132, 0.27, tint("tui")); mini(g, 242, 228, 0.33, OWN); });
export const gConcept = film("g-concept", 480, 360, (g) => {
  card(g, 150, 170, -0.1, 50, "#cfe2fc", () => { mini(g, 0, -18, 0.19, tint("hong")); });
  card(g, 336, 194, 0.08, 90, "#fdd9e2", () => { g.group("paint", () => g.form(heart(0, -14, 44), "#ee6b78", "#b83a52", { seed: 30, light: [-4, -5], alpha: 1 })); g.group("ink", () => g.pen(heart(0, -14, 44), { seed: 31, closed: true, w: 5, color: INK, boil: 0, wobble: 0.5, taper: 0.2 })); });
  g.group("ink", () => { g.pen([[150, 48], [200, 14], [270, 18], [330, 66]], { seed: 70, w: 6, color: "#ee6b78", boil: 0, wobble: 0.8, taper: 0.1 }); }); g.group("paint", () => [[150, 50], [332, 68]].forEach(([x, y], i) => g.form(oval(x, y, 12, 12, 8), "#ffce2e", "#e59a2c", { seed: 80 + i, light: [-3, -3], alpha: 1 }))); g.group("ink", () => [[150, 50], [332, 68]].forEach(([x, y], i) => g.pen(oval(x, y, 12, 12, 8), { seed: 85 + i, closed: true, w: 4.5, color: INK, boil: 0, wobble: 0.3 })));
});
export const retro = film("retro", 320, 320, (g) => {
  g.group("plain", () => g.fill([[0, 0], [320, 0], [320, 320], [0, 320]], "#b4dfff")); g.group("paint", () => { g.wash([[30, 60], [170, 20], [290, 70], [300, 210], [200, 300], [50, 270], [16, 160]], "#8cc6f2", { seed: 3, alpha: 0.5, dx: 0, dy: 0, shrink: 1, rim: false }); });
  const st = star(160, 168, 84, 0.06); g.group("plain", () => g.fill(st, WHITE)); g.group("paint", () => g.form(st, "#ffce2e", "#e59a2c", { seed: 9, light: [-5, -6], alpha: 1 })); g.group("ink", () => starInk(g, st, 10, 60));
  g.group("ink", () => ([[54, 60], [268, 66], [58, 262], [264, 258]] as P[]).forEach(([x, y], i) => { g.pen([[x - 12, y], [x, y + 1], [x + 12, y]], { seed: 90 + i, w: 7, color: NAVY, boil: 0, opacity: 0.55 }); g.pen([[x, y - 12], [x + 1, y], [x, y + 12]], { seed: 95 + i, w: 7, color: NAVY, boil: 0, opacity: 0.55 }); }));
});
// empty page: he fell asleep before anyone coloured him in
export const vuoto = film("vuoto", 720, 520, (g) => {
  g.group("ink", () => { g.pen([[60, 470], [360, 476], [664, 468]], { seed: 5, w: 5, color: "#7f93b8", opacity: 0.6, boil: 0 }); g.pen(oval(330, 290, 262, 176, 12), { seed: 6, w: 4, color: "#7f93b8", opacity: 0.32, closed: true, boil: 0, wobble: 2 }); g.pen([[330, 60], [328, 270], [332, 470]], { seed: 7, w: 4, color: "#7f93b8", opacity: 0.32, boil: 0 }); });
  g.push(28, 46, 0.67);
  g.group("ink", () => { HEAD_RUNS.forEach((s, i) => g.pen(s, { seed: 1100 + i * 3, w: 12, color: INK, boil: 0, wobble: 0.8, taper: 0.35 })); ([[[272, 234], [290, 172], [318, 118]], [[318, 118], [338, 164], [348, 220]], [[556, 214], [570, 160], [594, 112]], [[594, 112], [620, 168], [634, 232]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1160 + i, w: 8, color: INK, boil: 0 })); g.hatch(300, 640, 330, { n: 26, len: 40, angle: -1.0, seed: 1250, opacity: 0.3, pw: 3, color: INK }); g.hatch(706, 470, 90, { n: 8, len: 52, angle: -1.0, seed: 1290, opacity: 0.3, pw: 3, color: INK }); });
  head(g, OWN, "dorme", 2, 0, "chiusi");
  g.group("ink", () => { g.pen([[410, 478], [430, 464], [470, 464], [490, 478], [484, 500], [450, 516], [416, 500]], { seed: 1174, w: 9, color: INK, closed: true, boil: 0, wobble: 0.4 }); g.hatch(420, 504, 56, { n: 8, len: 30, angle: -1.0, seed: 1300, opacity: 0.7, pw: 5, color: INK }); g.pen([[450, 514], [436, 546], [404, 562], [366, 562], [336, 546], [322, 520]], { seed: 1175, w: 10, color: INK, boil: 0 }); ([[[450, 514], [466, 544], [496, 564]], [[496, 564], [508, 552], [522, 543]], [[522, 543], [544, 552], [566, 564]], [[566, 564], [574, 542], [582, 522]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1180 + i, w: 10, color: INK, boil: 0, taper: 0.3 })); });
  g.group("paint", () => [220, 680].forEach((x, i) => g.wash(oval(x, 502, 50, 42), "#f08f95", { seed: 1020 + i, alpha: 0.5, dx: 0, dy: 0, shrink: 1, rim: false })));
  g.pop();
  g.group("ink", () => ([[560, 120, 34], [612, 74, 26], [652, 36, 19]] as number[][]).forEach(([x, y, k], i) => { ([[[x, y], [x + k * 0.5, y - 2], [x + k, y]], [[x + k, y], [x + k * 0.5, y + k * 0.5], [x, y + k]], [[x, y + k], [x + k * 0.5, y + k - 2], [x + k + 2, y + k]]] as P[][]).forEach((s, j) => g.pen(s, { seed: 300 + i * 5 + j, w: 7, color: NAVY, boil: 0, taper: 0.2 })); }));
});
// top edge of the footer sheet: repeats every 600
export const bordo = film("bordo", 600, 24, (g) => { const y = (x: number) => 11 + 3.2 * Math.sin((x / 600) * Math.PI * 4) + 1.8 * Math.sin((x / 600) * Math.PI * 14 + 1), p: P[] = Array.from({ length: 151 }, (_, i) => [i * 4, y(i * 4)] as P); g.group("plain", () => { g.touch(0, 0, 600, 24); g.fill([...p, [600, 24], [0, 24]], "#ffffff"); }); g.group("ink", () => { g.touch(0, 0, 600, 24); open(g, [[-4, y(596)], ...p, [604, y(4)]], 3, "#6f86ab"); }); });

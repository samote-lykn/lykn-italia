// LYKYOU, half erased. HB pencil and pan watercolour on a taped sheet; clear outside the sheet.
// Reference: the site's own mascot (design/lykyou-mascotte.svg), control points placed over it, 900x1100 space.
import { Gfx, PENCIL, line, oval, rng, sample, tube, heart, type Ctx, type Env, type P } from "./core";
import { Film } from "./film";

export const INK = "#4b3c4c", FUR = "#ecdcd3", FURSH = "#bfaebf", CREAM = "#fbeee4", LIGHT: P = [-7, -9];
// runs of smooth curve that meet in real corners
export const runs = (...r: P[][]): P[] => r.flatMap((s) => sample(s, false, 4).slice(0, -1));

export const HEAD_RUNS: P[][] = [
  [[226, 246], [250, 168], [276, 92], [306, 26]], [[306, 26], [342, 78], [370, 142], [390, 208]],
  [[390, 208], [450, 203], [512, 208]],
  [[512, 208], [530, 146], [558, 80], [593, 26]], [[593, 26], [630, 88], [656, 168], [678, 246]],
  [[678, 246], [712, 278], [752, 328], [800, 370], [866, 388]],
  [[866, 388], [846, 430], [810, 466], [764, 490]], [[764, 490], [796, 488], [824, 495]],
  [[824, 495], [796, 534], [734, 574]], [[734, 574], [756, 577], [776, 588]],
  [[776, 588], [712, 622], [600, 646], [450, 656], [300, 646], [188, 622], [124, 588]],
  [[124, 588], [146, 577], [168, 574]], [[168, 574], [104, 534], [76, 495]],
  [[76, 495], [106, 488], [138, 490]], [[138, 490], [90, 466], [54, 430], [34, 388]],
  [[34, 388], [100, 370], [148, 328], [188, 278], [226, 246]],
];
export const HEAD = runs(...HEAD_RUNS);
export const HEADSH = runs([[866, 388], [846, 430], [810, 466], [764, 490]], [[764, 490], [824, 495]], [[824, 495], [796, 534], [734, 574]], [[734, 574], [776, 588]], [[776, 588], [712, 622], [600, 646], [450, 656], [300, 646], [188, 622]], [[188, 622], [330, 616], [480, 612], [620, 584], [706, 520], [742, 440], [738, 366], [704, 296]], [[704, 296], [752, 336], [800, 372], [866, 388]]);
export const EAR_L = runs([[272, 232], [290, 172], [318, 118]], [[318, 118], [338, 164], [348, 220]], [[348, 220], [310, 230], [272, 232]]);
export const EAR_R = runs([[556, 214], [570, 160], [594, 112]], [[594, 112], [620, 168], [634, 232]], [[634, 232], [594, 228], [556, 214]]);
export const RUFF = runs([[250, 648], [318, 690], [300, 742]], [[300, 742], [350, 716], [402, 682]], [[402, 682], [424, 730], [448, 776]], [[448, 776], [474, 726], [492, 682]], [[492, 682], [546, 716], [602, 742]], [[602, 742], [588, 690], [650, 648]], [[650, 648], [450, 658], [250, 648]]);

const BODY_L: P[] = [[288, 728], [278, 780], [280, 852], [296, 896], [320, 918]];
const BODY_R: P[] = [[612, 728], [624, 780], [622, 852], [604, 896], [584, 918]];
const ARM_L: P[][] = [[[256, 664], [196, 712], [140, 768], [122, 822], [142, 858], [186, 860], [236, 836], [280, 804]]];
const ARM_R: P[][] = [[[646, 664], [706, 712], [762, 768], [780, 822], [758, 858], [714, 860], [664, 836], [622, 804]]];
const LEG_L: P[][] = [[[320, 918], [314, 980], [322, 1050], [352, 1070], [404, 1068], [428, 1042], [436, 990], [440, 940]], [[322, 978], [376, 988], [434, 974]]];
const LEG_R: P[][] = [[[584, 918], [588, 980], [580, 1050], [548, 1070], [496, 1068], [472, 1042], [464, 990], [460, 940]], [[580, 978], [526, 988], [466, 974]]];
const TAIL: P[][] = [[[166, 722], [142, 692], [122, 676]], [[122, 676], [114, 704], [104, 732]], [[104, 732], [74, 690], [50, 634]], [[50, 634], [22, 706], [12, 780], [34, 868]], [[34, 868], [50, 878], [62, 886]], [[62, 886], [46, 888], [30, 892]], [[30, 892], [82, 946], [158, 974], [240, 966], [312, 936]]];

// ---- the rubbing-out: back-and-forth passes that took his right leg and a bite of the belly
const PASS: P[][] = [[[452, 948], [560, 914], [660, 872]], [[660, 900], [560, 954], [452, 1000]], [[446, 1040], [560, 1000], [676, 948]], [[676, 1000], [580, 1048], [456, 1086]]];
const PASSPTS = PASS.map((p) => sample(p, false, 24));
const rubbed = ([x, y]: P) => { if (y < 846) return false; let d = 1e9; for (const p of PASSPTS) for (const [a, b] of p) d = Math.min(d, Math.hypot(x - a, y - b)); return d < 33 + 6 * Math.sin(x * 0.09 + y * 0.05); };
// a pencil line, cut where the rubber passed: what is left there is the dent and a ghost
const pencil = (g: Gfx, pts: P[], seed: number, w: number, opacity = 0.86, color = INK) => {
  const s = sample(pts, false, 14); let run: P[] = [s[0]], was = rubbed(s[0]), n = 0;
  const flush = () => { if (run.length > 2) { const thin = run.filter((_, i) => i % 7 === 0 || i === run.length - 1); g.pen(thin.length > 1 ? thin : run, { seed: seed + n, w: was ? w * 0.8 : w, opacity: was ? 0.17 : opacity, color, wobble: 0.7, boil: 0, taper: 0.55, retrace: !was }); } n++; };
  for (let i = 1; i < s.length; i++) { const now = rubbed(s[i]); run.push(s[i]); if (now !== was) { flush(); run = [s[i]]; was = now; } }
  flush();
};
export const star = (cx: number, cy: number, r: number, rot = 0): P[] => { const o: P[] = []; for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.52 : r; o.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } return o; };

const drawSheet = (g: Gfx) => {
  const S = runs([[88, 74], [480, 70], [866, 76]], [[866, 76], [871, 520], [868, 976]], [[868, 976], [480, 981], [90, 977]], [[90, 977], [85, 520], [88, 74]]);
  g.group("plain", () => g.fill(S.map(([x, y]) => [x + 9, y + 15] as P), "#17305c", 0.2), { blur: 9 });
  g.group("plain", () => g.fill(S, "#fffdf8"));
  g.group("paint", () => { g.fill(S, "#eadfd0", 0.14); });
  g.group("ink", () => { ([[[88, 74], [480, 70], [866, 76]], [[866, 76], [871, 520], [868, 976]], [[868, 976], [480, 981], [90, 977]], [[90, 977], [85, 520], [88, 74]]] as P[][]).forEach((e, i) => g.pen(e, { seed: 30 + i, w: 1.5, color: "#17305c", opacity: 0.5, wobble: 0.5, boil: 0, taper: 0.3 })); });
};
const drawTape = (g: Gfx) => {
  const T = runs([[392, 42], [480, 38], [570, 44]], [[570, 44], [562, 58], [574, 72], [564, 88], [572, 104]], [[572, 104], [480, 101], [390, 106]], [[390, 106], [399, 90], [388, 74], [398, 58], [392, 42]]);
  g.group("plain", () => g.fill(T.map(([x, y]) => [x + 3, y + 5] as P), "#17305c", 0.16), { blur: 3 });
  g.group("paint", () => { g.fill(T, "#ffce2e", 0.94); g.fill(runs([[400, 74], [480, 71], [564, 75]], [[564, 75], [568, 90], [572, 104]], [[572, 104], [480, 101], [390, 106]], [[390, 106], [398, 92], [400, 74]]), "#e2a51c", 0.26); });
  g.group("ink", () => { g.pen([[392, 42], [480, 38], [570, 44]], { seed: 43, w: 1.3, opacity: 0.5, boil: 0, color: "#17305c" }); g.pen([[572, 104], [480, 101], [390, 106]], { seed: 44, w: 1.5, opacity: 0.55, boil: 0, color: "#17305c" }); });
};

const drawBody = (g: Gfx) => {
  // construction lines a hand leaves under a figure
  g.group("ink", () => {
    g.pen([[450, 640], [448, 800], [452, 930]], { seed: 100, w: 0.9, opacity: 0.3, color: "#7f93b8", boil: 0, retrace: false });
    g.pen(oval(450, 832, 176, 116, 12), { seed: 101, w: 0.9, opacity: 0.26, color: "#7f93b8", closed: true, boil: 0, wobble: 2 });
    g.pen([[110, 838], [280, 800], [450, 792], [620, 800], [790, 838]], { seed: 102, w: 0.8, opacity: 0.22, color: "#7f93b8", boil: 0, retrace: false });
    g.pen([[270, 1076], [450, 1080], [640, 1074]], { seed: 103, w: 0.9, opacity: 0.26, color: "#7f93b8", boil: 0, retrace: false });
  });
  // the wash that got as far as his shoulders before the page went
  g.group("paint", () => {
    g.wash([[262, 672], [330, 660], [570, 660], [640, 672], [688, 712], [660, 742], [618, 730], [606, 772], [560, 758], [520, 800], [470, 780], [420, 812], [380, 768], [330, 790], [292, 744], [240, 762], [206, 726]], FUR, { seed: 110, alpha: 0.85, dx: 0, dy: 0, shrink: 1 });
    g.wash([[300, 668], [600, 668], [596, 722], [500, 742], [400, 742], [306, 722]], FURSH, { seed: 111, alpha: 0.42, dx: 0, dy: 0, shrink: 1, rim: false });
  });
  g.group("ink", () => {
    TAIL.forEach((s, i) => pencil(g, s, 200 + i * 10, 5.2));
    [ARM_L, ARM_R].forEach((A, k) => A.forEach((s, i) => pencil(g, s, 300 + k * 50 + i * 10, 5.4)));
    pencil(g, BODY_L, 400, 5.4); pencil(g, BODY_R, 420, 5.4);
    LEG_L.forEach((s, i) => pencil(g, s, 440 + i * 10, i ? 4 : 5.4)); LEG_R.forEach((s, i) => pencil(g, s, 480 + i * 10, i ? 4 : 5.4));
    g.pen([[414, 934], [452, 938], [496, 936]], { seed: 520, w: 4, color: INK, opacity: 0.17, boil: 0, wobble: 0.6, retrace: false });
    ([[[146, 822], [140, 834], [138, 842]], [[172, 832], [164, 842], [160, 852]], [[754, 822], [760, 834], [762, 842]], [[728, 832], [736, 842], [740, 852]], [[350, 1036], [345, 1048], [344, 1062]], [[382, 1040], [380, 1052], [380, 1064]], [[518, 1040], [520, 1052], [520, 1064]], [[550, 1036], [555, 1048], [556, 1062]]] as P[][]).forEach((s, i) => pencil(g, s, 540 + i * 5, 4.2));
    // tone in hatching where paint never arrived: under the arms, inner leg, underside of the tail
    g.hatch(292, 846, 60, { n: 9, len: 52, angle: -1.0, seed: 600, opacity: 0.34, pw: 1.5, color: INK });
    g.hatch(334, 958, 84, { n: 10, len: 36, angle: -1.0, seed: 620, opacity: 0.3, pw: 1.4, color: INK });
    g.hatch(86, 936, 190, { n: 20, len: 50, angle: -1.0, seed: 640, opacity: 0.32, pw: 1.5, color: INK });
    g.hatch(150, 850, 90, { n: 10, len: 34, angle: -1.0, seed: 660, opacity: 0.28, pw: 1.4, color: INK });
    g.hatch(676, 848, 80, { n: 9, len: 34, angle: -1.0, seed: 680, opacity: 0.28, pw: 1.4, color: INK });
    // LYKN down his side, as on the real one
    const up = (pts: P[]): P[] => pts.map(([x, y]) => [544 + y, 872 - x] as P);
    ([[[0, 0], [0, 17], [0, 34]], [[0, 34], [10, 34], [20, 33]], [[30, 0], [37, 9], [42, 17]], [[56, 0], [49, 9], [42, 17]], [[42, 17], [42, 26], [42, 35]], [[68, 0], [68, 17], [68, 35]], [[90, 0], [79, 10], [69, 18]], [[69, 18], [80, 26], [91, 35]], [[104, 35], [104, 17], [104, 0]], [[104, 0], [114, 17], [124, 35]], [[124, 35], [124, 17], [124, 0]]] as P[][]).forEach((s, i) => pencil(g, up(s), 700 + i * 4, 4.8, 0.86));
  });
  // graphite dragged by the rubber: a grey veil in the direction of the passes, and lifted paper
  g.group("plain", () => PASS.forEach((p) => g.fill(tube(p, 29, 24), "#8f8a9c", 0.13)), { blur: 9, textures: ["pencilTooth"] });
  g.group("ink", () => { const r = rng(77); for (let i = 0; i < 26; i++) { const p = PASSPTS[i % 4], k = Math.floor(r() * (p.length - 14)), o = (r() - 0.5) * 50; g.pen([p[k], p[k + 6], p[k + 13]].map(([x, y]) => [x, y + o] as P), { seed: 800 + i, w: 1.5, opacity: 0.16, color: "#6e6a7c", wobble: 1, boil: 0, retrace: false }); } });
};

const drawHead = (g: Gfx) => {
  g.group("paint", () => g.form(RUFF, "#6b5366", "#43324a", { seed: 900, light: [-4, -6], alpha: 0.96 }));
  g.group("ink", () => { [[[300, 742], [350, 716], [402, 682]], [[402, 682], [424, 730], [448, 776]], [[448, 776], [474, 726], [492, 682]], [[492, 682], [546, 716], [602, 742]], [[250, 648], [316, 690], [300, 742]], [[602, 742], [586, 690], [650, 648]]].forEach((s, i) => g.pen(s as P[], { seed: 910 + i, w: 4.4, color: INK, boil: 0, wobble: 0.6 })); });
  g.group("paint", () => {
    g.fill(HEAD, "#fffdf8", 1);
    g.form(HEAD, FUR, FURSH, { seed: 1000, light: LIGHT, alpha: 0.97 });
    g.wash(HEADSH, "#a994b4", { seed: 1001, alpha: 0.3, dx: 0, dy: 0, shrink: 1, rim: false });
  });
  g.group("paint", () => { // wet in damp: warm brow, cool cheeks, so the fur is not one flat colour
    g.wash([[300, 262], [450, 238], [600, 262], [560, 330], [450, 350], [340, 330]], "#e3bfa8", { seed: 1003, alpha: 0.3, dx: 0, dy: 0, shrink: 1, rim: false });
    g.wash([[96, 400], [180, 360], [214, 430], [170, 470]], "#d5b7ae", { seed: 1004, alpha: 0.32, dx: 0, dy: 0, shrink: 1, rim: false });
  }, { blur: 10 });
  g.group("paint", () => {
    g.form(EAR_L, "#f0a5a8", "#c9778a", { seed: 1010, light: [-4, -5] }); g.form(EAR_R, "#f0a5a8", "#c9778a", { seed: 1011, light: [-4, -5] });
    g.wash([[300, 520], [330, 468], [400, 444], [450, 440], [510, 446], [576, 472], [604, 524], [580, 580], [520, 608], [450, 616], [380, 608], [322, 578]], CREAM, { seed: 1012, alpha: 0.92, dx: 0, dy: 0, shrink: 1 });
  });
  g.group("paint", () => { g.wash(oval(220, 496, 50, 45), "#f08f95", { seed: 1020, alpha: 0.55, dx: 0, dy: 0, shrink: 1 }); g.wash(oval(680, 496, 50, 45), "#f08f95", { seed: 1021, alpha: 0.55, dx: 0, dy: 0, shrink: 1 }); });
  // eyes, both looking down to where his leg was
  const eyeL = oval(304, 408, 63, 68, 12), eyeR = oval(604, 416, 65, 68, 12);
  g.group("paint", () => { g.fill(sample(eyeL, true, 6), "#fffdf8"); g.fill(sample(eyeR, true, 6), "#fffdf8"); g.form(eyeL, "#ffcf55", "#e59a2c", { seed: 1030, light: [4, 9] }); g.form(eyeR, "#a3cde6", "#5b95c0", { seed: 1031, light: [4, 9] }); });
  g.group("paint", () => { g.fill(star(320, 433, 35, 0.12), "#4a3850", 0.96); g.fill(sample(heart(622, 440, 31), true, 4), "#4a3850", 0.96); });
  g.group("plain", () => { g.fill(sample(oval(276, 376, 21, 19), true, 6), "#fffdf8"); g.fill(sample(oval(576, 382, 19, 18), true, 6), "#fffdf8"); g.fill(sample(oval(646, 398, 9, 9), true, 6), "#fffdf8"); g.fill(sample(oval(344, 392, 8, 8), true, 6), "#fffdf8"); });
  g.group("paint", () => g.form([[410, 478], [430, 464], [470, 464], [490, 478], [484, 500], [462, 512], [450, 516], [438, 512], [416, 500]], "#5b4358", "#38293c", { seed: 1040, light: [-3, -4], hi: [434, 476, 9, 5, -14] }));
  // graphite over the paint
  g.group("ink", () => {
    HEAD_RUNS.forEach((s, i) => g.pen(s, { seed: 1100 + i * 3, w: 6, color: INK, opacity: 0.95, boil: 0, wobble: 0.7, taper: 0.45 }));
    ([[[272, 234], [290, 172], [318, 118]], [[318, 118], [338, 164], [348, 220]], [[556, 214], [570, 160], [594, 112]], [[594, 112], [620, 168], [634, 232]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1160 + i, w: 5, color: INK, boil: 0, wobble: 0.5, taper: 0.5 }));
    // the eyelid is one heavy stroke, open at the bottom as on the mascot
    g.pen([[306, 478], [262, 464], [238, 420], [246, 368], [288, 338], [336, 344], [366, 382], [366, 424], [360, 442]], { seed: 1170, w: 6.8, color: INK, boil: 0, wobble: 0.5, taper: 0.4 });
    g.pen([[538, 440], [534, 400], [554, 358], [600, 344], [646, 360], [670, 400], [664, 446], [636, 478], [618, 486]], { seed: 1171, w: 6.8, color: INK, boil: 0, wobble: 0.5, taper: 0.4 });
    // worried brows, inner ends up
    g.pen([[246, 312], [284, 292], [330, 280]], { seed: 1172, w: 5.4, color: INK, boil: 0, wobble: 0.5 }); g.pen([[656, 318], [622, 298], [578, 284]], { seed: 1173, w: 5.4, color: INK, boil: 0, wobble: 0.5 });
    g.pen([[410, 478], [430, 464], [470, 464], [490, 478], [484, 500], [450, 516], [416, 500]], { seed: 1174, w: 2.2, color: INK, closed: true, boil: 0, wobble: 0.4, taper: 0.3 });
    // his mouth: half a smile, half a zigzag
    g.pen([[450, 514], [436, 546], [404, 562], [366, 562], [336, 546], [322, 520]], { seed: 1175, w: 5.8, color: INK, boil: 0, wobble: 0.5, taper: 0.35 }); g.pen([[322, 520], [298, 520], [272, 517]], { seed: 1176, w: 5.6, color: INK, boil: 0, wobble: 0.4, taper: 0.5 });
    ([[[450, 514], [466, 544], [496, 564]], [[496, 564], [508, 552], [522, 543]], [[522, 543], [544, 552], [566, 564]], [[566, 564], [574, 542], [582, 522]], [[582, 522], [606, 520], [630, 517]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1180 + i, w: 5.7, color: INK, boil: 0, wobble: 0.4, taper: 0.3 }));
    ([[[206, 506], [213, 494], [222, 484]], [[236, 512], [243, 501], [250, 492]], [[660, 512], [667, 500], [674, 492]], [[690, 506], [697, 494], [702, 486]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1190 + i, w: 3.4, color: "#d86f7d", opacity: 0.8, boil: 0, wobble: 0.3 }));
    // fur: short strokes that follow the form, only where it turns from the light
    ([[[748, 420], [768, 414], [790, 414]], [[738, 446], [758, 446], [778, 442]], [[716, 542], [734, 542], [752, 536]], [[690, 588], [708, 592], [728, 588]], [[600, 612], [620, 618], [642, 618]], [[118, 408], [136, 414], [150, 424]], [[430, 226], [436, 244], [434, 262]], [[452, 222], [456, 244], [452, 270]], [[474, 226], [474, 242], [470, 258]], [[250, 204], [256, 184], [264, 166]], [[652, 200], [646, 180], [640, 160]], [[664, 226], [656, 206], [650, 188]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1200 + i, w: 2, color: INK, opacity: 0.5, boil: 0, retrace: false }));
    g.hatch(640, 604, 100, { n: 11, len: 34, angle: -1.0, seed: 1230, opacity: 0.26, pw: 1.5, color: INK });
    g.hatch(330, 638, 240, { n: 24, len: 24, angle: -1.0, seed: 1250, opacity: 0.22, pw: 1.4, color: INK });
  });
};

// William's rubber: a two-tone block with a worn corner, in the site's blue sleeve
const drawEraser = (g: Gfx) => {
  g.push(664, 858, 1.0, -0.42);
  const top: P[][] = [[[-6, 6], [80, 0], [206, -2]], [[206, -2], [212, 40], [208, 78]], [[208, 78], [100, 82], [6, 82]], [[6, 82], [-10, 68], [-18, 42], [-6, 6]]];
  const front: P[] = runs([[6, 82], [100, 82], [208, 78]], [[208, 78], [208, 96], [206, 112]], [[206, 112], [110, 117], [18, 114]], [[18, 114], [-6, 104], [-20, 78], [-18, 42]], [[-18, 42], [-10, 68], [6, 82]]);
  g.group("plain", () => g.fill(runs([[-16, 60], [100, 100], [222, 60]], [[222, 60], [226, 100], [214, 128]], [[214, 128], [110, 134], [6, 130]], [[6, 130], [-16, 96], [-16, 60]]), "#17305c", 0.32), { blur: 7 });
  g.group("paint", () => { g.fill(runs(...top), "#ffffff"); g.fill(front, "#ffffff"); g.form(runs(...top), "#fff6ee", "#e5cfd0", { seed: 1400, light: [3, -4] }); g.form(front, "#e6d3d6", "#b7a3b4", { seed: 1401, light: [0, -3] }); });
  g.group("paint", () => { // sleeve
    g.fill(runs([[70, 0], [140, -3], [208, -4]], [[208, -4], [214, 38], [210, 80]], [[210, 80], [140, 83], [68, 84]], [[68, 84], [74, 42], [70, 0]]), "#2c4f8c", 0.97);
    g.fill(runs([[68, 84], [140, 83], [210, 80]], [[210, 80], [210, 98], [208, 115]], [[208, 115], [140, 119], [68, 118]], [[68, 118], [66, 100], [68, 84]]), "#17305c", 0.97);
    g.fill(runs([[76, 5], [140, 2], [202, 1]], [[202, 1], [206, 14], [208, 26]], [[208, 26], [150, 24], [80, 31]], [[80, 31], [78, 18], [76, 5]]), "#7fa3d6", 0.32);
    g.wash([[-16, 50], [-6, 72], [14, 86], [20, 104], [2, 102], [-14, 84]], "#8f8a9c", { seed: 1406, alpha: 0.55, dx: 0, dy: 0, shrink: 1, rim: false }); // graphite on the working corner
  });
  g.group("ink", () => {
    top.forEach((s, i) => g.pen(s, { seed: 1410 + i, w: 3, color: INK, boil: 0, wobble: 0.5, taper: 0.4 }));
    ([[[208, 78], [209, 96], [207, 114]], [[207, 114], [110, 118], [18, 114], [-6, 104], [-20, 78], [-18, 42]], [[70, 0], [74, 42], [68, 84]], [[68, 84], [66, 100], [68, 118]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1420 + i, w: 3, color: INK, boil: 0, wobble: 0.5, taper: 0.4 }));
    ([[[112, 20], [119, 42], [127, 64]], [[127, 64], [133, 48], [140, 32]], [[140, 32], [148, 48], [156, 64]], [[156, 64], [163, 42], [169, 19]]] as P[][]).forEach((s, i) => g.pen(s, { seed: 1440 + i, w: 4.6, color: "#fffdf8", boil: 0, wobble: 0.4, taper: 0.25 }));
  });
  g.pop();
};
// crumbs: short rolled bits, each placed by hand, thickest where the rubber stopped; a few are just dots
const CRUMBS: [number, number, number, number, number][] = [[604, 950, 0.25, 12, 0.5], [632, 962, -0.5, 10, -0.6], [576, 962, 0.9, 9, 0.7], [640, 934, 0.7, 8, 0.5], [548, 948, -0.3, 8, -0.7], [602, 926, 1.9, 7, 0.5], [518, 964, 0.4, 8, 0.6], [662, 952, 0.1, 5, 0.3], [492, 944, 1.2, 5, 0.4], [560, 922, 0.2, 4, 0.2], [688, 966, -0.4, 7, 0.6]];
const drawCrumbs = (g: Gfx) => {
  const C = CRUMBS.map(([x, y, a, l, bow]) => tube(line([x - Math.cos(a) * l, y - Math.sin(a) * l], [x + Math.cos(a) * l, y + Math.sin(a) * l], bow * l), 5, 3.4));
  g.group("plain", () => C.forEach((c) => g.fill(c.map(([x, y]) => [x + 2, y + 5] as P), "#17305c", 0.2)), { blur: 2 });
  g.group("plain", () => C.forEach((c, i) => g.fill(sample(c, true, 4), i % 3 ? "#d3c7d2" : "#f3e6e4")));
  g.group("ink", () => C.forEach((c, i) => g.pen(c, { closed: true, seed: 1500 + i, w: 1.7, color: INK, opacity: 0.8, boil: 0, wobble: 0.3, retrace: false, taper: 0.3 })));
};

export const drawLykyou404 = (ctx: Ctx, _f: number, env: Env) => {
  const g = new Gfx(ctx, env, 0, PENCIL);
  g.push(26, 34, 1, -0.03); drawSheet(g);
  g.push(152, 122, 0.735); drawBody(g); drawHead(g); g.pop();
  drawCrumbs(g); drawEraser(g); drawTape(g);
  g.pop();
};
export const lykyou404: Film = { meta: { title: "LYKYOU 404", W: 1000, H: 1060, fps: 30, bpm: 60, durationFrames: 1 }, assets: { images: {} }, shots: [{ id: "lykyou404", start: 0, end: 1, draw: drawLykyou404 }] };

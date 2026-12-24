// Disegno del ticket ricordo su canvas (spec §49). Misure in unità su 1600 di larghezza: il file finale è 1,5 volte tanto.
import cornice from "../assets/doodle/cornice-forte.webp?url";
import grana from "../assets/doodle/grana.webp?url";
import testa from "../assets/doodle/lykyou-testa.webp?url";
import canta from "../assets/doodle/lykyou-testa-canta.webp?url";
import occhi from "../assets/doodle/lykyou-occhi.webp?url";
import pupille from "../assets/doodle/lykyou-pupille.webp?url";
import palpebre from "../assets/doodle/lykyou-palpebre.webp?url";
import chiusi from "../assets/doodle/lykyou-chiusi.webp?url";
import zampe from "../assets/doodle/lykyou-zampe.webp?url";

export const SCALE = 1.5;
const BLU = "#17305c", CIELO = "#d3edff";
const W = 1600, X = 60, TW = 1480, NX = X + TW - 392.5; // NX: linea tratteggiata tra ticket e talloncino
const SOPRA = 288; // spazio per LYKYOU
const F = (weight, size) => `${weight} ${size}px ${weight === 700 ? 'Mali, "Comic Sans MS", cursive' : "Mitr, system-ui, sans-serif"}`;

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
/** Immagini del ticket. */
export async function loadArt(logo) {
  const src = { cornice, grana, testa, canta, occhi, pupille, palpebre, chiusi, zampe, logo };
  return Object.fromEntries(await Promise.all(Object.entries(src).map(async ([k, s]) => [k, await load(s)])));
}
/** Font per questi testi: solo gli alfabeti che servono (il thailandese pesa). */
export const loadFonts = (text) => Promise.all([700, 400, 300].map((w) => document.fonts.load(F(w, 40), text)));

const parti = (s, granularity) => (Intl.Segmenter ? [...new Intl.Segmenter("th", { granularity }).segment(s)].map((x) => x.segment) : [...s]);
/** A capo: tra le parole; una parola troppo lunga (il thailandese non ha spazi) si divide dove si può. */
function wrap(c, text, max) {
  const lines = [];
  let line = "";
  const add = (piece, sep) => {
    const next = line ? line + sep + piece : piece;
    if (c.measureText(next).width <= max) { line = next; return true; }
    return false;
  };
  for (const word of text.trim().split(/\s+/)) {
    if (add(word, " ")) continue;
    if (c.measureText(word).width <= max) { lines.push(line); line = word; continue; }
    let sep = " ";
    // una parentesi o virgolette aperte restano con quello che segue
    const pezzi = parti(word, "word").reduce((a, b) => (/^[(["“«]$/.test(a.at(-1) || "") ? [...a.slice(0, -1), a.at(-1) + b] : [...a, b]), []);
    for (const bit of pezzi.flatMap((b) => (c.measureText(b).width > max ? parti(b, "grapheme") : [b]))) {
      if (!add(bit, sep)) { if (line) lines.push(line); line = bit; }
      sep = "";
    }
  }
  if (line) lines.push(line);
  return lines;
}
/** Righe di lunghezza simile, senza aumentarne il numero. */
function balance(c, text, max) {
  const n = wrap(c, text, max).length;
  if (n < 2) return wrap(c, text, max);
  // non più stretto della parola più lunga che ci sta, altrimenti la spezzerebbe
  let lo = Math.max(max / 2, ...text.split(/\s+/).map((s) => c.measureText(s).width).filter((w) => w <= max)), hi = max;
  while (hi - lo > 4) { const mid = (lo + hi) / 2; if (wrap(c, text, mid).length <= n) hi = mid; else lo = mid; }
  return wrap(c, text, Math.ceil(hi));
}
const thai = (s) => /[\u0E00-\u0E7F]/.test(s);

/** Impaginazione: non dipende da nome, colore e LYKYOU, così l'anteprima non cambia altezza. */
function layout(c, ev) {
  const left = X + 61, avail = NX - 58 - left;
  let title;
  for (const [size, max] of [[82, 2], [76, 2], [70, 2], [64, 2], [60, 3], [54, 3], [48, 3], [44, 3], [40, 9]]) {
    c.font = F(700, size);
    const lines = balance(c, ev.title, avail);
    if (lines.length <= max) { title = { size, lines, lh: size * (thai(ev.title) ? 1.3 : 1.1) }; break; }
  }
  const cols = ev.cols.map((k) => ({ ...k })), gap = 52, room = avail - gap * (cols.length - 1);
  let vSize = 40;
  for (; ; vSize -= 4) {
    for (const k of cols) { c.font = F(700, vSize); k.nat = Math.max(...[k.value].map((s) => c.measureText(s).width)); c.font = F(300, 26); k.nat = Math.max(k.nat, c.measureText(k.note || "").width, 90) + 1; }
    // chi chiede meno della sua parte prende quello che gli serve, gli altri si dividono il resto
    let free = room, todo = [...cols];
    for (let again = true; again && todo.length;) {
      again = false;
      for (const k of [...todo]) if (k.nat <= free / todo.length) { k.w = k.nat; free -= k.w; todo.splice(todo.indexOf(k), 1); again = true; }
    }
    todo.forEach((k) => (k.w = free / todo.length));
    for (const k of cols) { c.font = F(700, vSize); k.lines = balance(c, k.value, k.w); c.font = F(300, 26); k.notes = k.note ? wrap(c, k.note, k.w) : []; }
    if (vSize <= 28 || Math.max(...cols.map((k) => k.lines.length)) <= 2) break;
  }
  const vLh = vSize * 1.2, rowH = Math.max(...cols.map((k) => 34 + k.lines.length * vLh + k.notes.length * 36));
  const H = Math.max(600, Math.ceil(57 + 42 + 10 + title.lines.length * title.lh + 34 + rowH + 22 + 34 + 46));
  return { left, title, cols, gap, vSize, vLh, rowH, H };
}

/** Altezza totale in unità, con LYKYOU sopra. */
export const FULL_W = W;
export function fullHeight(ev) { return SOPRA + layout(document.createElement("canvas").getContext("2d"), ev).H + 110; }

/**
 * ev: { title, kind, day, month, cols: [{ label, value, note }], warn, credits, owner, site }
 * scale: 1,5 per il file; l'anteprima usa la misura vera sullo schermo, così resta nitida
 * opt: { name, color, lupo: "" | "dorme" | "chiuso" | "aperto" }
 */
export function drawTicket(canvas, ev, art, { name, color, lupo }, scale = SCALE) {
  const c = canvas.getContext("2d");
  const L = layout(c, ev), H = L.H, Y = lupo ? SOPRA : 60, B = Y + H;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round((B + 110) * scale);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.imageSmoothingQuality = "high";
  c.fillStyle = CIELO;
  c.fillRect(0, 0, W, B + 110);

  const text = (s, x, top, weight, size, lh = size * 1.4, align = "left") => {
    c.font = F(weight, size); c.textAlign = align; c.fillStyle = BLU; c.textBaseline = "alphabetic";
    c.fillText(s, x, top + lh / 2 + size * 0.35);
    return top + lh;
  };
  const holes = (p) => { for (const y of [Y, B]) { p.moveTo(NX + 30, y); p.arc(NX, y, 30, 0, Math.PI * 2); } };

  // carta: rettangolo tondo meno i due semicerchi, che sono ritagli veri (R-TCK-13)
  c.save();
  const carta = new Path2D(); carta.rect(X - 10, Y - 10, TW + 20, H + 20); holes(carta);
  c.clip(carta, "evenodd");
  const tondo = new Path2D(), r = 34;
  tondo.moveTo(X + r, Y);
  tondo.arcTo(X + TW, Y, X + TW, B, r); tondo.arcTo(X + TW, B, X, B, r); tondo.arcTo(X, B, X, Y, r); tondo.arcTo(X, Y, X + TW, Y, r);
  tondo.closePath();
  c.save();
  c.clip(tondo);
  c.fillStyle = color; c.fillRect(X, Y, TW, H);
  c.globalCompositeOperation = "screen";
  for (let y = Y; y < B; y += 900) for (let x = X; x < X + TW; x += 900) c.drawImage(art.grana, x, y, 900, 900);
  c.restore();
  // cornice a matita: angoli interi, lati allungati
  const S = 60, I = art.cornice.naturalWidth, M = I - S * 2, x0 = X - 6, y0 = Y - 6, w = TW + 12, h = H + 12;
  const xs = [[0, S, x0, S], [S, M, x0 + S, w - S * 2], [I - S, S, x0 + w - S, S]], ys = [[0, S, y0, S], [S, M, y0 + S, h - S * 2], [I - S, S, y0 + h - S, S]];
  xs.forEach(([sx, sw, dx, dw], i) => ys.forEach(([sy, sh, dy, dh], j) => { if (i !== 1 || j !== 1) c.drawImage(art.cornice, sx, sy, sw, sh, dx, dy, dw, dh); }));
  c.restore();
  c.strokeStyle = BLU; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.arc(NX, Y, 31, 0, Math.PI); c.stroke();
  c.beginPath(); c.arc(NX, B, 31, Math.PI, Math.PI * 2); c.stroke();
  c.lineCap = "butt"; c.setLineDash([12, 8]);
  c.beginPath(); c.moveTo(NX, Y + 42); c.lineTo(NX, B - 38); c.stroke(); c.setLineDash([]);

  // ticket
  let y = text(ev.kind, L.left, Y + 57, 400, 30, 42) + 10;
  for (const line of L.title.lines) y = text(line, L.left, y, 700, L.title.size, L.title.lh);
  text(ev.warn, L.left, B - 80, 400, 24, 34);
  let x = L.left;
  const row = B - 80 - 22 - L.rowH;
  for (const k of L.cols) {
    y = text(k.label, x, row, 300, 24, 34);
    for (const s of k.lines) y = text(s, x, y, 700, L.vSize, L.vLh);
    for (const s of k.notes) y = text(s, x, y, 300, 26, 36);
    x += k.w + L.gap;
  }

  // talloncino
  const sx = NX + 42, sw = X + TW - 45 - sx;
  y = text(ev.day, sx, Y + 57, 700, 150, 143);
  y = text(ev.month, sx, y, 700, 44, 46) + 32;
  y = text(ev.owner, sx, y, 300, 24, 34);
  const who = fitName(c, name, sw);
  for (const s of who.lines) y = text(s, sx, y, 700, who.size, who.size * (thai(name) ? 1.35 : 1.12));
  c.drawImage(art.logo, sx, B - 49 - 74, 74, 74);
  text(ev.site, sx + 88, B - 49 - 74, 700, 30, 74);

  // sotto il ticket
  text(ev.credits, X + 8, B + 22, 300, 23, 32);
  text(ev.warn, X + TW - 8, B + 22, 300, 23, 32, "right");

  if (lupo) {
    const lw = 350, lh = (lw * 712) / 900, lx = 1172, aperto = lupo === "aperto", ly = Y - 254 + (aperto ? 3 : 0);
    const put = (img, dy = 0) => c.drawImage(img, lx, ly + dy, lw, lh);
    c.save();
    c.beginPath(); c.rect(lx - 20, ly - 60, lw + 40, lh * 0.907 + 60); c.clip();
    put(aperto ? art.canta : art.testa);
    if (lupo === "dorme") put(art.chiusi);
    else for (const i of [art.occhi, art.pupille, art.palpebre]) put(i, aperto ? -lh * 0.053 : 0);
    c.restore();
    put(art.zampe);
  }
}
/** Nome: si rimpicciolisce senza spezzare le parole; solo se diventerebbe illeggibile una parola va su due righe (R-TCK-3). */
function fitName(c, name, max) {
  const words = name.split(/\s+/);
  for (const [size, split] of [...[54, 50, 46, 42, 38, 34, 30].map((n) => [n, false]), ...[36, 32, 28, 24, 20, 16].map((n) => [n, true])]) {
    c.font = F(700, size);
    if (!split && words.some((s) => c.measureText(s).width > max)) continue;
    const lines = wrap(c, name, max);
    if (lines.length <= 2) return { size, lines };
  }
  return { size: 12, lines: [name] };
}

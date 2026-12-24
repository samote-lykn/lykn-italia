// Macchie di acquerello ripetibili, sempre uguali (stesso seme). Uso: node design/doodle/grana.mjs
import sharp from "sharp";
const N = 320; let s = 4711; const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const noise = (c) => { const g = Array.from({ length: c * c }, rnd), at = (x, y) => g[((y + c) % c) * c + ((x + c) % c)], f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => { const u = (x / N) * c, v = (y / N) * c, i = Math.floor(u), j = Math.floor(v), a = f(u - i), b = f(v - j); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
const o = [[4, 0.4], [7, 0.33], [15, 0.19], [32, 0.08]].map(([c, w]) => [noise(c), w]);
const px = Buffer.alloc(N * N * 4);
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  let v = 0; for (const [n, w] of o) v += n(x, y) * w;
  const e = Math.exp(-(((v - 0.55) / 0.018) ** 2)) * 5; // bordo dove il colore si e' asciugato
  const k = (v - 0.5) * 2, i = (y * N + x) * 4;
  px.set([255, 255, 255], i); px[i + 3] = Math.round(Math.max(0, 0.2 - k) * 95 + e * 2); // solo schiarite: le ombre sembravano nere
}
await sharp(px, { raw: { width: N, height: N, channels: 4 } }).webp({ quality: 60, alphaQuality: 100, effort: 6 }).toFile("src/assets/doodle/grana.webp");

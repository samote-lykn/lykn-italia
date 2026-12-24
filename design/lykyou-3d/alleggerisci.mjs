// Versione leggera di LYKYOU per il suo mondo (spec §51, R-MON-20): stessi vertici di lykyou.dat, meno triangoli.
// Uso: npm i meshoptimizer (fuori dal progetto), poi: node alleggerisci.mjs lykyou.dat lykyou-leggero.dat [triangoli]
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const { MeshoptSimplifier: M } = await import(pathToFileURL(createRequire(process.cwd() + "/").resolve("meshoptimizer")));
const [da, a, quanti = "24000"] = process.argv.slice(2);
await M.ready;
const b = gunzipSync(readFileSync(da)), d = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const [n, ni] = new Uint32Array(d, 0, 2);
let o = 8;
const q = new Int16Array(d, o, n * 3); o += Math.ceil(n * 6 / 4) * 4;
const nr = new Int8Array(d, o, n * 4); o += n * 4;
const os = new Uint8Array(d, o, n * 4); o += n * 4;
const ix = new Uint32Array(new Uint16Array(d, o, ni));
const P = Float32Array.from(q, (v) => v / 32767 * 12);
// normali, contorno e materiale contano: i colori non si devono mescolare
const A = new Float32Array(n * 5);
for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) A[i * 5 + k] = nr[i * 4 + k] / 127; A[i * 5 + 4] = os[i * 4 + 3]; }
const [r, err] = M.simplifyWithAttributes(ix, P, 3, A, 5, [.25, .25, .25, .2, 1], null, Number(quanti) * 3, .02, []);
const out = Buffer.from(new Uint16Array(r).buffer);
writeFileSync(a, gzipSync(out, { level: 9 }));
console.log(`triangoli ${ni / 3} -> ${r.length / 3}, errore ${err.toFixed(4)}, ${(gzipSync(out, { level: 9 }).length / 1024).toFixed(0)} KB`);

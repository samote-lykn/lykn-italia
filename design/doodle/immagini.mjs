// Dai PNG grandi alle immagini leggere del sito. Uso: node design/doodle/immagini.mjs <cartella dei PNG>
import sharp from "sharp";
const d = process.argv[2] + "/", A = "src/assets/doodle/", P = "public/img/doodle/";
const a = (f, n, width, quality = 82) => sharp(d + f + ".png").resize({ width }).webp({ quality, alphaQuality: 85, effort: 6 }).toFile(A + n + ".webp");
const p = (f, n) => sharp(d + f + ".png").resize({ width: 400 }).webp({ quality: 78, alphaQuality: 80, effort: 6 }).toFile(P + n + ".webp");
// su fondo bianco: stanno sempre su una scheda bianca e così pesano sei volte meno
const b = (f, n, width, quality) => sharp(d + f + ".png").flatten({ background: "#fff" }).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(P + n + ".webp");
await Promise.all([
  ...[["stTesta", "testa"], ["stCanta", "testa-canta"], ["stOcchi", "occhi"], ["stPupille", "pupille"], ["stPalpebre", "palpebre"], ["stChiusi", "chiusi"], ["stZampe", "zampe"]].map(([f, n]) => a(f, "lykyou-" + n, 480)),
  a("corniceForte", "cornice-forte", 720, 60), a("corniceLeggera", "cornice-leggera", 720, 60),
  ...[["cornicePiccola", "piccola"], ["corniceCampo", "campo"], ["corniceNo", "no"], ["corniceSi", "si"]].map(([f, n]) => a(f, "cornice-" + n, 220, 70)),
  a("stella", "stella", 72), a("retro", "retro", 260, 72), a("bordo", "bordo", 600, 80), a("calendario", "calendario", 280), a("busta", "busta", 360),
  ...["Lykyou", "Nut", "Hong", "Tui", "William", "Lego"].map((n) => b("m" + n, "membro-" + n.toLowerCase(), 400, 62)), b("vuoto", "vuoto", 560, 70),
  p("gMemory", "gioco-memory"), p("gQuiz", "gioco-quiz"), p("gPersona", "gioco-persona"), p("gConcept", "gioco-concept"),
]);

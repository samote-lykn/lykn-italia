// From the big PNGs to the site's light images. Usage: node design/doodle/images.mjs <PNG folder>
import sharp from "sharp";
const d = process.argv[2] + "/", A = "src/assets/doodle/", P = "public/img/doodle/";
const a = (f, n, width, quality = 82) => sharp(d + f + ".png").resize({ width }).webp({ quality, alphaQuality: 85, effort: 6 }).toFile(A + n + ".webp");
const p = (f, n) => sharp(d + f + ".png").resize({ width: 400 }).webp({ quality: 78, alphaQuality: 80, effort: 6 }).toFile(P + n + ".webp");
// on white: they always sit on a white card, and this way they weigh six times less
const b = (f, n, width, quality) => sharp(d + f + ".png").flatten({ background: "#fff" }).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(P + n + ".webp");
await Promise.all([
  ...[["stHead", "head"], ["stSinging", "head-singing"], ["stEyes", "eyes"], ["stPupils", "pupils"], ["stLids", "lids"], ["stShut", "shut"], ["stPaws", "paws"]].map(([f, n]) => a(f, "lykyou-" + n, 480)),
  a("frameStrong", "frame-strong", 720, 60), a("frameLight", "frame-light", 720, 60),
  ...[["frameSmall", "small"], ["frameField", "field"], ["frameNo", "no"], ["frameOk", "ok"]].map(([f, n]) => a(f, "frame-" + n, 220, 70)),
  a("starSticker", "star", 72), a("cardBack", "back", 260, 72), a("edge", "edge", 600, 80), a("calendar", "calendar", 280), a("envelope", "envelope", 360),
  ...["Lykyou", "Nut", "Hong", "Tui", "William", "Lego"].map((n) => b("m" + n, "member-" + n.toLowerCase(), 400, 62)), b("emptyBox", "empty", 560, 70),
  p("gMemory", "game-memory"), p("gQuiz", "game-quiz"), p("gPersona", "game-persona"), p("gConcept", "game-concept"),
]);

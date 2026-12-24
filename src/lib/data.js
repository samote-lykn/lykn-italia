// Dati letti DURANTE LA BUILD (in Node, non nel browser) tramite l'API REST di Firestore.
// Le collezioni pubbliche sono leggibili senza chiavi segrete (vedi firestore.rules).
import { CONFIG, DEMO_MODE } from "../../site.config.mjs";
import { DEMO } from "./demo.js";
import { slugify, eventSlug } from "./util.js";
import { SITE_SECTIONS, isOn } from "./sections.js";
import { appCheckHeaders } from "./appcheck-rest.js";

const API = `https://firestore.googleapis.com/v1/projects/${CONFIG.firebase.projectId}/databases/(default)/documents`;

function parseValue(v) {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return new Date(v.timestampValue);
  if ("nullValue" in v) return null;
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, parseValue(x)]));
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(parseValue);
  return null;
}
const parseDoc = (d) => ({
  id: d.name.split("/").pop(),
  ...(d.createTime && { createdAt: new Date(d.createTime) }), // §42 R-DIA-10: quando è stato aggiunto (il campo createdAt, se c'è, vince: §43 R-AGG-10)
  ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, parseValue(v)])),
});

async function fetchCollection(col) {
  const out = [];
  let token = "";
  do {
    const url = `${API}/${col}?pageSize=300&key=${CONFIG.firebase.apiKey}${token ? `&pageToken=${token}` : ""}`;
    const res = await fetch(url, { headers: await appCheckHeaders(CONFIG.firebase) });
    // §28 R-SEZ-4: le raccolte di una sezione spenta non si leggono dall'esterno: per il sito sono vuote
    if (res.status === 403) return [];
    if (!res.ok) throw new Error(`Firestore ${col}: HTTP ${res.status} ${await res.text()}`);
    const json = await res.json();
    out.push(...(json.documents || []).map(parseDoc));
    token = json.nextPageToken || "";
  } while (token);
  return out;
}

const cache = new Map();
const raw = (col) => (DEMO_MODE ? Promise.resolve(structuredClone(DEMO[col] || [])) : fetchCollection(col));
// §28 R-SEZ-2: i contenuti di una sezione spenta non compaiono da nessuna parte (anche in demo)
const SECTION_OF_COL = Object.fromEntries(SITE_SECTIONS.flatMap((s) => s.cols.map((c) => [c, s.key])));
function load(col) {
  if (!cache.has(col)) {
    const key = SECTION_OF_COL[col];
    cache.set(col, key
      ? load("settings").then((all) => (isOn(all.find((s) => s.id === "site"), key) ? raw(col) : []))
      : raw(col));
  }
  return cache.get(col);
}

/** Garantisce uno slug unico per ogni documento (per i dati creati prima della v1.1). */
function withSlugs(items, make) {
  const seen = new Set();
  return items.map((x) => {
    let s = x.slug || make(x) || x.id;
    let n = 2;
    while (seen.has(s)) s = `${x.slug || make(x)}-${n++}`;
    seen.add(s);
    return { ...x, slug: s };
  });
}
const by = (k, dir = 1) => (a, b) => ((a[k] > b[k]) - (a[k] < b[k])) * dir;

export async function getSettings() {
  return (await load("settings")).find((s) => s.id === "site") || {};
}
export async function getEvents() {
  return withSlugs((await load("events")).filter((e) => e.date), eventSlug).sort(by("date"));
}
export async function getVideos() {
  return (await load("videos")).sort(by("date", -1));
}
export async function getPosts() {
  return withSlugs(await load("posts"), (p) => slugify(p.title)).sort(by("date", -1));
}
export async function getReleases() {
  return withSlugs(await load("releases"), (r) => slugify(r.title)).sort(by("date", -1));
}
export async function getPages() {
  return withSlugs(await load("pages"), (p) => slugify(p.title)).sort(by("order"));
}
export async function getTimeline() {
  return (await load("timeline")).filter((t) => t.date).sort(by("date"));
}
export async function getAwards() {
  return (await load("awards")).sort((a, b) => (b.year || 0) - (a.year || 0) || (a.result === "won" ? -1 : 1));
}
/** Cinema (spec §27.1): dal più recente. */
export async function getScreen() {
  return (await load("screen")).filter((x) => x.date && (x.cast || []).length).sort(by("date", -1));
}
/** Photocard (spec §27.2): edizioni dalla più recente. */
export async function getPhotocards() {
  return (await load("photocards")).sort((a, b) => (b.year || 0) - (a.year || 0) || String(a.title).localeCompare(String(b.title)));
}
/** Giochi (spec §38): foto del Memory, domande del quiz e del test "Che membro sei?". */
export async function getGames() {
  const [memory, quiz, persona] = await Promise.all([load("memory"), load("quiz"), load("persona")]);
  return { memory: memory.filter((m) => m.imageUrl && m.person), quiz, persona: persona.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)) };
}
export async function getMeta() {
  return (await load("settings")).find((s) => s.id === "meta") || {};
}

/** Inizio di oggi, ora italiana (la build gira con TZ=Europe/Rome). */
export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

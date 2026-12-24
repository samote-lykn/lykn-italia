// Anteprima del pannello admin in modalità demo: un finto Firebase in memoria con i dati di esempio.
// Serve solo a vedere e provare il pannello prima di configurare Firebase: niente viene salvato,
// ricaricando la pagina tutto torna com'era.
import { DEMO } from "../lib/demo.js";

const TS = (d) => ({ toDate: () => new Date(d), toMillis: () => +new Date(d), __ts: true });
const wrap = (v) => (v instanceof Date ? TS(v) : v);
const unwrap = (v) => (v && v.__ts ? v.toDate() : v);

// ---- dati di partenza ----
const store = {};
const put = (col, id, data) => ((store[col] ||= new Map()).set(id, Object.fromEntries(Object.entries(data).map(([k, v]) => [k, wrap(v)]))));
for (const [col, rows] of Object.entries(DEMO)) if (Array.isArray(rows)) rows.forEach((r, i) => { const { id = `${col}${i}`, ...rest } = r; put(col, id, rest); });
const ago = (h) => new Date(Date.now() - h * 3600e3);
[
  ["c1", { target: "guestbook", name: "Luca", country: "IT", to: "lykn", text: "Concerto pazzesco sabato! Ancora non ci credo di avervi visti dal vivo.", createdAt: ago(2), approved: false }],
  ["c2", { target: "guestbook", name: "", country: "TH", to: "nut", text: "Your voice in this song made me cry, thank you.", createdAt: ago(5), approved: false }],
  ["c3", { target: "event:e6", name: "Giulia", country: "IT", text: "Ci sarò! Qualcuno parte da Milano?", createdAt: ago(9), approved: false }],
  ["c4", { target: "guestbook", name: "Mai", country: "PH", to: "hong", text: "Happy birthday Hong! 💙", createdAt: ago(30), approved: true }],
  ["c5", { target: "guestbook", name: "Sofia", country: "IT", to: "lykn", text: "Ogni mattina vi ascolto mentre vado a scuola.", createdAt: ago(50), approved: true }],
  ["c6", { target: "guestbook", name: "", text: "LYKNYOU forever ✨", createdAt: ago(80), approved: true }],
].forEach(([id, d]) => put("comments", id, d));
put("stats", "countries", { IT: 1, PH: 1 });

// ---- Firestore (solo le funzioni usate dal pannello) ----
let n = 0;
const snapOf = (col, id) => {
  const d = store[col]?.get(id);
  return { id, exists: () => !!d, data: () => (d ? { ...d } : undefined) };
};
const apply = (cur = {}, data) => {
  const out = { ...cur };
  for (const [k, v] of Object.entries(data)) out[k] = v && v.__inc !== undefined ? (Number(out[k]) || 0) + v.__inc : wrap(v);
  return out;
};
const cmp = (a, b) => { a = unwrap(a); b = unwrap(b); return a < b ? -1 : a > b ? 1 : 0; };
const write = {
  set: (ref, data, opt) => (store[ref.col] ||= new Map()).set(ref.id, apply(opt?.merge ? store[ref.col]?.get(ref.id) : {}, data)),
  update: (ref, data) => store[ref.col].set(ref.id, apply(store[ref.col].get(ref.id), data)),
  delete: (ref) => store[ref.col]?.delete(ref.id),
};

export const fs = {
  collection: (_db, col) => ({ col }),
  // doc(db, "col", id) oppure doc(collection(db, "col")) con id automatico
  doc: (a, col, id) => (col === undefined && a?.col ? { col: a.col, id: `new${++n}` } : { col, id }),
  where: (f, op, v) => ({ where: [f, op, v] }),
  orderBy: (f, dir = "asc") => ({ orderBy: [f, dir] }),
  limit: (n) => ({ limit: n }),
  query: (ref, ...cons) => ({ col: ref.col, cons }),
  async getDocs(q) {
    let rows = [...(store[q.col] || new Map()).entries()];
    for (const c of q.cons || []) {
      if (c.where) rows = rows.filter(([, d]) => unwrap(d[c.where[0]]) === c.where[2]);
      if (c.orderBy) rows.sort(([, a], [, b]) => cmp(a[c.orderBy[0]], b[c.orderBy[0]]) * (c.orderBy[1] === "desc" ? -1 : 1));
      if (c.limit) rows = rows.slice(0, c.limit);
    }
    const docs = rows.map(([id]) => snapOf(q.col, id));
    return { docs, size: docs.length };
  },
  getDoc: async (ref) => snapOf(ref.col, ref.id),
  setDoc: async (ref, data, opt) => write.set(ref, data, opt),
  updateDoc: async (ref, data) => write.update(ref, data),
  deleteDoc: async (ref) => write.delete(ref),
  addDoc: async (ref, data) => { const id = `new${++n}`; write.set({ col: ref.col, id }, data); return { id }; },
  writeBatch: () => {
    const ops = [];
    return {
      set: (r, d, o) => ops.push(() => write.set(r, d, o)),
      update: (r, d) => ops.push(() => write.update(r, d)),
      delete: (r) => ops.push(() => write.delete(r)),
      commit: async () => ops.forEach((f) => f()),
    };
  },
  increment: (v) => ({ __inc: v }),
  serverTimestamp: () => new Date(),
  deleteField: () => undefined,
  Timestamp: { fromDate: (d) => TS(d) },
};

// ---- Auth: già dentro come admin di prova ----
const user = { email: "anteprima@demo", uid: "UID-DI-PROVA" };
let listener = null;
export const au = {
  onAuthStateChanged: (_a, cb) => { listener = cb; setTimeout(() => cb(user)); },
  signInWithEmailAndPassword: async () => listener?.(user),
  signOut: async () => listener?.(null),
};

export const fakeFirebase = () => ({ fs, au, db: {}, auth: {} });

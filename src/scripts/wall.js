// Mosaico dei messaggi LYKNYOU (spec §21.3–21.4).
// Legge 50 messaggi approvati della bacheca alla volta (i più recenti prima), li sparge come foglietti
// colorati secondo il destinatario e li apre ingranditi in una finestra con le frecce ‹ ›.
import { DEMO_MODE } from "../../site.config.mjs";
import { firebase } from "./firebase.js";
import { reduceMotion } from "./effetti.js";
import { T, pageLang, LOCALE, countryLabel } from "../lib/i18n.js";
import { esc } from "../lib/util.js";
import { GROUP, RECIPIENTS_DOC, tintOf } from "../lib/recipients.js";

const PAGE = 50;
const box = document.querySelector("[data-wall]");
if (box) init(box);

async function init(box) {
  const lang = pageLang();
  const t = T(lang);
  const fmt = new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", year: "numeric" });
  const list = box.querySelector(".notes");
  const moreBtn = box.querySelector("[data-more]");
  const endMsg = box.querySelector("[data-end]");
  const dlg = box.querySelector("dialog");
  const latest = document.querySelector("[data-latest]"); // ultimi 4 messaggi, sopra il modulo

  // ---- Destinatari: elenco di partenza dalla build, poi quello vero dal database (R-LY-11) ----
  let recipients = JSON.parse(box.dataset.recipients || "[]");
  const byId = () => Object.fromEntries(recipients.map((r) => [r.id, r]));
  let rmap = byId();
  if (!DEMO_MODE) {
    try {
      const { fs, db } = await firebase();
      const snap = await fs.getDoc(fs.doc(db, ...RECIPIENTS_DOC));
      if (snap.exists() && Array.isArray(snap.data().items)) {
        recipients = snap.data().items;
        rmap = byId();
        // aggiorna anche la tendina "A" del modulo
        document.querySelectorAll("select[data-recipients]").forEach((sel) => {
          sel.innerHTML = recipients.filter((r) => !r.hidden).map((r, i) => `<option value="${esc(r.id)}"${i ? "" : " selected"}>${esc(r.name)}</option>`).join("");
        });
      }
    } catch (err) {
      console.warn("Destinatari non disponibili:", err);
    }
  }
  const toOf = (m) => rmap[m.to || GROUP] || { id: m.to, name: m.to || "LYKN", color: "" };
  const fromOf = (m) => m.name || t("c.anon");

  // ---- Caricamento a pagine da 50 (R-LY-6) ----
  const messages = [];
  let cursor = null, done = false, loading = false;
  const demo = DEMO_MODE ? demoMessages() : null;

  async function loadMore() {
    if (loading || done) return;
    loading = true;
    moreBtn.disabled = true;
    try {
      let batch;
      if (demo) {
        batch = demo.slice(messages.length, messages.length + PAGE);
        done = messages.length + batch.length >= demo.length;
      } else {
        const { fs, db } = await firebase();
        const q = [fs.collection(db, "comments"), fs.where("target", "==", "guestbook"), fs.where("approved", "==", true), fs.orderBy("createdAt", "desc")];
        const snap = await fs.getDocs(fs.query(...q, ...(cursor ? [fs.startAfter(cursor)] : []), fs.limit(PAGE)));
        cursor = snap.docs.at(-1) || cursor;
        batch = snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.() }));
        done = snap.size < PAGE;
      }
      if (!messages.length) list.innerHTML = "";
      const start = messages.length;
      messages.push(...batch);
      list.insertAdjacentHTML("beforeend", batch.map((m, i) => noteHtml(m, start + i, i)).join(""));
      if (!messages.length) list.innerHTML = `<li class="note-empty muted">${t("c.empty")}</li>`;
      if (latest && start === 0) {
        latest.innerHTML = messages.slice(0, 4).map((m, i) => noteHtml(m, i, i)).join("");
        latest.closest("[data-latest-box]").hidden = !messages.length;
      }
    } catch (err) {
      console.error(err);
      if (!messages.length) list.innerHTML = `<li class="note-empty muted">${t("c.loadFail")}</li>`;
      done = true;
    } finally {
      loading = false;
      moreBtn.disabled = false;
      moreBtn.hidden = done;
      endMsg.hidden = !(done && messages.length > PAGE);
    }
  }

  // Foglietto: rotazione e larghezza "casuali" ma stabili (dipendono dal messaggio, non cambiano a ogni caricamento).
  function noteHtml(m, index, inBatch) {
    const to = toOf(m);
    const h = hash(m.id || String(index));
    const rot = ((h % 31) - 15) / 10; // da -1,5° a +1,5°
    const size = ["s", "m", "l"][(h >> 3) % 3];
    const text = m.text.length > 120 ? m.text.slice(0, 118).trimEnd() + "…" : m.text;
    const tint = tintOf(to);
    const style = `--rot:${rot}deg;--d:${reduceMotion ? 0 : inBatch * 35}ms${tint ? `;--tint:${tint}` : ""}`;
    return `<li class="note-wrap ${size}"><button type="button" class="note${tint ? "" : " gruppo"}" data-i="${index}" style="${style}">
      <span class="note-to"><span class="k">${t("w.to")}</span> ${esc(to.name)}</span>
      <span class="note-text">${esc(text)}</span>
      <span class="note-from"><span class="k">${t("w.from")}</span> ${esc(fromOf(m))}${m.country ? ` <span class="flag">${esc(countryLabel(m.country, lang).split(" ")[0])}</span>` : ""}</span>
    </button></li>`;
  }

  // ---- Messaggio ingrandito (R-LY-7, D38) ----
  let cur = -1, opener = null;
  const big = dlg.querySelector(".note-big");
  function show(i) {
    cur = i;
    const m = messages[i], to = toOf(m), tint = tintOf(to);
    big.classList.toggle("gruppo", !tint);
    big.style.setProperty("--tint", tint || "var(--sole)");
    dlg.querySelector(".note-to").innerHTML = `<span class="k">${t("w.to")}</span> ${esc(to.name)}`;
    dlg.querySelector(".note-text").textContent = m.text;
    dlg.querySelector(".note-from").innerHTML = `<span class="k">${t("w.from")}</span> ${esc(fromOf(m))}`;
    dlg.querySelector(".note-meta").textContent = [m.country && countryLabel(m.country, lang), m.createdAt && fmt.format(m.createdAt)].filter(Boolean).join(" · ");
    dlg.querySelector("[data-pos]").textContent = t("w.count", { i: i + 1, n: done ? messages.length : `${messages.length}+` });
    dlg.querySelector("[data-prev]").disabled = i === 0;
    dlg.querySelector("[data-next]").disabled = done && i === messages.length - 1;
  }
  async function step(d) {
    let i = cur + d;
    if (i >= messages.length && !done) await loadMore();
    if (i < 0 || i >= messages.length) return;
    show(i);
  }
  let fromLatest = false;
  const openNote = (e) => {
    const b = e.target.closest(".note");
    if (!b) return;
    opener = b;
    fromLatest = !!latest?.contains(b);
    show(+b.dataset.i);
    dlg.showModal();
  };
  list.addEventListener("click", openNote);
  latest?.addEventListener("click", openNote);
  dlg.querySelector("[data-prev]").onclick = () => step(-1);
  dlg.querySelector("[data-next]").onclick = () => step(1);
  dlg.querySelector("[data-close]").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // clic fuori dal messaggio
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });
  dlg.addEventListener("close", () => {
    // riporta il fuoco sul foglietto del messaggio che si stava leggendo
    ((fromLatest ? latest : list).querySelector(`.note[data-i="${cur}"]`) || opener)?.focus({ preventScroll: false });
  });

  // ---- Altri messaggi: in automatico arrivati in fondo, oppure col pulsante ----
  moreBtn.onclick = () => loadMore();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) loadMore(); }, { rootMargin: "200px 0px" }).observe(moreBtn.parentElement);
  }
  await loadMore();
}

function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Modalità demo: 68 messaggi di esempio, così si vedono anche il caricamento a pagine e le frecce.
function demoMessages() {
  const to = ["lykn", "lykn", "nut", "hong", "tui", "william", "lego"];
  const names = ["Luca", "", "Mai", "Giulia", "Ploy", "Sofia", "", "Ana", "Marco", "Nina", "Kaew", "Elena"];
  const cc = ["IT", "TH", "TH", "IT", "PH", "IT", "", "BR", "IT", "ID", "TH", "ES"];
  const texts = [
    "Concerto pazzesco sabato! Ancora non ci credo di avervi visti dal vivo.",
    "Quando venite in Italia? Vi aspettiamo a Milano!",
    "La tua voce in questa canzone mi ha fatto piangere, grazie.",
    "Ciao da Torino 💙",
    "Love you so much, thank you for your music!",
    "Ogni mattina vi ascolto mentre vado a scuola. Grazie per tutta l'energia che ci date, davvero.",
    "LYKNYOU forever ✨",
    "Il fan meeting è stato il giorno più bello dell'anno. Il tuo sorriso quando hai letto il nostro striscione… indimenticabile.",
    "Buon compleanno! Ti auguro un anno pieno di musica.",
    "Ho imparato il thai per capire i vostri testi, piano piano ci arrivo!",
  ];
  const now = Date.now();
  return Array.from({ length: 68 }, (_, i) => ({
    id: `demo${i}`, to: to[i % to.length], name: names[i % names.length], country: cc[i % cc.length] || undefined,
    text: texts[i % texts.length], createdAt: new Date(now - i * 7 * 3600e3),
  }));
}

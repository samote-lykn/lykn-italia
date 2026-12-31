// JavaScript of the public site: menu, cookie notice, players after consent, anonymous comments.
import { DEMO_MODE } from "../../site.config.mjs";
import { firebase } from "./firebase.js";
import { swapText } from "./effects.js";
import { isNewEvent } from "./visit.js";
import { T, pageLang, LOCALE, countryLabel } from "../lib/i18n.js";
import "./scroll-help.js";
const LINK_RE = /https?:\/\/|www\./i; // §39 R-BOT-5

const lang = pageLang();
const t = T(lang);

const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", year: "numeric" });

// ---------- Menu (§26): "Link" dropdown on PC, "Link" and "Altro" boxes above the dock on iPad and phone ----------
// Only one submenu open at a time; it closes with Esc, a click outside or by choosing an entry.
const subBtns = [...document.querySelectorAll("[data-sub]")];
let openBtn = null;
function closeSub(focus = false) {
  if (!openBtn) return;
  const b = openBtn;
  document.getElementById(b.dataset.sub).hidden = true;
  b.setAttribute("aria-expanded", "false");
  openBtn = null;
  if (focus) b.focus();
}
function openSub(b) {
  closeSub();
  const box = document.getElementById(b.dataset.sub);
  box.hidden = false;
  b.setAttribute("aria-expanded", "true");
  openBtn = b;
  if (box.classList.contains("pop")) {
    // the box sits above the dock button, without leaving the screen
    const r = b.getBoundingClientRect(), w = box.offsetWidth;
    box.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px";
  }
}
subBtns.forEach((b) => b.addEventListener("click", (e) => {
  e.stopPropagation();
  openBtn === b ? closeSub() : openSub(b);
}));
document.addEventListener("click", (e) => { if (openBtn && !e.target.closest(".sub")) closeSub(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && openBtn) closeSub(true); });
document.addEventListener("focusin", (e) => { if (openBtn && !e.target.closest(".sub") && e.target !== openBtn) closeSub(); });
addEventListener("resize", () => closeSub());

// ---------- Rows of cards that scroll sideways: fade at the edges where there is more to see ----------
document.querySelectorAll(".x-fade").forEach((row) => {
  const sync = () => {
    const max = row.scrollWidth - row.clientWidth;
    row.style.setProperty("--fl", row.scrollLeft > 2 ? "32px" : "0px");
    row.style.setProperty("--fr", row.scrollLeft < max - 2 ? "32px" : "0px");
  };
  row.addEventListener("scroll", sync, { passive: true });
  new ResizeObserver(sync).observe(row);
  sync();
});

// ---------- Technical cookie notice (§26.3) ----------
const ck = document.querySelector("[data-cookie]");
if (ck && !store.get("cookieOk", false)) {
  ck.hidden = false;
  document.body.classList.add("has-ck");
  ck.querySelector("[data-cookie-ok]").addEventListener("click", () => {
    store.set("cookieOk", true);
    ck.hidden = true;
    document.body.classList.remove("has-ck");
  });
}

// ---------- Language switcher (R-I18N-2/3): remembers the choice and keeps the page filters ----------
document.querySelectorAll("[data-lang-switch]").forEach((a) => a.addEventListener("click", () => {
  try { localStorage.setItem("lang", a.dataset.langSwitch); } catch {}
  a.href = a.href.split(/[?#]/)[0] + location.search + location.hash;
}));

// ---------- External players: loaded only after consent ----------
function loadEmbed(el) {
  const f = document.createElement("iframe");
  f.src = el.dataset.src;
  f.title = el.dataset.title || "";
  f.loading = "lazy";
  f.allow = "autoplay; encrypted-media; picture-in-picture; clipboard-write";
  f.allowFullscreen = true;
  el.replaceChildren(f);
  el.classList.remove("consent");
}
if (store.get("embedsOk", false)) document.querySelectorAll(".consent").forEach(loadEmbed);
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-load]");
  if (!btn) return;
  const box = btn.closest(".consent");
  if (box.querySelector("[data-remember]")?.checked) {
    store.set("embedsOk", true);
    document.querySelectorAll(".consent").forEach(loadEmbed);
  } else loadEmbed(box);
});

// ---------- Anonymous comments ----------
document.querySelectorAll("[data-comments]").forEach(async (block) => {
  const target = block.dataset.comments;
  const form = block.querySelector("form");
  const msg = block.querySelector(".form-msg");
  const list = block.querySelector(".comments");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get("website")) return; // bot trap
    const text = String(fd.get("text") || "").trim();
    if (text.length < 2) {
      msg.textContent = t("c.min");
      form.elements.text.focus();
      return;
    }
    // §39 R-BOT-5: no links (the database rules check it too)
    if (LINK_RE.test(text) || LINK_RE.test(String(fd.get("name") || ""))) {
      msg.textContent = t("c.noLinks");
      form.elements.text.focus();
      return;
    }
    const wait = 30000 - (Date.now() - store.get("lastComment", 0));
    if (wait > 0) {
      msg.textContent = t("c.wait", { s: Math.ceil(wait / 1000) });
      return;
    }
    const btn = form.querySelector("button");
    btn.disabled = true;
    btn.textContent = t("c.sending");
    try {
      if (!DEMO_MODE) {
        const { fs, db } = await firebase();
        // §39 R-BOT-1: message and day counter in the same operation
        const batch = fs.writeBatch(db);
        batch.set(fs.doc(db, "throttle", String(Math.floor(Date.now() / 86400000))), { last: fs.serverTimestamp(), count: fs.increment(1) }, { merge: true });
        batch.set(fs.doc(fs.collection(db, "comments")), {
          target,
          name: String(fd.get("name") || "").trim().slice(0, 40),
          text: text.slice(0, 1000),
          ...(/^[A-Z]{2}$/.test(String(fd.get("country") || "")) && { country: String(fd.get("country")) }),
          ...(form.elements.to && { to: String(fd.get("to")) }), // LYKYOU board: recipient (R-LY-10)
          createdAt: fs.serverTimestamp(),
          approved: false,
        });
        await batch.commit();
      }
      store.set("lastComment", Date.now());
      form.reset();
      if (form.elements.to) form.elements.to.selectedIndex = 0;
      swapText(msg, DEMO_MODE ? t("c.demo") : t("c.sent"));
    } catch (err) {
      console.error(err);
      // §39 R-BOT-3: the site limit (or a link that slipped through) → try later; the text stays in the form
      msg.textContent = err?.code === "permission-denied" ? t("c.busy") : t("c.fail");
    } finally {
      btn.disabled = false;
      btn.textContent = t("c.send");
    }
  });

  if (!list) return; // the board shows the messages in the mosaic (wall.js)
  try {
    let comments;
    if (DEMO_MODE) {
      comments = target === "guestbook"
        ? [{ name: "", country: "TH", text: "Concerto pazzesco sabato!", createdAt: new Date(Date.now() - 86400000) }, { name: "Luca", country: "IT", text: "Quando venite a Torino?", createdAt: new Date(Date.now() - 3 * 86400000) }]
        : [];
    } else {
      const { fs, db } = await firebase();
      const snap = await fs.getDocs(fs.query(fs.collection(db, "comments"), fs.where("target", "==", target), fs.where("approved", "==", true)));
      comments = snap.docs.map((d) => ({ ...d.data(), createdAt: d.data().createdAt?.toDate?.() })).sort((a, b) => b.createdAt - a.createdAt);
    }
    list.innerHTML = comments.length
      ? comments.map((c) => `<div class="comment"><strong>${esc(c.name || t("c.anon"))}</strong>${c.country ? ` <span class="from">${esc(countryLabel(c.country, lang))}</span>` : ""} <span class="muted">${c.createdAt ? fmt.format(c.createdAt) : ""}</span><p>${esc(c.text)}</p></div>`).join("")
      : `<p class="muted">${t("c.empty")}</p>`;
  } catch (err) {
    console.error(err);
    list.innerHTML = `<p class="muted">${t("c.loadFail")}</p>`;
  }
});

// ---------- News since the last visit: star on the tickets of the Events page (§42 R-DIA-10) ----------
document.querySelectorAll(".event[data-created]").forEach((el) => {
  if (!isNewEvent(el.dataset.created)) return;
  el.classList.add("is-new");
  el.querySelector(".kind").append(` · ${t("h.new")}`);
});

// Bolle della home (spec §21, R-LY-18): gli ultimi messaggi approvati della bacheca, "<b>Nome</b>inizio del messaggio".
// Se non ci sono messaggi (o Firebase non risponde) restano le frasi d'invito già nella pagina.
import { DEMO_MODE } from "../../site.config.mjs";
import { firebase } from "./firebase.js";
import { T, pageLang } from "../lib/i18n.js";
import { esc } from "../lib/util.js";

const box = document.querySelector("[data-bubbles]");
if (box) {
  const t = T(pageLang());
  const show = (msgs) => {
    if (!msgs.length) return;
    const X = [4, 26, 10, 32, 16, 22, 6, 30];
    const cut = (s) => (s.length > 38 ? s.slice(0, 36).trimEnd() + "…" : s);
    box.innerHTML = msgs.slice(0, 8).map((m, i) =>
      `<span class="bub" style="--x:${X[i]}%;--d:${(-i * 12.5) / Math.min(msgs.length, 8)}s"><b>${esc(m.name || t("c.anon"))}</b>${esc(cut(m.text))}</span>`).join("");
  };
  // si caricano solo quando il riquadro si avvicina allo schermo
  const io = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    try {
      if (DEMO_MODE) return show([
        { name: "Giulia", text: "Ci vediamo a Bangkok!" }, { name: "", text: "LYKN NEVER DIE 💙" },
        { name: "Marta", text: "Il fan meeting è stato un sogno" }, { name: "Luca", text: "Streaming party il 23, ci sono" },
        { name: "", text: "Baby, back in line ✨" },
      ]);
      const { fs, db } = await firebase();
      const snap = await fs.getDocs(fs.query(fs.collection(db, "comments"), fs.where("target", "==", "guestbook"),
        fs.where("approved", "==", true), fs.orderBy("createdAt", "desc"), fs.limit(8)));
      show(snap.docs.map((d) => d.data()));
    } catch (err) {
      console.warn("Bolle della bacheca:", err);
    }
  }, { rootMargin: "300px 0px" });
  io.observe(box);
}

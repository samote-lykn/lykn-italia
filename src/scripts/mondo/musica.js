// La musica del ballo (spec §52.3): suona dal video ufficiale di YouTube, che si carica solo dopo il consenso.
// YouTube vuole il video sempre visibile finché suona, almeno 200 x 200: sta in una fascia fuori dalla scena (data-musica). orologio() dice a che secondo della coreografia è il video.
import { CHARM } from "../lykyou/balli/charm.js";
import { ballo } from "../lykyou/balli/ballo.js";

let api;
const youtube = () => (api ??= new Promise((ok, no) => {
  if (window.YT?.Player) return ok(window.YT);
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.onerror = () => { api = null; s.remove(); no(new Error("youtube")); };
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  document.head.append(s);
}));
const ricordato = () => { try { return localStorage.getItem("embedsOk") === "true"; } catch { return false; } };

export function musica(box, { mondo, calmo, menu }) {
  const q = (s) => box.querySelector(s), pan = q("[data-ballo]"), scelta = q("[data-scelta]"), posto = q("[data-video]"), aiuto = q("[data-tocca]");
  let brano = null; // il ballo in corso: { p: player, chiudi() }

  const mostra = (si) => {
    if (!si && pan.contains(document.activeElement)) menu.focus({ preventScroll: true });
    pan.hidden = !si;
    const suona = si && scelta.hidden;
    box.toggleAttribute("data-musica", suona); // la scena si restringe e lascia una fascia al video
    mondo()?.spazio(si && !suona); // mentre si sceglie LYKYOU si sposta un po', così il riquadro non lo copre
  };
  const via = () => { brano?.chiudi(); mostra(false); };

  function suona() {
    via();
    const io = {}, dura = ballo(CHARM, calmo).durata;
    let p, pronto = false, inPosa = false, rotto = false, finito = false, stato = -1, letto = -1, scarto = 0, ora = 0, prima = 0, attesa = 0;
    const avvia = () => { if (pronto && inPosa && !finito) { p.setVolume(100); p.playVideo(); } };
    const muto = () => { if (!finito) { rotto = true; posto.replaceChildren(); aiuto.hidden = true; mostra(false); mondo().silenzio(false); } };
    const nascosta = () => { if (document.hidden && pronto) p.pauseVideo(); };
    io.chiudi = () => {
      if (finito) return;
      finito = true; clearTimeout(tempo); document.removeEventListener("visibilitychange", nascosta);
      try { p?.destroy(); } catch {}
      posto.replaceChildren(); aiuto.hidden = true; mostra(false); mondo()?.silenzio(false);
      if (brano === io) brano = null;
    };
    const tempo = setTimeout(() => { if (!pronto) muto(); }, 9000); // YouTube non risponde: balla in silenzio
    const orologio = () => {
      const t = performance.now() / 1000, dt = Math.min(.1, prima ? t - prima : 0);
      prima = t;
      if (finito) return null;
      if (rotto) return (ora += dt);
      if (stato !== 1) { // in pausa o in arrivo: resta fermo in posa
        if (pronto && (attesa += dt) > 3 && ora === 0) aiuto.hidden = false;
        return attesa > 40 ? null : ora;
      }
      attesa = 0; aiuto.hidden = true;
      const v = p.getCurrentTime() - CHARM.inizio;
      // YouTube aggiorna il tempo a scatti: tra uno scatto e l'altro si continua con l'orologio del computer
      if (v !== letto) { const s = v - t; scarto = letto < 0 || Math.abs(s - scarto) > .3 ? s : scarto + (s - scarto) * .15; letto = v; }
      ora = Math.max(0, t + scarto);
      if (dura - ora < 1.2) p.setVolume(Math.max(0, Math.round((dura - ora) / 1.2 * 100)));
      return ora;
    };
    if (!mondo().balla({ orologio, pronto: () => { inPosa = true; avvia(); }, fine: io.chiudi })) { finito = true; clearTimeout(tempo); return; }
    brano = io;
    scelta.hidden = true; posto.hidden = false; mostra(true); mondo().silenzio(true);
    document.addEventListener("visibilitychange", nascosta);
    const el = document.createElement("div");
    posto.replaceChildren(el);
    youtube().then((YT) => {
      if (finito || rotto) return;
      p = new YT.Player(el, {
        host: "https://www.youtube-nocookie.com", videoId: CHARM.video, width: "100%", height: "100%",
        playerVars: { start: Math.floor(CHARM.inizio), playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => { if (finito || rotto) return; pronto = true; p.getIframe().title = pan.dataset.titolo; avvia(); },
          onStateChange: (e) => { stato = e.data; letto = -1; },
          onError: muto,
        },
      });
    }).catch(muto);
  }

  q("[data-con]").addEventListener("click", () => {
    if (q("[data-ricorda]").checked) try { localStorage.setItem("embedsOk", "true"); } catch {}
    suona();
  });
  q("[data-senza]").addEventListener("click", () => { mostra(false); mondo().balla(); });
  // chiudere il riquadro ferma la musica, e con lei il ballo
  q("[data-basta]").addEventListener("click", via);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pan.hidden) via(); });
  return {
    chiedi() {
      via();
      if (ricordato()) return suona();
      posto.hidden = true; scelta.hidden = false; mostra(true); q("[data-con]").focus({ preventScroll: true });
    },
    via,
  };
}

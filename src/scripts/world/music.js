// The dance music (spec §52.3): plays from the official YouTube video, loaded only after consent.
// YouTube wants the video always visible while it plays, at least 200 x 200: it sits in a strip outside the scene (data-music). clock() tells which second of the choreography the video is at.
import { CHARM } from "../lykyou/dances/charm.js";
import { dance } from "../lykyou/dances/dance.js";

let api;
const youtube = () => (api ??= new Promise((ok, no) => {
  if (window.YT?.Player) return ok(window.YT);
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.onerror = () => { api = null; s.remove(); no(new Error("youtube")); };
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  document.head.append(s);
}));
const remembered = () => { try { return localStorage.getItem("embedsOk") === "true"; } catch { return false; } };

export function music(box, { world, calm, menu }) {
  const q = (s) => box.querySelector(s), pan = q("[data-dancebox]"), choice = q("[data-choice]"), place = q("[data-video]"), help = q("[data-taphint]");
  let song = null; // the dance in progress: { p: player, close() }

  const show = (on) => {
    if (!on && pan.contains(document.activeElement)) menu.focus({ preventScroll: true });
    pan.hidden = !on;
    const play = on && choice.hidden;
    box.toggleAttribute("data-music", play); // the scene shrinks and leaves a strip for the video
    world()?.space(on && !play); // while choosing, LYKYOU moves a bit, so the box doesn't cover him
  };
  const halt = () => { song?.close(); show(false); };

  function play() {
    halt();
    const io = {}, lasts = dance(CHARM, calm).duration;
    let p, ready = false, inPose = false, broken = false, finished = false, state = -1, lastRead = -1, drift = 0, time = 0, prev = 0, loading = 0;
    const start = () => { if (ready && inPose && !finished) { p.setVolume(100); p.playVideo(); } };
    const mute = () => { if (!finished) { broken = true; place.replaceChildren(); help.hidden = true; show(false); world().silence(false); } };
    const isHidden = () => { if (document.hidden && ready) p.pauseVideo(); };
    io.close = () => {
      if (finished) return;
      finished = true; clearTimeout(timer); document.removeEventListener("visibilitychange", isHidden);
      try { p?.destroy(); } catch {}
      place.replaceChildren(); help.hidden = true; show(false); world()?.silence(false);
      if (song === io) song = null;
    };
    const timer = setTimeout(() => { if (!ready) mute(); }, 9000); // YouTube doesn't answer: he dances in silence
    const clock = () => {
      const t = performance.now() / 1000, dt = Math.min(.1, prev ? t - prev : 0);
      prev = t;
      if (finished) return null;
      if (broken) return (time += dt);
      if (state !== 1) { // paused or loading: he holds the pose
        if (ready && (loading += dt) > 3 && time === 0) help.hidden = false;
        return loading > 40 ? null : time;
      }
      loading = 0; help.hidden = true;
      const v = p.getCurrentTime() - CHARM.startAt;
      // YouTube updates the time in jumps: between one and the next we go on with the computer's clock
      if (v !== lastRead) { const s = v - t; drift = lastRead < 0 || Math.abs(s - drift) > .3 ? s : drift + (s - drift) * .15; lastRead = v; }
      time = Math.max(0, t + drift);
      if (lasts - time < 1.2) p.setVolume(Math.max(0, Math.round((lasts - time) / 1.2 * 100)));
      return time;
    };
    if (!world().dance({ clock, ready: () => { inPose = true; start(); }, end: io.close })) { finished = true; clearTimeout(timer); return; }
    song = io;
    choice.hidden = true; place.hidden = false; show(true); world().silence(true);
    document.addEventListener("visibilitychange", isHidden);
    const el = document.createElement("div");
    place.replaceChildren(el);
    youtube().then((YT) => {
      if (finished || broken) return;
      p = new YT.Player(el, {
        host: "https://www.youtube-nocookie.com", videoId: CHARM.video, width: "100%", height: "100%",
        playerVars: { start: Math.floor(CHARM.startAt), playsinline: 1, rel: 0, origin: location.origin },
        events: {
          onReady: () => { if (finished || broken) return; ready = true; p.getIframe().title = pan.dataset.track; start(); },
          onStateChange: (e) => { state = e.data; lastRead = -1; },
          onError: mute,
        },
      });
    }).catch(mute);
  }

  q("[data-with]").addEventListener("click", () => {
    if (q("[data-rememberchoice]").checked) try { localStorage.setItem("embedsOk", "true"); } catch {}
    play();
  });
  q("[data-without]").addEventListener("click", () => { show(false); world().dance(); });
  // closing the box stops the music, and the dance with it
  q("[data-stopdance]").addEventListener("click", halt);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pan.hidden) halt(); });
  return {
    ask() {
      halt();
      if (remembered()) return play();
      place.hidden = true; choice.hidden = false; show(true); q("[data-with]").focus({ preventScroll: true });
    },
    halt,
  };
}

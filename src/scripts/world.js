// Opens LYKYOU's world (spec §51). three.js and the model are downloaded only here, not on the other pages.
const box = document.querySelector("[data-world]");
if (box) {
  const start = box.querySelector("[data-start]"), voice = box.querySelector("[data-voice]"), sky = box.querySelector("[data-sky]"), sounds = box.querySelector("[data-sounds]"), weather = box.querySelector("[data-weather]"), homeLabel = box.querySelector('[data-act="home"] b'), menu = box.querySelector("[data-menu]"), games = box.querySelector(".world-games");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, network = navigator.connection, lines = JSON.parse(box.dataset.lines);
  const setState = (s) => { box.dataset.state = s; };
  // real height of the top bar, which differs between phone and computer
  const topbar = document.querySelector(".top");
  const measure = () => box.style.setProperty("--top-bar", `${topbar.offsetHeight}px`);
  if (topbar) { measure(); new ResizeObserver(measure).observe(topbar); }

  let world, booted, when = 0, loading;
  // the lines for screen reader users: one every 4 seconds at most, so they don't overlap
  const say = (k) => {
    clearTimeout(loading);
    loading = setTimeout(() => { when = Date.now(); voice.textContent = lines[k] || ""; }, Math.max(0, 4000 - (Date.now() - when)));
  };
  const changed = (time) => {
    box.dataset.time = time;
    sky.querySelector("b").textContent = time === "night" ? sky.dataset.daytext : sky.dataset.nighttext;
  };
  // "Temporale" (storm) becomes "Sereno" (clear sky), and vice versa
  const stormy = (on) => {
    box.toggleAttribute("data-stormy", on);
    weather.querySelector("b").textContent = on ? weather.dataset.cleartext : weather.dataset.stormtext;
  };
  // when LYKYOU is in the cabin, "A casa" (go home) becomes "Esci" (go out)
  new MutationObserver(() => { homeLabel.textContent = "inside" in box.dataset ? box.dataset.exittext : box.dataset.hometext; }).observe(box, { attributeFilter: ["data-inside"] });
  let dancing;
  const boot = () => (booted ??= (async () => {
    const hadFocus = document.activeElement === start;
    setState("loading");
    try {
      const { create } = await import("./world/world.js");
      world = await create(box, { calm, say, changed, stormy, pictures: JSON.parse(box.dataset.pictures), onLost: () => { dancing?.halt(); world = null; setState("still"); } });
      dancing = (await import("./world/music.js")).music(box, { world: () => world, calm, menu });
      setState("live");
      if (hadFocus) menu.focus();
      if (import.meta.env.DEV) box.world = world; // development only, for tests
    } catch (e) { if (import.meta.env.DEV) console.error(e); setState("still"); }
  })());

  // the instruction line goes away after the first gesture
  const played = () => setTimeout(() => { box.dataset.played = ""; }, 2500);
  box.querySelector("canvas").addEventListener("pointerdown", played, { once: true });
  // the games menu: closes after a choice, on a tap outside or with Esc
  const open = (on) => {
    if (games.hidden === !on) return;
    if (!on && games.contains(document.activeElement)) menu.focus({ preventScroll: true });
    games.hidden = !on;
    menu.setAttribute("aria-expanded", String(on));
    menu.querySelector("b").textContent = on ? menu.dataset.closetext : menu.dataset.opentext;
  };
  menu.addEventListener("click", () => open(games.hidden));
  games.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act) { open(false); if (act === "dance") dancing?.ask(); else { dancing?.halt(); world?.[act](); } played(); }
  });
  document.addEventListener("pointerdown", (e) => { if (!games.contains(e.target) && !menu.contains(e.target)) open(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  sky.addEventListener("click", () => world?.sky());
  weather.addEventListener("click", () => { world?.storm(); played(); });
  sounds.addEventListener("click", () => sounds.setAttribute("aria-pressed", String(!!world?.sounds())));
  start.addEventListener("click", boot);
  if (network?.saveData || /2g/.test(network?.effectiveType || "")) setState("tap"); else boot();
}

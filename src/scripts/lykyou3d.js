// Decides when to bring in the 3D LYKYOU (spec §50.4). Until needed, neither three.js nor the model is downloaded here.
const box = document.querySelector("[data-lykyou]");
if (box) {
  const start = box.querySelector("[data-start]"), buttons = box.querySelector(".lyk3d-buttons");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const network = navigator.connection;
  const onRequest = calm || network?.saveData || /2g/.test(network?.effectiveType || "");
  let wolf, booted, queued; // queue: the button pressed while the 3D is still arriving
  const setState = (s) => { box.dataset.state = s; };

  const boot = () => (booted ??= (async () => {
    try {
      const { create } = await import("./lykyou/scene.js");
      wolf = await create(box, { calm, onLost: () => { wolf = null; setState("still"); } });
      const hadFocus = document.activeElement === start;
      setState("live");
      if (hadFocus) buttons.querySelector("[data-act]").focus();
      if (queued) wolf[queued]();
    } catch { setState("still"); } // R-3D-13: the image stays, without messages
  })());

  buttons.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (wolf) wolf[act](); else { queued = act; boot(); }
  });
  buttons.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d && wolf) { e.preventDefault(); wolf.turn(d); }
  });
  start.addEventListener("click", () => { start.textContent = box.dataset.waittext; start.setAttribute("aria-busy", "true"); boot(); });

  if (onRequest) setState("tap");
  else {
    setState("loading");
    new IntersectionObserver((v, o) => { if (v.some((x) => x.isIntersecting)) { o.disconnect(); boot(); } }, { rootMargin: "120px 0px" }).observe(box);
  }
}

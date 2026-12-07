// Testata 3D della home (spec §14.4, D18): lastra di vetro che si frantuma al rallentatore,
// schegge sospese intorno al nome, al tocco la lastra si ricompone.
// Viene caricata da hero.js solo quando il dispositivo la regge (§14.5): Three.js finisce in un file a parte.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { fracture, drawTitle, confettiAt, rng } from "./fx.js";

export async function startHero3D(hero, { title, subtitle, onHint, flash }) {
  const canvas = hero.querySelector(".hero-gl");
  const small = matchMedia("(max-width: 720px)").matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: "high-performance" });
  const PR = Math.min(devicePixelRatio || 1, 2); // risoluzione piena dello schermo, sempre: sotto, la scritta si sgranava (R-V17-19)
  renderer.setPixelRatio(PR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050b16);
  const CAM_Z = 7, TITLE_Z = -2.6;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, CAM_Z);

  // ambiente "da palco" per i riflessi
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x040914);
  const panel = (color, k, pos, size) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(0x7ccbff, 3, [-7, 2, -1], [2.5, 7]);
  panel(0xb9b4ff, 3, [7, 1, -1], [2.5, 7]);
  panel(0xb8f1f5, 3.5, [0, 8, -2], [12, 1.2]);
  panel(0xffffff, 5, [-4, -5, 6], [3, 0.4]);
  panel(0x7ccbff, 1.5, [0, -7, 0], [12, 2]);
  scene.environment = pmrem.fromScene(env, 0.02).texture;

  const lights = [[0x7ccbff, -3.5, 2.2], [0xb9b4ff, 3.5, 1.6], [0xb8f1f5, 0, -2.8]].map(([c, x, y]) => {
    const l = new THREE.PointLight(c, 22, 20, 2); l.position.set(x, y, 3); scene.add(l); return l;
  });
  const impactLight = new THREE.PointLight(0xffffff, 0, 9, 2);
  scene.add(impactLight);

  // fondale con il titolo
  const titleCanvas = document.createElement("canvas");
  const titleTex = new THREE.CanvasTexture(titleCanvas);
  titleTex.colorSpace = THREE.SRGBColorSpace;
  titleTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); // scritta nitida anche vista di sbieco
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: titleTex, color: 0xa9b8c4 })); // scritta meno accecante (richiesta diretta)
  backdrop.position.z = TITLE_Z;
  scene.add(backdrop);

  // luci sfocate che si muovono davanti al fondale
  const bokehTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const bokeh = [];
  for (let i = 0; i < (small ? 10 : 18); i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bokehTex, color: [0x7ccbff, 0xb9b4ff, 0xb8f1f5, 0x7ccbff, 0xb9b4ff, 0xff9ad5][i % 6], transparent: true, opacity: 0.18 + Math.random() * 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
    const sc = 0.4 + Math.random() * 1.2; s.scale.set(sc, sc, 1);
    s.userData = { x: (Math.random() - 0.5) * 9, y: (Math.random() - 0.5) * 5, ph: Math.random() * 6.28, sp: 0.1 + Math.random() * 0.2 };
    s.position.z = -1.8; scene.add(s); bokeh.push(s);
  }

  // vetro
  // §34 R-HERO-3: il vetro intero somma solo riflessi e iridescenza (leggero, la scritta dietro resta nitida).
  // Le schegge invece sono vetro "vero" che passa sopra la scritta e la deforma (richiesta diretta): il costo
  // della trasparenza fisica c'è solo mentre il vetro è rotto, e da fermo si disegna a 30 fps.
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1626, metalness: 0, roughness: 0.02,
    iridescence: 0.9, iridescenceIOR: 1.35, iridescenceThicknessRange: [120, 640],
    clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, envMapIntensity: 2.2,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2fdff, metalness: 0, roughness: 0.05, transmission: 1, thickness: 0.4, ior: 1.5,
    iridescence: 0.9, iridescenceIOR: 1.35, iridescenceThicknessRange: [120, 640],
    clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, envMapIntensity: 2.2,
    attenuationColor: new THREE.Color(0xcfeaff), attenuationDistance: 10,
  });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xb8f1f5, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false });
  let paneW = 1, paneH = 1, W = 1, H = 1;
  const pane = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.06), glassMat);
  scene.add(pane);
  const shards = new THREE.Group();
  scene.add(shards);

  // Il bagliore lavora su un'immagine intermedia: senza multisampling i bordi delle schegge escono seghettati.
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 } /* §34 R-HERO-4 */);
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const BLOOM = small ? 0.28 : 0.36; // bagliore più basso: la scritta abbagliava
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), BLOOM, 0.7, 0.86);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const viewSize = (z) => { const h = 2 * (CAM_Z - z) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); return [h * camera.aspect, h]; };

  async function layout() {
    W = hero.clientWidth; H = hero.clientHeight;
    camera.aspect = W / H; camera.updateProjectionMatrix();
    renderer.setSize(W, H, false);
    composer.setSize(W, H);
    [paneW, paneH] = viewSize(0).map((v) => v * 1.06);
    pane.scale.set(paneW, paneH, 1);
    const [bw, bh] = viewSize(TITLE_Z).map((v) => v * 1.25);
    backdrop.scale.set(bw, bh, 1);
    // la scritta è un'immagine disegnata sul fondale: deve avere almeno un pixel per ogni pixel dello schermo,
    // altrimenti viene ingrandita e si sgrana (prima era limitata a 2048 px, troppo poco su PC con schermo Retina)
    const px = Math.min(renderer.capabilities.maxTextureSize, 4096, Math.round(W * Math.min(devicePixelRatio, 2) * 1.25));
    await drawTitle(titleCanvas, px, Math.round((px * bh) / bw), { background: true, title, subtitle });
    titleTex.needsUpdate = true;
  }

  // ---------- frattura ----------
  const S = 100;
  let state = "whole"; // whole | breaking | broken | rewinding
  let tBreak = 0, rewindStart = 0, shake = 0;

  function buildShards(ix, iy) {
    for (const m of shards.children) { m.geometry.dispose(); m.children[0]?.geometry.dispose(); }
    shards.clear();
    const { cells } = fracture(paneW * S, paneH * S, (ix + paneW / 2) * S, (paneH / 2 - iy) * S, { spokes: small ? 9 : 12 + ((Math.random() * 4) | 0), first: 0.07 });
    const rnd = rng();
    const total = paneW * paneH * S * S;
    const floaters = new Set(cells.filter((c) => c.area > total * 0.004 && c.area < total * 0.03).sort(() => rnd() - 0.5).slice(0, small ? 8 : 14));
    let fi = 0;
    for (const c of cells) {
      const shape = new THREE.Shape();
      c.pts.forEach(([x, y], i) => { const X = (x - c.cx) / S, Y = -(y - c.cy) / S; i ? shape.lineTo(X, Y) : shape.moveTo(X, Y); });
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 1 });
      geo.translate(0, 0, -0.025);
      const m = new THREE.Mesh(geo, shardMat);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edgeMat));
      m.position.set(c.cx / S - paneW / 2, paneH / 2 - c.cy / S, 0);
      const d = c.dist / S;
      const dir = new THREE.Vector2(m.position.x - ix, m.position.y - iy).normalize();
      const near = Math.exp(-d * 0.8);
      const sp = 1.2 + near * 4.5 + rnd() * 1.4;
      const u = {
        home: m.position.clone(), homeQ: m.quaternion.clone(), dist: d, delay: d * 0.05, live: true,
        v: new THREE.Vector3(dir.x * sp, dir.y * sp + rnd() * 0.8, 1.2 + near * 5 + rnd() * 2.5),
        w: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(4 + near * 10),
        floater: floaters.has(c),
      };
      if (u.floater) {
        const a = (fi++ / floaters.size) * Math.PI * 2 + rnd() * 0.35;
        u.target = new THREE.Vector3(Math.cos(a) * paneW * (0.3 + rnd() * 0.12), Math.sin(a) * paneH * (0.3 + rnd() * 0.1), 0.4 + rnd() * 2);
        u.targetQ = new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.6, (rnd() - 0.5) * 1.2));
        u.ph = rnd() * 6.28;
      }
      m.userData = u;
      shards.add(m);
    }
  }

  function toPane(x, y) {
    const v = new THREE.Vector3((x / W) * 2 - 1, -(y / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
    return camera.position.clone().add(v.multiplyScalar(-camera.position.z / v.z));
  }

  function lightUp(strong) {
    impactLight.intensity = strong ? 120 : 40;
    bloom.strength = strong ? 1.2 : 0.8;
  }

  function breakAt(x, y) {
    if (state !== "whole") return;
    const p = toPane(x, y);
    buildShards(p.x, p.y);
    pane.visible = false;
    state = "breaking"; tBreak = clock.elapsedTime;
    impactLight.position.set(p.x, p.y, 1.2);
    lightUp(false); shake = 0.08;
    const r = hero.getBoundingClientRect();
    setTimeout(() => {
      const strong = flash(x, y);
      lightUp(strong);
      confettiAt(r.left + x, r.top + y, small ? 160 : 280, 1.2);
      shake = 0.14;
    }, 330);
    onHint("");
  }

  function rewind() {
    state = "rewinding"; rewindStart = clock.elapsedTime;
    for (const m of shards.children) { m.visible = true; m.userData.from = m.position.clone(); m.userData.fromQ = m.quaternion.clone(); m.userData.fromS = m.scale.x; }
    onHint("");
  }

  function hit(x, y) {
    if (state === "whole") breakAt(x, y);
    else if (state === "broken") rewind();
  }

  const mouse = new THREE.Vector2(), mouseT = new THREE.Vector2();
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouseT.set((e.clientX - r.left) / r.width - 0.5, 0.5 - (e.clientY - r.top) / r.height);
  });

  // ---------- animazione ----------
  const clock = new THREE.Clock();
  const G = new THREE.Vector3(0, -2.6, 0);
  const tmpQ = new THREE.Quaternion(), tmpQ2 = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpE = new THREE.Euler();
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const timeScale = (t) => (t < 0.42 ? 1 : t < 1.5 ? 0.2 : Math.min(1, 0.2 + (t - 1.5) * 0.8)); // rallentatore

  function update(dt, t) {
    mouse.lerp(mouseT, 0.05);
    camera.position.x = mouse.x * 0.6 + (Math.random() - 0.5) * shake;
    camera.position.y = mouse.y * 0.4 + (Math.random() - 0.5) * shake;
    camera.lookAt(0, 0, 0);
    shake *= Math.pow(0.001, dt);
    impactLight.intensity *= Math.pow(0.02, dt);
    bloom.strength += (BLOOM - bloom.strength) * Math.min(1, dt * 3);
    lights.forEach((l, i) => { l.position.x = Math.sin(t * 0.3 + i * 2.1) * 4; l.position.y = Math.cos(t * 0.23 + i) * 2.5; });
    for (const s of bokeh) { const u = s.userData; s.position.x = u.x + Math.sin(t * u.sp + u.ph) * 0.6; s.position.y = u.y + Math.cos(t * u.sp * 0.8 + u.ph) * 0.4; }
    const targetRough = state === "whole" ? 0.02 : 0.05; // vetro quasi trasparente: la scritta dietro resta nitida (R-V17-19)
    glassMat.roughness += (targetRough - glassMat.roughness) * Math.min(1, dt * 4);

    if (state === "breaking" || state === "broken") {
      const tb = t - tBreak;
      const sdt = dt * timeScale(tb);
      for (const m of shards.children) {
        const u = m.userData;
        if (!u.live) continue;
        if (tb < 0.33) { m.position.z = u.home.z + Math.sin(u.dist * 40) * 0.02 * Math.min(1, tb / 0.1); continue; }
        if (tb - 0.33 < u.delay) continue;
        if (u.floater && tb > 1.25) {
          const bob = tmpV.copy(u.target); bob.y += Math.sin(t * 0.8 + u.ph) * 0.08; bob.x += Math.cos(t * 0.6 + u.ph) * 0.05;
          u.v.addScaledVector(bob.sub(m.position).multiplyScalar(7).addScaledVector(u.v, -4.2), sdt);
          m.position.addScaledVector(u.v, sdt);
          tmpQ.copy(u.targetQ).multiply(tmpQ2.setFromEuler(tmpE.set(Math.sin(t * 0.5 + u.ph) * 0.25, Math.cos(t * 0.4 + u.ph) * 0.3, 0)));
          m.quaternion.slerp(tmpQ, Math.min(1, sdt * 2.5));
          m.scale.setScalar(m.scale.x + (0.7 - m.scale.x) * Math.min(1, sdt * 2));
          continue;
        }
        u.v.addScaledVector(G, sdt);
        u.v.multiplyScalar(1 - 0.18 * sdt);
        m.position.addScaledVector(u.v, sdt);
        m.quaternion.multiply(tmpQ.setFromEuler(tmpE.set(u.w.x * sdt, u.w.y * sdt, u.w.z * sdt)));
        if (!u.floater && (m.position.z > CAM_Z - 0.6 || Math.abs(m.position.x) > paneW * 1.4 || m.position.y < -paneH * 1.4)) { u.live = false; m.visible = false; }
      }
      if (state === "breaking" && tb > 3.2) { state = "broken"; onHint("hero.rebuild"); }
    }

    if (state === "rewinding") {
      const tr = t - rewindStart;
      let done = true;
      for (const m of shards.children) {
        const u = m.userData;
        const k = Math.min(1, Math.max(0, (tr - (1.2 - u.dist * 0.25) * 0.4) / 1.1));
        if (k < 1) done = false;
        const e = ease(k);
        m.position.lerpVectors(u.from, u.home, e);
        m.quaternion.slerpQuaternions(u.fromQ, u.homeQ, e);
        m.scale.setScalar(u.fromS + (1 - u.fromS) * e);
      }
      if (done) {
        pane.visible = true;
        for (const m of shards.children) m.visible = false;
        state = "whole"; onHint("hero.hint");
        lightUp(false);
      }
    }
  }

  // Qualità adattiva: se per 2 secondi i fotogrammi sono lenti si spegne il bagliore, che è la parte più pesante.
  // La risoluzione invece non si abbassa mai: abbassarla sgranava la scritta LYKN (R-V17-19).
  let slow = 0, frames = 0;
  function adapt(dt, calm) {
    if (!bloom.enabled || dt > 0.25 || state === "breaking") return; // pausa, scheda in secondo piano o rottura (dura poco): non contano
    frames++; if (dt > (calm ? 1 / 22 : 1 / 45)) slow++; // da fermo si disegna a 30 fps: lento solo sotto i 22
    if (frames < 120) return;
    if (slow > 30) bloom.enabled = false;
    slow = frames = 0;
  }
  let active = true, raf = 0, skip = false;
  function frame() {
    raf = 0;
    if (!active) return;
    raf = requestAnimationFrame(frame);
    // §34 R-HERO-2: vetro intero o già rotto e fermo = 30 fotogrammi al secondo; rottura e ricomposizione a 60
    const calm = state === "whole" || state === "broken";
    if (calm && (skip = !skip)) return;
    const dt = clock.getDelta();
    update(Math.min(dt, 0.05), clock.elapsedTime);
    composer.render();
    adapt(dt, calm);
  }
  function setActive(on) {
    active = on;
    if (on && !raf) { clock.getDelta(); raf = requestAnimationFrame(frame); }
  }

  await layout();
  let rt;
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(layout, 150); }).observe(hero);
  setActive(true);

  return {
    hit,
    setActive,
    storm(strong) { lightUp(strong); },
  };
}

// Puts LYKYOU on the page: downloads the model and draws hearts, drops and little clouds over the scene.
import model from "../../assets/lykyou/lykyou.dat?url";
import { lykyou } from "./engine.js";

const INK = 'stroke="#4a3a4c" stroke-linejoin="round"';
const HEART = `<svg viewBox="0 0 32 30"><path d="M16 27C6 19 2 14 3 9c1-6 9-7 13-1 4-6 12-5 13 1 1 5-3 10-13 18z" fill="#f4a3a8" ${INK} stroke-width="2.6"/></svg>`;
const CLOUD = `<svg viewBox="0 0 40 28"><path d="M8 24C1 23 1 14 8 14 8 6 18 3 22 9c6-4 13 1 11 7 6 1 5 8-1 8z" fill="#fffefb" ${INK} stroke-width="2.4"/></svg>`;
const DROP = `<svg viewBox="0 0 16 20"><path d="M8 2c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z" fill="#9dd0ee" ${INK} stroke-width="2"/></svg>`;
const NOTE = `<svg viewBox="0 0 24 32"><path d="M10 25V4c2 5 9 5 9 12" fill="none" ${INK} stroke-width="3" stroke-linecap="round"/><ellipse cx="6.5" cy="25.5" rx="4.6" ry="3.6" fill="#ffcb45" ${INK} stroke-width="2.4"/></svg>`;
const NOTES = `<svg viewBox="0 0 34 32"><path d="M10 25V6l18-3v19" fill="none" ${INK} stroke-width="3" stroke-linecap="round"/><ellipse cx="6.5" cy="25.5" rx="4.6" ry="3.6" fill="#7cc4ee" ${INK} stroke-width="2.4"/><ellipse cx="24.5" cy="22.5" rx="4.6" ry="3.6" fill="#7cc4ee" ${INK} stroke-width="2.4"/></svg>`;

// downloads a gzip-compressed .dat file and returns it unpacked
export async function loadModel(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`model: ${r.status}`);
  const bytes = await r.arrayBuffer();
  const b = new Uint8Array(bytes, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return bytes; // the server has already unpacked it
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

// Effects drawn over the scene. k() = how big LYKYOU is compared with the home box (1), to keep the right distances.
export function effects(scene, box, k = () => 1) {
  const fx = (cls, x, y, style, inside) => {
    const e = document.createElement("div");
    e.className = `lyk3d-fx ${cls}`;
    e.style.cssText = `left:${x * 100}%;top:${y * 100}%;${style}`;
    e.innerHTML = inside;
    e.addEventListener("animationend", () => e.remove());
    scene.append(e);
  };
  const rand = (k) => (Math.random() - .5) * k;
  return {
    // one heart at a time, small and always slightly different
    heart: (x, y) => fx("lyk3d-heart", x, y, `width:${18 + Math.random() * 16}px;--x:${rand(70)}px;--y:${-60 - Math.random() * 60}px;--r:${rand(44)}deg;animation-duration:${1.2 + Math.random() * .7}s`, HEART),
    achoo: (x, y, dx, dy) => {
      const W = scene.clientWidth, q0 = k();
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * .16, q = .75 + Math.random() * .5, drop = i % 3;
        fx("lyk3d-puff", x, y, `width:${drop ? 15 + Math.random() * 7 : 44}px;--x:${(dx + Math.sin(a) * .9) * W * q * .5}px;--y:${(dy + (.05 + Math.cos(a) * .08) * q0) * W * q}px`, drop ? DROP : CLOUD);
      }
      fx("lyk3d-word", Math.min(.78, x + .29 * q0), Math.max(.08, y - .24 * q0), "", box.dataset.achoo);
    },
    thud: (x, y) => {
      navigator.vibrate?.(45);
      for (let i = 0; i < 6; i++) fx("lyk3d-puff", x, y, `width:${30 + i * 5}px;--x:${(i % 2 ? 1 : -1) * (50 + i * 22)}px;--y:${-10 - (i % 3) * 16}px`, CLOUD);
    },
    surprise: (x, y) => fx("lyk3d-word lyk3d-hey", x + .16 * k(), Math.max(.02, y - .1 * k()), "", "!"),
    word: (x, y, text, cls = "") => fx(`lyk3d-word ${cls}`, x, y, "", text),
    note: (x, y, n) => fx("lyk3d-heart", x, y, `width:${28 + (n % 3) * 5}px;--x:${n % 2 ? 40 : -40}px;--y:-80px;--r:${rand(30)}deg`, n % 3 ? NOTE : NOTES),
    // tired: a little cloud from the mouth; the first time the word too
    puff: (x, y, dx, dy, first) => {
      for (let i = 0; i < 2; i++) fx("lyk3d-puff lyk3d-slow", x, y, `width:${34 + i * 12}px;--x:${(dx || .02) * scene.clientWidth * (.9 + i * .5) + (i ? 34 : 18)}px;--y:${dy * scene.clientHeight * .5 - 14 + i * 22}px`, CLOUD);
      if (first) fx("lyk3d-word", Math.min(.74, x + .22 * k()), Math.max(.08, y - .24 * k()), "", box.dataset.phew);
    },
  };
}

export async function create(box, { calm, onLost }) {
  const scene = box.querySelector(".lyk3d-scene"), canvas = scene.querySelector("canvas");
  const handlers = { ...effects(scene, box), onLost };
  const wolf = lykyou(canvas, await loadModel(model), { calm, onEvent: (e, ...a) => handlers[e]?.(...a) });
  await wolf.ready;
  if (import.meta.env.DEV) canvas.wolf = wolf; // development only, for tests
  return wolf;
}

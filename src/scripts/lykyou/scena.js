// Mette LYKYOU nella pagina: scarica il modello e disegna cuori, gocce e nuvolette sopra la scena.
import modello from "../../assets/lykyou/lykyou.dat?url";
import { lykyou } from "./motore.js";

const INK = 'stroke="#4a3a4c" stroke-linejoin="round"';
const CUORE = `<svg viewBox="0 0 32 30"><path d="M16 27C6 19 2 14 3 9c1-6 9-7 13-1 4-6 12-5 13 1 1 5-3 10-13 18z" fill="#f4a3a8" ${INK} stroke-width="2.6"/></svg>`;
const NUVOLA = `<svg viewBox="0 0 40 28"><path d="M8 24C1 23 1 14 8 14 8 6 18 3 22 9c6-4 13 1 11 7 6 1 5 8-1 8z" fill="#fffefb" ${INK} stroke-width="2.4"/></svg>`;
const GOCCIA = `<svg viewBox="0 0 16 20"><path d="M8 2c4 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-5 6-11z" fill="#9dd0ee" ${INK} stroke-width="2"/></svg>`;
const NOTA = `<svg viewBox="0 0 24 32"><path d="M10 25V4c2 5 9 5 9 12" fill="none" ${INK} stroke-width="3" stroke-linecap="round"/><ellipse cx="6.5" cy="25.5" rx="4.6" ry="3.6" fill="#ffcb45" ${INK} stroke-width="2.4"/></svg>`;
const NOTE = `<svg viewBox="0 0 34 32"><path d="M10 25V6l18-3v19" fill="none" ${INK} stroke-width="3" stroke-linecap="round"/><ellipse cx="6.5" cy="25.5" rx="4.6" ry="3.6" fill="#7cc4ee" ${INK} stroke-width="2.4"/><ellipse cx="24.5" cy="22.5" rx="4.6" ry="3.6" fill="#7cc4ee" ${INK} stroke-width="2.4"/></svg>`;

// scarica un file .dat compresso con gzip e lo restituisce aperto
export async function scarica(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`modello: ${r.status}`);
  const dati = await r.arrayBuffer();
  const b = new Uint8Array(dati, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return dati; // il server l'ha già scompattato
  return new Response(new Blob([dati]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

// Effetti disegnati sopra la scena. k() = quanto è grande LYKYOU rispetto al riquadro della home (1), per tenere le distanze giuste.
export function effetti(scena, box, k = () => 1) {
  const fx = (classe, x, y, stile, dentro) => {
    const e = document.createElement("div");
    e.className = `tred-fx ${classe}`;
    e.style.cssText = `left:${x * 100}%;top:${y * 100}%;${stile}`;
    e.innerHTML = dentro;
    e.addEventListener("animationend", () => e.remove());
    scena.append(e);
  };
  const caso = (k) => (Math.random() - .5) * k;
  return {
    // un cuore alla volta, piccolo e sempre un po' diverso
    cuore: (x, y) => fx("tred-cuore", x, y, `width:${18 + Math.random() * 16}px;--x:${caso(70)}px;--y:${-60 - Math.random() * 60}px;--r:${caso(44)}deg;animation-duration:${1.2 + Math.random() * .7}s`, CUORE),
    etciu: (x, y, dx, dy) => {
      const W = scena.clientWidth, q0 = k();
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * .16, q = .75 + Math.random() * .5, goccia = i % 3;
        fx("tred-sbuffo", x, y, `width:${goccia ? 15 + Math.random() * 7 : 44}px;--x:${(dx + Math.sin(a) * .9) * W * q * .5}px;--y:${(dy + (.05 + Math.cos(a) * .08) * q0) * W * q}px`, goccia ? GOCCIA : NUVOLA);
      }
      fx("tred-verso", Math.min(.78, x + .29 * q0), Math.max(.08, y - .24 * q0), "", box.dataset.etciu);
    },
    tonfo: (x, y) => {
      navigator.vibrate?.(45);
      for (let i = 0; i < 6; i++) fx("tred-sbuffo", x, y, `width:${30 + i * 5}px;--x:${(i % 2 ? 1 : -1) * (50 + i * 22)}px;--y:${-10 - (i % 3) * 16}px`, NUVOLA);
    },
    sorpresa: (x, y) => fx("tred-verso tred-ehi", x + .16 * k(), Math.max(.02, y - .1 * k()), "", "!"),
    parola: (x, y, testo, classe = "") => fx(`tred-verso ${classe}`, x, y, "", testo),
    nota: (x, y, n) => fx("tred-cuore", x, y, `width:${28 + (n % 3) * 5}px;--x:${n % 2 ? 40 : -40}px;--y:-80px;--r:${caso(30)}deg`, n % 3 ? NOTA : NOTE),
    // stanco: una nuvoletta dalla bocca; la prima volta anche la parola
    sbuffo: (x, y, dx, dy, prima) => {
      for (let i = 0; i < 2; i++) fx("tred-sbuffo tred-lento", x, y, `width:${34 + i * 12}px;--x:${(dx || .02) * scena.clientWidth * (.9 + i * .5) + (i ? 34 : 18)}px;--y:${dy * scena.clientHeight * .5 - 14 + i * 22}px`, NUVOLA);
      if (prima) fx("tred-verso", Math.min(.74, x + .22 * k()), Math.max(.08, y - .24 * k()), "", box.dataset.uff);
    },
  };
}

export async function crea(box, { calmo, perso }) {
  const scena = box.querySelector(".tred-scena"), canvas = scena.querySelector("canvas");
  const eventi = { ...effetti(scena, box), perso };
  const lupo = lykyou(canvas, await scarica(modello), { calmo, suEvento: (e, ...a) => eventi[e]?.(...a) });
  await lupo.pronto;
  if (import.meta.env.DEV) canvas.lupo = lupo; // solo in sviluppo, per le prove
  return lupo;
}

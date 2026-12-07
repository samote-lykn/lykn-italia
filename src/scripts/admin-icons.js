// Icone del pannello admin. Pulsanti solo icona (ib) solo nelle righe delle liste (§31 R-UI-2):
// lì il nome dell'azione sta in aria-label e in title. Le icone del menu sono le stesse del sito (§32).
import { ICONS } from "../lib/icons.js";
const P = {
  ...ICONS,
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  timeline: "M12 2v20M12 6h7M5 12h7M12 18h6",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z",
  grid: "M3 3h7v7H3ZM14 3h7v7h-7ZM14 14h7v7h-7ZM3 14h7v7H3Z",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  plus: "M12 5v14M5 12h14",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  check: "M20 6 9 17l-5-5",
  close: "M18 6 6 18M6 6l12 12",
  hide: "M9.9 4.2A10 10 0 0 1 12 4c7 0 10 8 10 8a17 17 0 0 1-3.2 4.2M6.6 6.6C3.6 8.6 2 12 2 12s3 8 10 8a9.7 9.7 0 0 0 5.4-1.6M14.1 14.1a3 3 0 0 1-4.2-4.2M2 2l20 20",
  save: "M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2ZM17 21v-8H7v8M7 3v5h8",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  menu: "M4 6h16M4 12h16M4 18h16",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  calendar: "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM16 2v4M8 2v4M3 10h18",
  today: "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM16 2v4M8 2v4M3 10h18M12 15.5h.01",
  filter: "M22 3H2l8 9.5V19l4 2v-8.5Z",
  reset: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  refresh: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
  external: "M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
  publish: "M16 16l-4-4-4 4M12 12v9M20.4 18.4A5 5 0 0 0 18 9h-1.3A8 8 0 1 0 3 16.3",
  up: "M12 19V5M5 12l7-7 7 7",
  down: "M12 5v14M19 12l-7 7-7-7",
  prev: "M15 18l-6-6 6-6",
  next: "M9 18l6-6-6-6",
  arrow: "M5 12h14M12 5l7 7-7 7",
  spotify: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM7 9.6c3.5-1 7.5-.6 10.5 1M7.5 12.9c3-.8 6-.4 8.5 1M8 16c2.4-.6 4.6-.3 6.5.8",
  youtube: "M2.5 7.1a2.8 2.8 0 0 1 2-2C6.2 4.6 12 4.6 12 4.6s5.8 0 7.5.5a2.8 2.8 0 0 1 2 2c.5 1.7.5 4.9.5 4.9s0 3.2-.5 4.9a2.8 2.8 0 0 1-2 2c-1.7.5-7.5.5-7.5.5s-5.8 0-7.5-.5a2.8 2.8 0 0 1-2-2C2 15.2 2 12 2 12s0-3.2.5-4.9ZM10 15l5-3-5-3Z",
  login: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3",
};

export const ico = (name, cls = "ico") =>
  `<svg class="${cls}" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="${name === "more" ? 3.2 : 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${P[name]}"/></svg>`;

const q = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Pulsante solo icona. kind: "" (principale) | "ghost". attrs: attributi extra già pronti. */
export const ib = (name, label, attrs = "", kind = "ghost", type = "button") =>
  `<button type="${type}" class="btn icon ${kind}" aria-label="${q(label)}" title="${q(label)}" ${attrs}>${ico(name)}</button>`;

/** Link con aspetto di pulsante solo icona. */
export const il = (name, label, href, attrs = "", kind = "ghost") =>
  `<a class="btn icon ${kind}" href="${q(href)}" aria-label="${q(label)}" title="${q(label)}" ${attrs}>${ico(name)}</a>`;

/** Pulsante con icona e testo visibile (tutto tranne le righe delle tabelle). hint: suggerimento più lungo in title. */
export const bt = (name, text, attrs = "", kind = "ghost", type = "button", hint = "") =>
  `<button type="${type}" class="btn wi ${kind}" ${hint && hint !== text ? `title="${q(hint)}"` : ""} ${attrs}>${ico(name)}<span>${q(text)}</span></button>`;

/** Link con aspetto di pulsante, icona e testo visibile. */
export const lt = (name, text, href, attrs = "", kind = "ghost", hint = "") =>
  `<a class="btn wi ${kind}" href="${q(href)}" ${hint && hint !== text ? `title="${q(hint)}"` : ""} ${attrs}>${ico(name)}<span>${q(text)}</span></a>`;

// Figure di Hairline (MIT) per la pagina 404 e le pagine vuote (R-DIA-13): solo decorazione, si caricano solo se servono.
import { loupe, drawer } from "../vendor/hairline.js";
import { reduceMotion } from "./effetti.js";
const FIGURE = { loupe, drawer };
document.querySelectorAll("[data-figura]").forEach((el) => FIGURE[el.dataset.figura]?.(el, { theme: "light", intensity: reduceMotion ? 0 : 1 }));

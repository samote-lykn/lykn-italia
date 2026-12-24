// Destinatari dei messaggi della bacheca LYKNYOU (spec §21.4, R-LY-11..15).
// L'elenco vero sta in Firestore (lists/recipients) e si modifica dal pannello admin;
// quello di partenza viene da CONFIG.people, con i colori delle carte dei membri.
import { CONFIG } from "../../site.config.mjs";
import { TINTS, BASE_COLORS } from "./util.js";

export const GROUP = "lykn"; // destinatario dei messaggi vecchi senza "to" (R-LY-15)
export const RECIPIENTS_DOC = ["lists", "recipients"];

/** [{ id, name, color, hidden }] — color è un nome di TINTS ("oro"…), "holo" per il gruppo, "" = nessuno. */
export function defaultRecipients(pages = []) {
  return (CONFIG.people || []).map(([id, name]) => {
    const page = pages.find((p) => p.type === "member" && p.slug === id);
    return { id, name, color: id === GROUP ? "holo" : page?.color || BASE_COLORS[id] || "", hidden: false };
  });
}

/** Colore CSS del foglietto: "holo" = tutto il gruppo, giallo (gestito in CSS), altrimenti un colore delle carte. */
export const tintOf = (r) => (!r || r.color === "holo" ? "" : TINTS[r.color] || TINTS[BASE_COLORS[r.id]] || TINTS.default);

/** Il documento salvato: items + ids (i codici scrivibili, letti dalle regole di Firestore, R-LY-14). */
export const recipientsDoc = (items) => ({ items, ids: items.filter((r) => !r.hidden).map((r) => r.id) });

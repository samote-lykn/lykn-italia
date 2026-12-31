// Recipients of the LYKYOU board messages (spec §21.4, R-LY-11..15).
// The real list is in Firestore (lists/recipients) and is edited from the admin panel;
// the initial one comes from CONFIG.people, with the colours of the member cards.
import { CONFIG } from "../../site.config.mjs";
import { TINTS, BASE_COLORS } from "./util.js";

export const GROUP = "lykn"; // recipient of old messages without "to" (R-LY-15)
export const RECIPIENTS_DOC = ["lists", "recipients"];

/** [{ id, name, color, hidden }] — color is a TINTS name ("oro"…, saved in the database), "holo" for the group, "" = none. */
export function defaultRecipients(pages = []) {
  return (CONFIG.people || []).map(([id, name]) => {
    const page = pages.find((p) => p.type === "member" && p.slug === id);
    return { id, name, color: id === GROUP ? "holo" : page?.color || BASE_COLORS[id] || "", hidden: false };
  });
}

/** CSS colour of the note: "holo" = the whole group, yellow (handled in CSS), otherwise one of the card colours. */
export const tintOf = (r) => (!r || r.color === "holo" ? "" : TINTS[r.color] || TINTS[BASE_COLORS[r.id]] || TINTS.default);

/** The saved document: items + ids (the allowed codes, read by the Firestore rules, R-LY-14). */
export const recipientsDoc = (items) => ({ items, ids: items.filter((r) => !r.hidden).map((r) => r.id) });

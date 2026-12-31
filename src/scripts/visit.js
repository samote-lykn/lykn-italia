// "News since the last visit" (spec §42, R-DIA-10). Only the date of the site seen last time stays in the browser:
// an event is new if it was added later. We use the publication date, not the time of the visit, because an event
// entered in the panel shows on the site only at the next publication.
const BREAK = 30 * 60000; // after half an hour without open pages a new visit starts
const build = document.documentElement.dataset.build || "";

function stored() {
  const now = JSON.parse(localStorage.getItem("lastVisit"));
  if (now) return now;
  // before the rename the same data was saved in Italian: { prima, vista, ora }
  const old = JSON.parse(localStorage.getItem("visita"));
  localStorage.removeItem("visita");
  return old && { before: old.prima, seen: old.vista, at: old.ora };
}
function read() {
  let v = null;
  try { v = stored(); } catch {}
  const now = Date.now();
  if (!v?.seen) v = { before: "", seen: build, at: now };
  else if (now - v.at > BREAK) v = { before: v.seen, seen: build, at: now };
  else v = { before: v.before || "", seen: build, at: now };
  try { localStorage.setItem("lastVisit", JSON.stringify(v)); } catch {}
  return v.before;
}
/** Date of the site seen on the previous visit, or "" on the first visit (no stars). */
export const previousVisit = read();
export const isNewEvent = (createdAt) => Boolean(previousVisit && createdAt && createdAt > previousVisit);

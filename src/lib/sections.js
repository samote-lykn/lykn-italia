// Site sections that can be switched on and off from the panel (spec §28, R-SEZ-1).
// key: name of the switch in settings/site.sections; path: address (under /en/ too);
// cols: database collections shown by the section (R-SEZ-4: with the section off they can't be read from outside).
// Home and Privacy are not here: they are always on.
export const SITE_SECTIONS = [
  { key: "events", label: "Eventi", path: "/events/", cols: ["events"] },
  { key: "board", label: "LYKYOU (bacheca dei messaggi)", path: "/fan/", cols: [] },
  { key: "bio", label: "LYKN (biografia, membri, timeline, premi)", path: "/bio/", cols: ["pages", "timeline", "awards"] },
  { key: "video", label: "Video", path: "/video/", cols: ["videos"] },
  { key: "music", label: "Musica", path: "/music/", cols: ["releases"] },
  { key: "news", label: "News", path: "/news/", cols: ["posts"] },
  { key: "fanpage", label: "Fanpage (chi siamo e contatti)", path: "/contacts/", cols: [] },
  { key: "cinema", label: "Cinema", path: "/cinema/", cols: ["screen"] },
  { key: "photocard", label: "Photocard", path: "/photocard/", cols: ["photocards"] },
  { key: "games", label: "Giochi", path: "/games/", cols: ["memory", "quiz", "persona"] },
  { key: "world", label: "Il mondo di LYKYOU", path: "/world/", cols: [] },
];

// Home blocks without a page of their own (spec §50, R-3D-4): same switch, no address to remove.
export const HOME_BLOCKS = [{ key: "lykyou3d", label: "LYKYOU in 3D (blocco della home)" }];

// New sections that stay off until switched on from the panel (spec §51, R-MON-3).
const OFF_BY_DEFAULT = new Set(["world"]);

/** A section is on unless explicitly switched off (existing sites stay as they are). */
export const isOn = (settings, key) => (OFF_BY_DEFAULT.has(key) ? settings?.sections?.[key] === true : settings?.sections?.[key] !== false);

/** Like isOn, but locally it also shows the sections still being tried out. */
export const isShown = (settings, key) => isOn(settings, key) || (import.meta.env.DEV && OFF_BY_DEFAULT.has(key));

/** Section a path belongs to (without /en), or undefined. */
export const sectionOf = (path) => SITE_SECTIONS.find((s) => path.startsWith(s.path));

// Sezioni del sito che si possono accendere e spegnere dal pannello (spec §28, R-SEZ-1).
// key: nome dell'interruttore in settings/site.sections; path: indirizzo (anche sotto /en/);
// cols: raccolte del database che la sezione mostra (R-SEZ-4: con la sezione spenta non si leggono dall'esterno).
// Home e Privacy non sono qui: restano sempre accese.
export const SITE_SECTIONS = [
  { key: "events", label: "Eventi", path: "/eventi/", cols: ["events"] },
  { key: "board", label: "LYKYOU (bacheca dei messaggi)", path: "/fan/", cols: [] },
  { key: "bio", label: "LYKN (biografia, membri, timeline, premi)", path: "/bio/", cols: ["pages", "timeline", "awards"] },
  { key: "video", label: "Video", path: "/video/", cols: ["videos"] },
  { key: "music", label: "Musica", path: "/musica/", cols: ["releases"] },
  { key: "news", label: "News", path: "/news/", cols: ["posts"] },
  { key: "fanpage", label: "Fanpage (chi siamo e contatti)", path: "/contatti/", cols: [] },
  { key: "cinema", label: "Cinema", path: "/cinema/", cols: ["screen"] },
  { key: "photocard", label: "Photocard", path: "/photocard/", cols: ["photocards"] },
  { key: "games", label: "Giochi", path: "/giochi/", cols: ["memory", "quiz", "persona"] },
  { key: "world", label: "Il mondo di LYKYOU", path: "/mondo/", cols: [] },
];

// Blocchi della home senza una pagina propria (spec §50, R-3D-4): stesso interruttore, nessun indirizzo da togliere.
export const HOME_BLOCKS = [{ key: "lykyou3d", label: "LYKYOU in 3D (blocco della home)" }];

// Sezioni nuove che restano spente finché non le si accende dal pannello (spec §51, R-MON-3).
const SPENTE = new Set(["world"]);

/** Una sezione è accesa se non è stata spenta esplicitamente (i siti esistenti restano come sono). */
export const isOn = (settings, key) => (SPENTE.has(key) ? settings?.sections?.[key] === true : settings?.sections?.[key] !== false);

/** Come isOn, ma in locale mostra anche le sezioni ancora in prova. */
export const siVede = (settings, key) => isOn(settings, key) || (import.meta.env.DEV && SPENTE.has(key));

/** Sezione a cui appartiene un percorso (senza /en), o undefined. */
export const sectionOf = (path) => SITE_SECTIONS.find((s) => path.startsWith(s.path));

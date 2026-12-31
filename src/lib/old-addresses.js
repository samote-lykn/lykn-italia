// Until December 2026 the addresses were in Italian. Shared links, search results and calendar apps still use them:
// after every build each old address gets a small page that leads to the new one.
import { access, copyFile, mkdir, readdir, writeFile } from "node:fs/promises";

/** Old folder → new folder, under /en/ too. */
export const OLD_PATHS = { eventi: "events", musica: "music", giochi: "games", mondo: "world", contatti: "contacts" };
export const OLD_CALENDAR = "calendario.ics", CALENDAR = "calendar.ics";

/** New address for an old path without the base ("en/eventi/abc/" → "en/events/abc/"), or null. */
export function newPath(path) {
  const [, en, first, rest] = path.match(/^(en\/)?([^/]+)(.*)$/) || [];
  if (first === OLD_CALENDAR) return (en || "") + CALENDAR;
  return Object.hasOwn(OLD_PATHS, first ?? "") ? (en || "") + OLD_PATHS[first] + rest : null;
}

// the script keeps filters and anchors (?people=…, #…); without JavaScript the plain redirect works
const redirectPage = (to, abs, en) => `<!doctype html>
<html lang="${en ? "en" : "it"}">
<head>
<meta charset="utf-8">
<title>LYKN Italia</title>
<link rel="canonical" href="${abs}">
<meta name="robots" content="noindex">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=${to}"></noscript>
</head>
<body><a href="${to}">${en ? "This page has moved" : "Questa pagina ha cambiato indirizzo"}</a></body>
</html>
`;

/** Writes the old addresses in the built site. root: folder with the final "/"; only pages that exist get one. */
export async function writeOldAddresses(root, { base, siteUrl }) {
  let n = 0;
  const exists = (path) => access(path).then(() => true, () => false);
  const walk = async (oldDir, newDir, en) => {
    if (!(await exists(root + newDir))) return; // section switched off
    for (const f of await readdir(root + newDir, { withFileTypes: true })) {
      if (f.isDirectory()) await walk(`${oldDir}${f.name}/`, `${newDir}${f.name}/`, en);
      else if (f.name === "index.html") {
        const to = base + newDir.split("/").map(encodeURIComponent).join("/");
        await mkdir(root + oldDir, { recursive: true });
        await writeFile(root + oldDir + "index.html", redirectPage(to, siteUrl + to, en));
        n++;
      }
    }
  };
  for (const lang of ["", "en/"]) {
    for (const [old, now] of Object.entries(OLD_PATHS)) await walk(`${lang}${old}/`, `${lang}${now}/`, Boolean(lang));
    // calendar apps don't follow a page: the old file stays a real calendar
    if (await exists(root + lang + CALENDAR)) await copyFile(root + lang + CALENDAR, root + lang + OLD_CALENDAR);
  }
  return n;
}

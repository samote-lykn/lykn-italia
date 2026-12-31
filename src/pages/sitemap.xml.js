// sitemap.xml generated at every build (R-SEO-10, R-I18N-4): every page in Italian and English, with the alternates.
// Leaves out admin, privacy and 404.
import { getEvents, getPosts, getReleases, getPages, getMeta, getSettings } from "../lib/data.js";
import { isOn, sectionOf } from "../lib/sections.js";
import { abs } from "../lib/seo.js";
import { lp } from "../lib/i18n.js";

export async function GET() {
  const [events, posts, releases, pages, meta, settings] = await Promise.all([getEvents(), getPosts(), getReleases(), getPages(), getMeta(), getSettings()]);
  const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);
  const updated = day(meta.updatedAt);
  const urls = [
    ["/", updated], ["/events/", updated], ["/video/", updated], ["/music/", updated],
    ["/news/", updated], ["/bio/", updated], ["/fan/"], ["/contacts/"], ["/cinema/", updated], ["/photocard/", updated], ["/games/", updated], ["/world/"],
    ...events.map((e) => [`/events/${e.slug}/`, e.updatedAt ? day(e.updatedAt) : undefined]),
    ...releases.map((r) => [`/music/${r.slug}/`, day(r.updatedAt || r.date)]),
    ...posts.map((p) => [`/news/${p.slug}/`, day(p.updatedAt || p.date)]),
    ...pages.map((p) => [`/bio/${p.slug}/`, p.updatedAt ? day(p.updatedAt) : undefined]),
  ].filter(([p]) => { const s = sectionOf(p); return !s || isOn(settings, s.key); }); // §28: no sections switched off
  const alt = (p) => ["it", "en"].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(lp(l, p))}"/>`).join("") +
    `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(lp("en", p))}"/>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.flatMap(([p, lm]) => ["it", "en"].map((l) => `  <url><loc>${abs(lp(l, p))}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ""}${alt(p)}</url>`)).join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}

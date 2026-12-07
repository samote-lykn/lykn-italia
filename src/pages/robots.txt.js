import { abs } from "../lib/seo.js";
export function GET() {
  return new Response(`User-agent: *\nAllow: /\nDisallow: ${new URL(abs("/admin/")).pathname}\n\nSitemap: ${abs("/sitemap.xml")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

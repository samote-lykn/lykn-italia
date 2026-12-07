import { defineConfig } from "astro/config";
// .env (valori di Firebase) va letto prima di site.config.mjs: questo file e il passaggio finale della build girano fuori da Vite
try { process.loadEnvFile(); } catch {}
const { CONFIG } = await import("./site.config.mjs");
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// §28 R-SEZ-3: le pagine di una sezione spenta dal pannello non vengono pubblicate.
// Scrivendo l'indirizzo a mano si arriva alla pagina 404.
const sectionsOff = {
  name: "sections-off",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const { getSettings } = await import("./src/lib/data.js");
      const { SITE_SECTIONS, isOn } = await import("./src/lib/sections.js");
      const settings = await getSettings();
      const root = fileURLToPath(dir);
      for (const s of SITE_SECTIONS.filter((x) => !isOn(settings, x.key))) {
        for (const p of [s.path, "/en" + s.path]) await rm(root + p.slice(1), { recursive: true, force: true });
        logger.info(`sezione spenta, pagine tolte: ${s.path}`);
      }
    },
  },
};

export default defineConfig({
  site: CONFIG.siteUrl,
  base: CONFIG.base,
  trailingSlash: "always",
  integrations: [sectionsOff],
  build: { format: "directory" },
  // Sito in italiano e inglese (spec §18): italiano all'indirizzo principale, inglese sotto /en/.
  i18n: { locales: ["it", "en"], defaultLocale: "it", routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false } },
});

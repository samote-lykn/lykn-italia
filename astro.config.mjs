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
        // §42 R-DIA-11: senza la sezione Eventi non c'è nemmeno il calendario da seguire
        if (s.key === "events") for (const p of ["calendario.ics", "en/calendario.ics"]) await rm(root + p, { force: true });
        logger.info(`sezione spenta, pagine tolte: ${s.path}`);
      }
    },
  },
};

// Barra per lasciare note a Claude Code sulla pagina: solo con "npm run dev", mai nella build.
const agentationDev = {
  name: "agentation-dev",
  hooks: {
    "astro:config:setup": ({ command, injectScript, updateConfig }) => {
      if (command !== "dev") return;
      injectScript("page", 'import "/src/dev/agentation.js";');
      updateConfig({ vite: { optimizeDeps: { include: ["react", "react-dom/client", "agentation", "three"] } } });
    },
  },
};

// In sviluppo Astro mostra una sua pagina "404: Not Found" fuori da /lykn-italia/ o senza la "/" finale.
// Qui si fa come online: la radice porta alla home, manca la "/" → si aggiunge, il resto → la nostra pagina 404.
const pagina404Dev = {
  name: "pagina-404-dev",
  apply: "serve",
  enforce: "post", // Astro mette i suoi controlli in cima alla fila: il nostro va aggiunto dopo, davanti ai suoi
  configureServer: (server) => () => {
    const base = CONFIG.base;
    const handle = (req, res, next) => {
      const [path, query] = (req.originalUrl || req.url).split("?");
      const page = req.method === "GET" && (req.headers.accept || "").includes("text/html") && !/\.\w+$|\/@|\/_|\/node_modules\//.test(path);
      const go = (to) => { res.writeHead(302, { Location: to + (query ? "?" + query : "") }); res.end(); };
      if (!page) return next();
      if (path === "/" || path + "/" === base) return go(base);
      if (!path.startsWith(base)) return go(base + "404/");
      if (!path.endsWith("/")) return go(path + "/");
      next();
    };
    server.middlewares.stack.unshift({ route: "", handle });
  },
};

export default defineConfig({
  site: CONFIG.siteUrl,
  base: CONFIG.base,
  trailingSlash: "always",
  integrations: [sectionsOff, agentationDev],
  vite: { plugins: [pagina404Dev] },
  build: { format: "directory" },
  // Sito in italiano e inglese (spec §18): italiano all'indirizzo principale, inglese sotto /en/.
  i18n: { locales: ["it", "en"], defaultLocale: "it", routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false } },
});

import { defineConfig } from "astro/config";
// .env (Firebase values) must be read before site.config.mjs: this file and the last build step run outside Vite
try { process.loadEnvFile(); } catch {}
const { CONFIG } = await import("./site.config.mjs");
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { newPath, writeOldAddresses } from "./src/lib/old-addresses.js";

// §28 R-SEZ-3: the pages of a section switched off in the panel are not published.
// Typing the address by hand leads to the 404 page.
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
        // §42 R-DIA-11: without the Events section there is no calendar to follow either
        if (s.key === "events") for (const p of ["calendar.ics", "en/calendar.ics"]) await rm(root + p, { force: true });
        logger.info(`section off, pages removed: ${s.path}`);
      }
    },
  },
};

// The Italian addresses used before the rename. It runs after sectionsOff, so a section switched off gets no old address either.
const oldAddresses = {
  name: "old-addresses",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      logger.info(`old addresses redirected: ${await writeOldAddresses(fileURLToPath(dir), CONFIG)}`);
    },
  },
};

// Toolbar to leave notes for Claude Code on the page: only with "npm run dev", never in the build.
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

// In development Astro shows its own "404: Not Found" page outside /lykn-italia/ or without the final "/".
// Here we do as online: the root leads home, a missing "/" is added, everything else → our 404 page.
const page404Dev = {
  name: "page-404-dev",
  apply: "serve",
  enforce: "post", // Astro puts its checks at the head of the queue: ours is added later, ahead of them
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
      const moved = newPath(path.slice(base.length));
      if (moved) return go(base + moved);
      next();
    };
    server.middlewares.stack.unshift({ route: "", handle });
  },
};

export default defineConfig({
  site: CONFIG.siteUrl,
  base: CONFIG.base,
  trailingSlash: "always",
  integrations: [sectionsOff, oldAddresses, agentationDev],
  vite: { plugins: [page404Dev] },
  build: { format: "directory" },
  // Site in Italian and English (spec §18): Italian at the main address, English under /en/.
  i18n: { locales: ["it", "en"], defaultLocale: "it", routing: { prefixDefaultLocale: false, redirectToDefaultLocale: false } },
});

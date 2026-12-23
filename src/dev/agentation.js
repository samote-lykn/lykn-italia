// Barra di Agentation: evidenzi una parte della pagina, scrivi cosa cambiare e Claude Code legge la nota.
// Caricata solo da "npm run dev" (vedi astro.config.mjs): non entra mai nel sito pubblicato.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Agentation } from "agentation";

const posto = document.createElement("div");
posto.id = "agentation-dev";
document.body.append(posto);
createRoot(posto).render(createElement(Agentation, { endpoint: "http://localhost:4747", useHashLocation: true, appName: "LYKN Italia" }));

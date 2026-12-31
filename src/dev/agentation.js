// Agentation toolbar: highlight a part of the page, write what to change and Claude Code reads the note.
// Loaded only by "npm run dev" (see astro.config.mjs): it never enters the published site.
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Agentation } from "agentation";

const host = document.createElement("div");
host.id = "agentation-dev";
document.body.append(host);
createRoot(host).render(createElement(Agentation, { endpoint: "http://localhost:4747", useHashLocation: true, appName: "LYKN Italia" }));

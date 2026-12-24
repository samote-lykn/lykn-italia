# LYKYOU come logo (specifica §46)

`lykyouLogo.ts` disegna quattro versioni, tutte 1080 × 1080 con sfondo trasparente. Usa la stessa testa di `../404/lykyou404.ts`.

| Versione | Originale | Dove si usa (`public/`) |
|---|---|---|
| `lykyouLogo` | `logo.png` | non usata, di riserva |
| `lykyouLogoS`, linee spesse | `logo-piccolo.png` | non usata, di riserva |
| `lykyouFlag` | `logo-italia.png` | `logo.webp` (caricamento), `logo-512.png`, `og-default.png` |
| `lykyouFlagS`, linee spesse | `logo-italia-piccolo.png` | `logo-italia.webp` (header), `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` |

Per rifarlo serve un progetto di [anidoodle](https://github.com/alexgreensh/anidoodle) 0.10.2, come per la 404.
Copia `lykyouLogo.ts` e `lykyou404.ts` in `src/canvas-core/`. Per ogni versione serve anche un file che la avvia
in `src/hosts/`, come `../404/page-lykyou404.ts`, e, per le tre diverse da `lykyouLogo`, un file con il suo nome
in `src/canvas-core/` che la riesporta (`export { lykyouFlagS } from "./lykyouLogo";`). Poi:

    node tools/still.mjs lykyouFlagS --out out/logo-italia-piccolo.png

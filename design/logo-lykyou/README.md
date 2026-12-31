# LYKYOU as a logo (spec §46)

`lykyouLogo.ts` draws four versions, all 1080 × 1080 with a transparent background. It uses the same head as `../404/lykyou404.ts`.

| Version | Original | Where it is used (`public/`) |
|---|---|---|
| `lykyouLogo` | `logo.png` | not used, spare |
| `lykyouLogoS`, thick lines | `logo-small.png` | not used, spare |
| `lykyouFlag` | `logo-italia.png` | `logo.webp` (loading), `logo-512.png`, `og-default.png` |
| `lykyouFlagS`, thick lines | `logo-italia-small.png` | `logo-italia.webp` (header), `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png` |

To make them again you need an [anidoodle](https://github.com/alexgreensh/anidoodle) 0.10.2 project, as for the 404.
Copy `lykyouLogo.ts` and `lykyou404.ts` into `src/canvas-core/`. Each version also needs a file that starts it
in `src/hosts/`, like `../404/page-lykyou404.ts`, and, for the three other than `lykyouLogo`, a file with its name
in `src/canvas-core/` that re-exports it (`export { lykyouFlagS } from "./lykyouLogo";`). Then:

    node tools/still.mjs lykyouFlagS --out out/logo-italia-small.png

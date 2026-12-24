# LYKYOU cancellato a metà (specifica §45)

- `lykyou404.ts`: il disegno, fatto tutto in codice. `page-lykyou404.ts`: il file che lo avvia.
- `lykyou-404.png`: l'originale grande (2000 × 2120, sfondo trasparente).
- `public/img/lykyou-404.webp`: la versione usata dal sito (800 × 848).

Per rifarlo serve un progetto di [anidoodle](https://github.com/alexgreensh/anidoodle) 0.10.2 (`scaffold.mjs`):
copia `lykyou404.ts` in `src/canvas-core/` e `page-lykyou404.ts` in `src/hosts/`, poi

    node tools/still.mjs lykyou404 --out out/lykyou-404.png --scale 2

Infine riducilo a 800 px di larghezza in WebP, qualità 86.

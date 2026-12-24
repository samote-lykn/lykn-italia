# Stile doodle (specifica §47)

- `lykyouDoodle.ts`: tutti i disegni e le cornici, fatti in codice. Usa le forme di `../404/lykyou404.ts`.
- `immagini.mjs`: trasforma i PNG grandi nelle immagini leggere di `src/assets/doodle/` e `public/img/doodle/`.
- `grana.mjs`: crea le macchie di acquerello che si ripetono (`src/assets/doodle/grana.webp`).
- Le icone del menu sono in `src/lib/icons.js`, lo stile in `src/styles/doodle.css`.

Per rifare i disegni serve un progetto di [anidoodle](https://github.com/alexgreensh/anidoodle) 0.10.2 (`scaffold.mjs`):
copia i due file `.ts` in `src/canvas-core/`, crea per ogni disegno un file con il suo nome che lo riesporta, poi

    node tools/still.mjs stTesta --out png/stTesta.png --scale 2

e infine `node design/doodle/immagini.mjs png`.

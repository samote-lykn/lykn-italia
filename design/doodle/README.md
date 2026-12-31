# Doodle style (spec §47)

- `lykyouDoodle.ts`: all the drawings and frames, made in code. It uses the shapes of `../404/lykyou404.ts`.
- `images.mjs`: turns the large PNGs into the light images of `src/assets/doodle/` and `public/img/doodle/`.
- `grain.mjs`: makes the repeating watercolour stains (`src/assets/doodle/grain.webp`).
- The menu icons are in `src/lib/icons.js`, the style in `src/styles/doodle.css`.

To make the drawings again you need an [anidoodle](https://github.com/alexgreensh/anidoodle) 0.10.2 project (`scaffold.mjs`):
copy the two `.ts` files into `src/canvas-core/`, add for each drawing a file with its name that re-exports it, then

    node tools/still.mjs stHead --out png/stHead.png --scale 2

and finally `node design/doodle/images.mjs png`.

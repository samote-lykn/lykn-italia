# LYKYOU half rubbed out (spec §45)

- `lykyou404.ts`: the drawing, made entirely in code. `page-lykyou404.ts`: the file that starts it.
- `lykyou-404.png`: the large original (2000 × 2120, transparent background).
- `public/img/lykyou-404.webp`: the version used by the site (800 × 848).

To make it again you need an [anidoodle](https://github.com/alexgreensh/anidoodle) 0.10.2 project (`scaffold.mjs`):
copy `lykyou404.ts` into `src/canvas-core/` and `page-lykyou404.ts` into `src/hosts/`, then

    node tools/still.mjs lykyou404 --out out/lykyou-404.png --scale 2

Finally shrink it to 800 px wide in WebP, quality 86.

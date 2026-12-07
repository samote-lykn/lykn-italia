// Cartina del mondo per la bacheca (spec §19, R-MAP-6): SVG generato SOLO durante la build.
// Dati: Natural Earth 1:110m (pubblico dominio) dal pacchetto world-atlas. Nel browser non arriva nessuna libreria.
import world from "world-atlas/countries-110m.json" with { type: "json" };
import { feature } from "topojson-client";
import { geoEqualEarth, geoPath } from "d3-geo";
import countries from "i18n-iso-countries";

// paesi senza codice numerico nei dati
const BY_NAME = { Kosovo: "XK", "N. Cyprus": "CY", Somaliland: "SO" };
export const MAP_W = 960, MAP_H = 470;

let cache;
/** [{ code: "IT", d: "M…" }] — Antartide esclusa. */
export function worldPaths() {
  if (cache) return cache;
  const all = feature(world, world.objects.countries).features.filter((f) => f.id !== "010");
  const projection = geoEqualEarth().fitExtent([[4, 4], [MAP_W - 4, MAP_H - 4]], { type: "FeatureCollection", features: all });
  const path = geoPath(projection).digits(1);
  cache = all
    .map((f) => ({ code: (f.id && countries.numericToAlpha2(f.id)) || BY_NAME[f.properties.name] || "", d: path(f) }))
    .filter((p) => p.code && p.d);
  return cache;
}

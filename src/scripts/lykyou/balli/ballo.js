// Legge una coreografia: a ogni istante dice la posa di LYKYOU (spec §52). I brani stanno in un file ciascuno.
const VOCI = ["pD", "pS", "gD", "gS", "lato", "fianchi", "bacino", "giu", "storto", "china", "gira", "tX", "tY", "tZ", "felice", "ammicca", "netto"];
const PASSAGGIO = .5; // battiti: arriva alla posa di scatto, poi la tiene
const RIPOSO = [2.75, 2.6, .2, -.5]; // zampa lungo il corpo: x verso il suo lato, y, z in avanti, gomito (su +, giù -)

export function ballo(brano, calmo) {
  const battito = 60 / brano.bpm, battiti = brano.battiti + brano.fine.battiti;
  const tutte = [[0, {}], ...brano.pose, ...brano.fine.pose.map(([b, p]) => [b + brano.battiti, p])];
  tutte.push([battiti, {}]);
  // con "riduci animazioni": solo le zampe e la testa, piano
  const K = calmo ? { storto: .3, fianchi: .35, tX: .4, tY: .4, tZ: .4, felice: 1, ammicca: 1, netto: 1 } : null, KM = calmo ? .5 : 1;
  const zampa = (a = RIPOSO, z = RIPOSO, k) => RIPOSO.map((r, i) => { const da = a[i] ?? r, al = z[i] ?? r; return r + (da + (al - da) * k - r) * (i < 3 ? KM : 1); });
  return {
    battito, durata: battiti * battito,
    posa(t) {
      const b = t / battito, out = {};
      let i = 1;
      while (i < tutte.length - 1 && tutte[i][0] < b) i++;
      const [ta, a] = tutte[i - 1], [tb, z] = tutte[i], m = Math.min(tb - ta, calmo ? 1 : PASSAGGIO);
      const x = Math.min(1, Math.max(0, (b - tb + m) / m)), k = x * x * (3 - 2 * x);
      for (const v of VOCI) out[v] = ((a[v] || 0) * (1 - k) + (z[v] || 0) * k) * (K ? K[v] || 0 : 1);
      out.mD = zampa(a.mD, z.mD, k); out.mS = zampa(a.mS, z.mS, k);
      out.salto = calmo ? 0 : (z.su || 0) * 4 * x * (1 - x);
      // il piede che cambia posto si stacca da terra
      const arco = calmo ? 0 : 4 * x * (1 - x), alza = (v) => arco * Math.min(.75, Math.abs((z[v] || 0) - (a[v] || 0)) * .5);
      out.alzaD = alza("pD"); out.alzaS = alza("pS");
      return out;
    },
  };
}

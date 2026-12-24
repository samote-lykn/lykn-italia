// Il ritornello di ฉ่ำ (CHARM), dalla dance practice ufficiale (spec §52). Ogni posa dice a quale battito si arriva.
// Destra (D) e sinistra (S) sono quelle dello schermo. Le voci che mancano valgono zero (le zampe: lungo il corpo):
//   mD mS = dove va la zampa: [x verso il suo lato (negativo: davanti al corpo, dall'altra parte), y altezza, z in avanti, gomito su + o giù -]
//   pD pS = piede in fuori (negativo: verso l'altro), gD gS = ginocchio su
//   lato = tutto il corpo di lato, fianchi = solo i fianchi, bacino = fianchi avanti (+) o indietro (-), giu = quanto si abbassa,
//   storto = busto inclinato (+ a sinistra), china = busto in avanti, gira = corpo girato, tX tY tZ = testa,
//   su = saltello durante il passaggio, felice, ammicca, netto = gomiti a spigolo (1) invece che morbidi (0)
const GUANCIA = [3.5, 5.3, 2, -1], ALTO = [4, 6.7, 1.5, -.6], FUORI = [4.5, 3.9, .8, -.5], FIANCO = [2.1, 1.7, 1.3, .1];
const PETTO = [-.3, 3.1, 2.3, -.3], PANCIA = [.45, 2.1, 2.3, 0];
const POSA = { mD: PANCIA, mS: PANCIA, pD: .7, pS: .7, giu: .24 };
const MEZZO = [3.3, 4.7, 2, -1], TESTA = [3.6, 6.7, 1.8, -.4];
const ORECCHIO = [2.7, 8.3, 1.6, .5], SQUADRA = { mD: [3.4, 1.5, .6, .6], mS: [3.3, 1.4, .7, .6], netto: 1 }; // gomiti in fuori alle spalle, avambracci giù dritti
const CONSERTE = { mD: [-.9, 3.1, 2.4, -.2], mS: [-.9, 2.5, 2.6, -.2], gira: .65, pD: .4, pS: .4, tY: -.25 };
const SULLA_TESTA = { mD: [2.3, 8.5, 1.7, 1], mS: [2.3, 8.5, 1.7, 1], pD: .3, pS: .3, giu: .12 };
const DONDOLA = { gira: .7, tY: -.2, mD: [2.6, 2.3, -.4, -.5], mS: [1.6, 2.6, 2.1, -.5] }, DONDOLA2 = { ...DONDOLA, mD: [1.6, 2.6, 2.1, -.5], mS: [2.6, 2.3, -.4, -.5] };
const FINALE = { mD: GUANCIA, mS: FIANCO, storto: -.1, lato: .3, fianchi: .8, tZ: -.18, pD: .5, pS: .7, giu: .12, ammicca: 1 };
// camminata: a che punto sta il corpo e dove sono i due piedi, tutti nella stessa misura (0 = al suo posto, + a destra)
const passo = (corpo, piedeD, piedeS, altro) => ({ lato: corpo, pD: piedeD, pS: -piedeS, ...altro });
const verso = (v, su) => ({ gira: .38 * v, tY: .1 * v, felice: 1, mD: su ? TESTA : MEZZO, mS: su ? MEZZO : TESTA });

export const CHARM = {
  nome: "ฉ่ำ (CHARM)", video: "tffNejYFJH0", inizio: 109.5, bpm: 112, battiti: 32,
  // passi corretti uno per uno guardando il video; da 1:55 (10) cammina davvero, da 1:58 (16) comincia la seconda metà
  pose: [
    [.3, { mD: [3.7, 6.03, 2, -1], mS: [-.82, 2.89, 2.2, -.2], giu: .5, storto: -.12, china: .16, lato: .85, fianchi: .75, tX: .1, tZ: -.2, pD: 1.93, pS: -.95 }], // Giù a destra, una zampa attraversa
    [1, { mD: [3.5, 5.3, 2, -1], mS: [2.1, 1.7, 1.3, .1], giu: -.11, storto: .04, lato: 1.41, fianchi: -.5, pS: .14, pD: 1.05 }], // Passo largo, zampa al fianco
    [1.4, { mD: [3.5, 5.3, 2, -1], mS: [3.42, 1.31, .8, -.5], giu: -.01, storto: .08, lato: 1.46, fianchi: -.95, pS: 1, pD: .54, tZ: .14, felice: 1 }], // La zampa si apre
    [1.8, { mD: [3.5, 5.3, 2, -1], mS: [2.04, 5.8, 1.5, -.6], giu: -.22, storto: .08, lato: .51, fianchi: .5, pS: .95, pD: 1.05, tZ: .02, felice: 1 }], // La zampa sale
    [2.3, { mD: [3.5, 5.3, 2, -1], mS: [-.78, 2.49, 2.2, -.2], giu: .5, storto: -.12, china: .16, lato: .85, fianchi: .75, tX: .1, tZ: -.2, pD: 1.05, pS: -.95 }], // Giù a destra, seconda volta
    [3, { mD: [3.5, 5.3, 2, -1], mS: [2.1, 1.7, 1.3, .1], giu: -.11, storto: .04, lato: 1.07, fianchi: -.5, pS: 1, pD: 1.05 }], // Passo largo
    [3.4, { mD: [3.14, 6.51, 2, -1], mS: [2.98, .93, .8, -.5], giu: .04, storto: .08, lato: 1.35, fianchi: -.95, pS: 1, pD: 1.05, tZ: .14, felice: 1 }], // La zampa si apre
    [3.8, { mD: [3.5, 5.3, 2, -1], mS: [2.49, 6.18, 1.5, -.6], giu: -.3, storto: .08, lato: .78, fianchi: .5, pS: -.32, pD: 1.05, tZ: .02, felice: 1 }], // La zampa sale
    [4.2, { mD: [3.5, 5.3, 2, -1], mS: [-.77, 2.21, 2.2, -.2], giu: .5, storto: -.12, china: .16, lato: .85, fianchi: .75, tX: .1, tZ: -.2, pD: 1.05, pS: -.95 }], // Giù a destra, terza volta
    [4.8, { mD: [3.5, 5.3, 2, -1], mS: [2.1, 1.7, 1.3, .1], giu: -.03, storto: .04, lato: .89, fianchi: -.5, pS: 1, pD: 1.05 }], // Passo largo
    [5.2, { mD: [1.25, 3.95, 2.6, -.8], mS: [2.81, 3.24, .5, -.65], giu: -.3, storto: .08, lato: .85, fianchi: -.95, pS: 1, pD: .35, tZ: .14, felice: 1 }], // La zampa si apre
    [5.4, { mD: [1.14, 2.53, 2.45, -1.5], mS: [1.43, 2.06, .9, -1.5], giu: -.15, storto: .04, lato: .43, fianchi: -.32, pS: .5, pD: .18, tZ: .07, felice: 1 }], // La zampa scende
    [5.6, { mD: [1.98, 3.33, 2.3, -.3], mS: [2.08, 2.67, 1.3, .1], fianchi: .3 }], // Zampa davanti al petto
    [6.05, { gD: 1, mD: [1.87, 3.06, 1.3, .1], mS: [-.3, 3.1, 2.3, -.3], lato: -.35, fianchi: -.5, storto: .07, su: .1 }], // Ginocchio su
    [6.5, { mD: [1.53, 1.59, -.5, -1.5], mS: [1.8, 3.39, 2, -1], fianchi: .5, tX: .06, lato: .05, giu: -.47 }], // Zampa alla testa
    [7.2, { mD: [3.6, 4.74, .8, -.5], mS: [3.37, 3.97, 3.1, .4], storto: -.06, lato: .66, fianchi: -.7, tY: .3, tZ: -.1, giu: -.16 }], // Una alla testa, una di lato
    [7.7, { mD: ALTO, mS: ALTO, fianchi: .3, su: .15 }], // Su tutte e due
    [8.2, { ...POSA, fianchi: 1.05 }], // Zampe sulla pancia, a destra
    [8.7, { ...POSA, fianchi: -1.05 }], // Zampe sulla pancia, a sinistra
    [9.15, { ...POSA, pD: 0, pS: 0, giu: .08, fianchi: .8 }], // Chiude i piedi
    [9.55, { mD: [1.15, 2.72, .8, -.5], mS: [1.38, 2.78, .8, -.5], giu: .1, fianchi: -.4 }], // Braccia aperte
    [10, { lato: 1.1, pD: 1.6, gira: .38, tY: .1, felice: 1, mD: [3.6, 6.7, 1.8, -.4], mS: [3.68, 5.9, 2, -1], giu: .24, storto: -.13 }], // Cammina a destra 1
    [10.5, { lato: 1.6, pD: 1.6, pS: -1.5, gira: .38, tY: .1, felice: 1, mD: [2.73, 5.98, 2, -1], mS: [3.6, 6.7, 1.8, -.4], storto: .04 }], // Cammina a destra 2
    [11, { lato: 2.6, pD: 3, pS: -1.5, gira: .38, tY: .1, felice: 1, mD: [3.6, 6.7, 1.8, -.4], mS: [3.5, 6.08, 2, -1], giu: .24, storto: -.13 }], // Cammina a destra 3
    [11.5, passo(2.95, 3, 3, { ...verso(1, 0), giu: 0, storto: .04 })], // Cammina a destra 4
    [12, { lato: 1.2, pD: 3, pS: -.4, gira: -.38, tY: -.1, felice: 1, mD: [3.72, 6.16, 2, -1], mS: [3.6, 6.7, 1.8, -.4], giu: .3, storto: .13 }], // Cammina a sinistra 1
    [12.5, { lato: .3, pD: .4, pS: -.4, gira: -.38, tY: -.1, felice: 1, mD: [3.6, 6.7, 1.8, -.4], mS: [3.14, 6.21, 2, -1], storto: -.04 }], // Cammina a sinistra 2
    [13, { lato: -1.5, pD: .4, pS: 2.4, gira: -.38, tY: -.1, felice: 1, mD: [3.31, 5.27, 2, -1], mS: [2.39, 5.55, 1.8, -.4], giu: .3, storto: .13 }], // Cammina a sinistra 3
    [13.5, { lato: -2.21, pD: -2.4, pS: 2.4, mD: [1.71, 2.36, 2.3, -.3], mS: [-.39, 2.21, 2.3, -.3], gira: -.9, giu: -.11 }], // Cammina a sinistra 4
    [14, { lato: -1.8, pD: -1.1, pS: 2.4, gira: -.85, mD: [1.4, 3.4, 2.5, -.5], mS: [.45, 2.1, 2.3, 0], giu: .2, bacino: -.8, tY: -.35 }], // Di lato 1
    [14.5, { lato: -1.1, pD: -1.1, pS: 1.1, gira: -1.4, mD: [.45, 2.1, 2.3, 0], mS: [1.4, 3.4, 2.5, -.5], giu: .04, bacino: .5, tY: -.35 }], // Di lato 2
    [15, { lato: -.5, pS: 1.1, gira: -1.55, mD: [1.4, 3.4, 2.5, -.5], mS: [.45, 2.1, 2.3, 0], giu: .2, bacino: -.8, tY: -.35 }], // Di lato 3
    [15.5, { gira: -.45, mD: [4, 6.7, 1.5, -.6], mS: [4.5, 3.9, .8, -.5], giu: .1, fianchi: -.7, tY: -.2, tZ: -.1, ammicca: 1 }], // Occhiolino
    [16.1, { mS: [2.7, 8.3, 1.6, .5], mD: [4.5, 3.9, .8, -.5], gS: .55, pS: 1.99, storto: -.16, lato: .35, tZ: -.08, pD: .47, giu: -.24 }], // Calcio di lato
    [16.6, { mS: [2.9, 6.8, 2, .2], mD: [4.5, 3.9, .8, -.5], gS: .85, pS: .86, storto: -.13, lato: .15, tZ: -.08, giu: -.11 }], // Tiene la gamba su
    [17.1, { ...SQUADRA, mD: [4.3, 3, .6, .6], giu: .42, china: .28, lato: .5, pD: 1.1, pS: -1.2, tX: .14 }], // Scende e incrocia i piedi
    [17.6, { ...SQUADRA, giu: .2, china: .16, lato: .6, fianchi: .5, pD: 1.2, pS: -.5, tX: .08 }], // Molleggia a destra
    [18.1, { ...SQUADRA, giu: .36, china: .16, lato: -.3, fianchi: -.6, pD: .5, pS: 1.1, tX: .08 }], // Passo a sinistra
    [18.6, { ...SQUADRA, giu: .12, lato: -.1, fianchi: .5, pD: .5, pS: 1.1 }], // Molleggia a sinistra
    [19.1, { ...SQUADRA, giu: .32, china: .16, lato: .9, fianchi: .5, pD: 1.4, pS: -1.4 }], // Incrocia i piedi a destra
    [19.6, { mS: [-1.7, 2, 2.4, .3], mD: [3.3, 1.9, 1.5, .6], netto: 1, giu: .1, lato: .6, fianchi: -.4, pD: .9, pS: -.8 }], // Zampe davanti, verso destra
    [20.05, { mS: [2, 4.9, 3, -.8], mD: [3, 2, -.3, .8], netto: 1, gira: -.7, lato: .2, fianchi: .4, pD: .3, tY: .15 }], // Zampa alla testa, l'altra giù
    [20.5, { mS: [1.6, 4.9, 3.2, -.9], mD: [.2, 2.9, 2.6, .2], netto: 1, gira: -.95, gD: .45, tY: .25 }], // Si gira, zampa davanti
    [21, { mS: [1.3, 1.9, 2.4, .5], mD: [1, 2.1, 2.5, .5], netto: 1, gira: -.95, giu: .28, bacino: -.4, pD: .3, tY: .25 }], // Di lato, zampe giù davanti
    [21.4, { mD: ORECCHIO, mS: ORECCHIO, gira: .3, su: .45, felice: 1 }], // Zampe in alto con saltello
    [21.9, { mD: [-.5, 4.5, 3.2, -.2], mS: [-.5, 5, 3.4, .2], gira: .4, giu: .1 }], // Zampe incrociate davanti al muso
    [22.35, { ...CONSERTE, giu: .28, bacino: -.5 }], // Zampe incrociate sul petto
    [22.85, { ...CONSERTE, giu: 0, bacino: .4 }], // Braccia conserte, su
    [23.35, { ...CONSERTE, giu: .28, bacino: -.5 }], // Braccia conserte, giù
    [23.95, { mD: [4.5, 4.4, .8, -.3], mS: [4.5, 4.4, .8, -.3], giu: .08, storto: .07, fianchi: -.5, pD: .5, pS: .5, felice: 1 }], // Spalanca le zampe
    [24.5, { mD: [.9, 1.8, 2.2, -.3], mS: [.9, 1.8, 2.2, -.3], giu: .3, china: .2, tX: .12 }], // Zampe giù davanti
    [25, { ...SULLA_TESTA, giu: 0 }], // Zampe sulla testa
    [25.5, { mD: [1.94, 7.09, 1.7, 1], mS: [.18, 7.81, 1.7, 1], pD: .3, pS: .3, giu: .12, fianchi: 1 }], // Zampe sulla testa, fianchi a destra
    [26, { mD: [.42, 7.69, 1.7, 1], mS: [2.27, 6.61, 1.7, 1], pD: .3, pS: .3, giu: .12, fianchi: -1 }], // Zampe sulla testa, fianchi a sinistra
    [26.5, { mD: [2.02, 6.09, 1.7, 1], mS: [.63, 6.99, 1.7, 1], pD: .3, pS: .3, giu: .12, fianchi: 1 }], // Zampe sulla testa, fianchi a destra
    [27, { mD: [.86, 6.6, 1.7, 1], mS: [1.91, 5.78, 1.7, 1], pD: .3, pS: .3, giu: .12, fianchi: -1 }], // Zampe sulla testa, fianchi a sinistra
    [27.5, { mD: [1.97, 5.75, 1.7, 1], mS: [.93, 6.4, 1.7, 1], pD: .3, pS: .3, giu: .12, fianchi: 1 }], // Zampe sulla testa, fianchi a destra
    [28.1, { mD: [1.23, 6.37, 1.4, -.3], mS: [1.95, 5.79, 1.4, -.3], fianchi: -.5, felice: 1 }], // Apre le zampe in alto
    [28.6, { mD: PETTO, mS: PETTO, giu: .15 }], // Zampe giù al petto
    [29.05, passo(1, 1.5, 0, { ...DONDOLA, giu: .22, storto: -.1 })], // Cammina verso destra 1
    [29.55, passo(1.5, 1.5, 1.4, { ...DONDOLA2, giu: 0, storto: .04 })], // Cammina verso destra 2
    [30.05, passo(2.3, 2.8, 1.4, { ...DONDOLA, giu: .22, storto: -.1 })], // Cammina verso destra 3
    [30.55, passo(2.7, 2.8, 2.7, { ...DONDOLA2, giu: 0, storto: .04 })], // Cammina verso destra 4
    [31.1, passo(1.5, 2.8, .7, { mS: ALTO, mD: FIANCO, gira: -.2, giu: .26, storto: .1, felice: 1 })], // Torna indietro, zampa che gira in alto
    [31.6, passo(.7, .7, .7, { mS: PETTO, mD: FUORI, fianchi: .6, giu: .05 })], // Zampa al petto, l'altra si apre
  ],
  // un salto e la posa finale
  fine: { battiti: 3.5, pose: [
    [.6, { giu: .3, mD: PETTO, mS: PETTO }], // Finale: si raccoglie
    [1.3, { mD: [-1.17, 4.08, 1.5, -.6], mS: [-.56, 4.07, 1.5, -.6], pD: .85, pS: .85, giu: .1, felice: 1, su: .7 }], // Finale: salto
    [2, FINALE], // Finale: posa
    [3.1, FINALE], // Finale: tiene la posa
  ] },
};

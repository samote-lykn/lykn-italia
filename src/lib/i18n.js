// Lingue del sito (spec §18): italiano all'indirizzo principale, inglese sotto /en/.
// Unico file con tutti i testi fissi del sito (R-I18N-5). Lo usano sia la build sia gli script nel browser.

export const LANGS = ["it", "en"];
export const LOCALE = { it: "it-IT", en: "en-GB" };
export const OG_LOCALE = { it: "it_IT", en: "en_GB" };

/** Lingua della pagina in Astro (da Astro.currentLocale). */
export const langOf = (astro) => (astro?.currentLocale === "en" ? "en" : "it");
/** Lingua della pagina nel browser. */
export const pageLang = () => (document.documentElement.lang === "en" ? "en" : "it");
export const otherLang = (l) => (l === "en" ? "it" : "en");
/** Percorso nella lingua: lp("en", "/eventi/") → "/en/eventi/" (senza base: lo aggiunge u()). */
export const lp = (lang, p = "/") => (lang === "en" ? "/en" + p : p);

// Campi dei contenuti del pannello che hanno una versione inglese facoltativa (R-I18N-9).
const FIELDS = ["title", "description", "body", "imageAlt", "seoTitle", "seoDescription", "role", "tagline", "category", "label", "credits"];
/** Contenuto nella lingua: in inglese usa i campi "...En" se compilati, altrimenti l'italiano (D31). */
export function L(item, lang) {
  if (!item || lang !== "en") return item;
  const out = { ...item };
  for (const f of FIELDS) if (item[f + "En"]) out[f] = item[f + "En"];
  // nota "Available in Italian only" se il testo lungo non è tradotto
  out.untranslated = Boolean((item.body && !item.bodyEn) || (item.description && !item.descriptionEn));
  return out;
}

const S = {
  it: {
    "site.desc": "Fan site italiano non ufficiale dei {band}: date dei concerti, video, musica, biografia e bacheca dei fan.",
    "title.page": "{title} | {site} fan site",
    "title.home": "{site}: fan site italiano dei {band}",
    "skip": "Vai al contenuto",
    "menu.link": "Link", "menu.more": "Altro", "menu.videoSub": "Clip, live, interviste", "menu.musicSub": "Tutte le uscite", "menu.newsSub": "Le ultime notizie", "menu.fanpageSub": "Chi siamo e contatti",
    "foot.menu": "Menu", "foot.contacts": "Chi siamo e contatti", "foot.cookie": "Cookie", "foot.credits": "Credits", "foot.creditsDefault": "Sito fatto da fan per fan dalla fanpage {site}. Foto e video appartengono ai rispettivi proprietari.",
    "ck.label": "Avviso sui cookie", "ck.title": "Nut ha preparato dei cookies proteici per te", "ck.text": "Solo cookie tecnici: ricordiamo la lingua e le tue preferenze. Niente pubblicità, niente tracciamento.", "ck.more": "Dettagli", "ck.ok": "Ho capito",
    "menu.open": "Apri il menu", "menu.close": "Chiudi il menu", "menu.band": "LYKN", "menu.fans": "Fan", "menu.unofficial": "Fan site non ufficiale",
    "bio.more": "Per approfondire", "bio.calTitle": "Il calendario di {name}", "bio.calNote": "Ci sono gli eventi di {name} e quelli di tutto il gruppo.", "bio.calNoteBand": "Ci sono gli eventi di tutto il gruppo.", "bio.next": "Prossimi eventi", "bio.noNext": "Nessun evento in programma per ora.",
    "evo.kicker": "La storia", "evo.title": "L'evoluzione dei {band}",
    "awd.title": "Premi e nomination", "awd.all": "Tutti", "awd.won": "Vinti", "awd.nom": "Nomination", "awd.wonOne": "Vinto", "awd.nomOne": "Nomination", "awd.prev": "Premi precedenti", "awd.next": "Premi successivi", "awd.source": "Fonte", "awd.filter": "Mostra", "awd.list": "Elenco dei premi", "awd.count": "{n} premi",
    "music.timeline": "Tutte le uscite, dall'ultima alla prima", "rel.details": "Dettagli",
    "nav.label": "Sezioni del sito", "nav.dock": "Menu rapido",
    "nav.home": "Home", "nav.live": "Eventi", "nav.video": "Video", "nav.music": "Musica", "nav.news": "News", "nav.bio": "Bio", "nav.board": "LYKYOU", "nav.fanpage": "Fanpage",
    "nav.cinema": "Cinema", "nav.photocard": "Photocard", "menu.cinemaSub": "Serie e film con i LYKN", "menu.photocardSub": "Edizioni e template",
    "cin.title": "Cinema: serie e film dei LYKN", "cin.desc": "Tutte le serie e i film in cui recitano i membri dei LYKN: personaggi, episodi e dove guardarli.", "cin.intro": "Serie e film in cui sono apparsi i LYKN, con il personaggio di ognuno e le piattaforme dove guardarli.", "cin.bioTitle": "Serie e film", "cin.filterPeople": "Chi recita", "cin.filterKind": "Tipo", "cin.all": "Tutti", "cin.allLink": "Tutte le serie e i film", "cin.series": "Serie", "cin.film": "Film", "cin.noMatch": "Nessun titolo con questi filtri.", "cin.none": "Ancora nessuna serie o film.", "cin.count": "{n} titoli", "cin.soon": "In arrivo", "cin.as": "è", "cin.watch": "Dove guardarlo",
    "pc.title": "Photocard dei LYKN", "pc.desc": "Le edizioni di photocard dei LYKN: quante card per membro, foto e template da scaricare.", "pc.intro": "Ogni edizione con il numero di card per membro e di gruppo, le foto e i template da scaricare.", "pc.filterYear": "Anno", "pc.allYears": "Tutti gli anni", "pc.filterScope": "Edizione", "pc.allScopes": "Tutte", "pc.lykn": "Solo LYKN", "pc.perPack": "{n} card per pacchetto", "pc.tableCap": "Card per membro in {name}", "pc.group": "Di gruppo", "pc.total": "Totale", "pc.gallery": "Foto", "pc.open": "Apri la foto {i} di {n}", "pc.download": "Template da scaricare", "pc.downloadOf": "Scarica {label}", "pc.noMatch": "Nessuna edizione con questi filtri.", "pc.none": "Ancora nessuna edizione.", "pc.prev": "Foto precedente", "pc.next": "Foto successiva", "pc.count": "{n} edizioni",
    "nav.games": "Giochi", "menu.gamesSub": "Memory, quiz e altri giochini", "g.title": "Giochi per LYKYOU", "g.desc": "Giochini per le fan dei {band}: memory con le foto dei ragazzi, quiz, che membro sei e foto concept da collegare.", "g.intro": "Giochini per passare il tempo con i {band}. Niente account e niente classifica: il tuo record resta solo su questo dispositivo.", "g.play": "Gioca", "g.back": "Tutti i giochi", "g.again": "Gioca ancora", "g.share": "Condividi", "g.copied": "Testo copiato: incollalo dove vuoi.", "g.best": "Il tuo record: {v}", "g.newBest": "Nuovo record!", "g.none": "I giochi arrivano presto.", "g.next": "Avanti", "g.result": "Risultato", "g.start": "Inizia", "g.score": "{n} su {tot}", "g.points": "{n} punti", "g.of": "Domanda {i} di {n}", "g.right": "Giusto!", "g.wrong": "No: era «{a}».", "g.mem.name": "Memory dei ragazzi", "g.mem.sub": "Gira le carte e trova le coppie di foto.", "g.mem.level": "Livello", "g.mem.bestTxt": "{l}, {n} mosse in {t}", "g.mem.easy": "Facile", "g.mem.medium": "Medio", "g.mem.hard": "Difficile", "g.mem.cards": "{n} carte", "g.mem.moves": "Mosse: {n}", "g.mem.time": "Tempo: {t}", "g.mem.card": "Carta {i}, coperta", "g.mem.cardOpen": "Carta {i}: {name}", "g.mem.found": "Coppia trovata: {name}", "g.mem.miss": "Non sono uguali.", "g.mem.done": "Finito in {moves} mosse e {time}!", "g.mem.share": "Ho finito il Memory dei LYKN in {moves} mosse e {time} (livello {level}) su {site}", "g.quiz.name": "Quiz LYKN", "g.quiz.sub": "10 domande su canzoni, tappe e premi.", "g.quiz.share": "Ho fatto {n}/{tot} al Quiz LYKN di {site}", "g.aq.year": "In che anno è uscito «{t}»?", "g.aq.thai": "Qual è il titolo thai di «{t}»?", "g.aq.solo": "Chi canta «{t}» da solista?", "g.aq.type": "Che tipo di uscita è «{t}»?", "g.aq.won": "In che anno hanno vinto «{t}»?", "g.aq.nom": "In che anno hanno avuto la nomination «{t}»?", "g.aq.tl": "In che anno: «{t}»?", "g.type.album": "Album", "g.type.ep": "EP", "g.type.single": "Singolo", "g.per.name": "Che membro sei?", "g.per.sub": "Rispondi a qualche domanda e scopri chi ti somiglia.", "g.per.res": "Sei {name}!", "g.per.listen": "Ascolta «{song}»", "g.per.share": "Al test di {site} sono {name}! E tu?", "g.per.def": "Tra i LYKN, {name} è quello che ti somiglia di più.", "g.con.name": "Collega la foto concept", "g.con.sub": "Ogni foto concept alla sua canzone.", "g.con.help": "Tocca una foto e poi il titolo della sua canzone (sul computer puoi anche trascinarla).", "g.con.round": "Round {i} di {n}", "g.con.photo": "Foto concept {i}", "g.con.pick": "Foto {i} scelta: ora tocca un titolo.", "g.con.ok": "Giusto: «{t}».", "g.con.no": "Non è questa: riprova.", "g.con.share": "Ho collegato {n}/{tot} foto concept dei LYKN al primo colpo su {site}", "rel.concepts": "Foto concept",
    "lang.menu": "Lingua",
    "demo": "Modalità demo: dati di esempio. Configura Firebase in",
    "foot.fanpage": "La fanpage", "foot.privacy": "Privacy", "foot.official": "Segui i {band}",
    "fp.members": "I membri", "bio.social": "I suoi social", "music.spotify": "I {band} su Spotify",
    "map.title": "Da dove ci scrivete", "map.label": "Cartina del mondo con i paesi da cui arrivano i messaggi dei fan",
    "map.top": "I paesi con più messaggi", "map.msg1": "1 messaggio", "map.msgN": "{n} messaggi", "map.countries1": "1 paese", "map.countriesN": "{n} paesi",
    "map.empty": "Ancora nessun paese sulla cartina: scrivi un messaggio e indica da dove scrivi.", "map.demo": "Modalità demo: numeri di esempio.",
    "disclaimer": "Fan site non ufficiale, non affiliato ai {band}, a Riser Music o a GMMTV. Tutti i marchi appartengono ai rispettivi proprietari.",
    "untranslated": "",
    "crumbs": "Percorso", "home": "Home",

    // §42: home con biglietto e mascotte
    "h.at": "ore {time} ({tz})", "h.today": "Oggi", "h.tomorrow": "Domani", "h.in": "Tra {n} giorni", "h.then": "Poi", "h.new": "Aggiunto di recente", "h.free": "Niente in programma", "h.noDate": "Nessuna data",
    "h.sing": "Oggi si canta! Io sono già pronto.", "h.awake": "Occhi aperti: oggi tocca a {who}!", "h.awakeAny": "Occhi aperti: oggi succede qualcosa!", "h.sleep": "Oggi si dorme. Ti sveglio io per il prossimo.", "h.wave": "Saluta la mascotte", "h.saved": "Salvato",
    "h.week": "I prossimi 7 giorni", "h.fresh1": "1 evento nuovo dall'ultima visita", "h.freshN": "{n} eventi nuovi dall'ultima visita", "h.members": "Quando li vediamo?", "h.dayNone": "Tocca un giorno colorato per vedere gli eventi.",
    "h.follow": "Segui il calendario", "h.followText": "Ti colleghi una volta sola: gli eventi nuovi arrivano da soli nel tuo calendario.", "h.followNote": "Google si aggiunge da computer, poi compare anche sul telefono. Le novità possono arrivare dopo qualche ora.", "h.copy": "Copia l'indirizzo", "h.copied": "Copiato",
    "h.latest": "Ultimi video e news",
    "nav.world": "Mondo", "menu.worldSub": "Il prato e la baita di LYKYOU", "mo.go": "Entra nel suo mondo", "mo.title": "Il mondo di LYKYOU", "mo.desc": "Il prato, la baita e il laghetto dove vive LYKYOU, il lupetto dei fan italiani dei {band}: corre tra i fiori, rincorre le farfalle e gioca a pallone.",
    "mo.how": "Tocca il prato e LYKYOU ci va. Trascina per guardarti intorno.", "mo.alt": "Un prato di montagna con una baita di legno dal tetto rosso e un laghetto. LYKYOU gironzola tra i fiori.", "mo.bar": "Cosa facciamo?", "mo.play": "Gioca", "mo.close": "Chiudi", "mo.sky": "Cielo e suoni",
    "mo.dance": "Balla", "mo.d.title": "LYKYOU balla", "mo.d.with": "Balla con la musica", "mo.d.no": "Senza musica", "mo.d.orig": "Video originale", "mo.d.cookies": "La musica arriva da YouTube, che può usare cookie.", "mo.d.tap": "Tocca play sul video per cominciare.", "mo.s.balla": "LYKYOU balla il ritornello di Charm.",
    "mo.flowers": "Fiori", "mo.butter": "Farfalle", "mo.ball": "Pallone", "mo.tea": "Tè", "mo.stones": "Sassi", "mo.moon": "Luna", "mo.oops": "Ops!", "mo.howl": "Auuuu!", "mo.brr": "Brrr!", "mo.kite": "Aquilone", "mo.storm": "Temporale", "mo.clear": "Sereno", "mo.out": "Esci", "mo.help": "Aiuto!", "mo.whoa": "Uooo!", "mo.pet": "Accarezza la coperta per calmarlo.", "mo.home": "A casa", "mo.night": "Notte", "mo.day": "Giorno", "mo.sound": "Suoni", "mo.start": "Entra nel prato", "mo.wait": "LYKYOU sta arrivando…", "mo.off": "Su questo dispositivo il mondo in 3D non si può aprire. Con un browser aggiornato LYKYOU ti aspetta qui.",
    "mo.s.passeggia": "LYKYOU passeggia nel prato.", "mo.s.vai": "LYKYOU va dove hai toccato.", "mo.s.siedi": "LYKYOU si siede a riposare.", "mo.s.ciao": "LYKYOU ti saluta.", "mo.s.annusa": "LYKYOU annusa un fiore.", "mo.s.fiori": "LYKYOU corre tra i fiori e alza il polline.", "mo.s.farfalle": "LYKYOU rincorre una farfalla.", "mo.s.naso": "Una farfalla si posa sul naso di LYKYOU.", "mo.s.pallone": "LYKYOU gioca a pallone.", "mo.s.casa": "LYKYOU torna alla baita.", "mo.s.te": "LYKYOU prepara il tè.", "mo.s.ops": "LYKYOU inciampa, rovescia il tè e fa finta di niente.", "mo.s.sassi": "LYKYOU tira sassi nel laghetto.", "mo.s.bagno": "Uno spruzzo bagna LYKYOU.", "mo.s.luna": "LYKYOU guarda la luna con una cioccolata calda.", "mo.s.ulula": "LYKYOU ulula alla luna. Da lontano qualcuno risponde.", "mo.s.aquilone": "LYKYOU fa volare l'aquilone.", "mo.s.vola": "Una raffica solleva LYKYOU da terra per un attimo.", "mo.s.temporale": "Arriva il temporale. LYKYOU ha paura dei tuoni e si nasconde sotto le coperte.", "mo.s.letto": "LYKYOU è nascosto sotto le coperte. Accarezza la coperta per calmarlo, oppure premi Sereno.", "mo.s.calmo": "LYKYOU si è calmato.", "mo.s.sereno": "Torna il sereno e LYKYOU esce dalla baita.", "mo.s.arco": "LYKYOU guarda l'arcobaleno.", "mo.s.dentro": "LYKYOU è nella baita, davanti al camino.", "mo.s.notte": "Scende la notte.", "mo.s.giorno": "È giorno.",
    "l3.title": "Gioca con LYKYOU", "l3.how": "Grattagli la testa, prendi la coda, tocca la pancia o una zampa. E non farlo girare troppo!", "l3.alt": "LYKYOU, il lupetto dei LYKN: un occhio giallo con la stella, uno azzurro con il cuore e il collare nero a punte.", "l3.wave": "Saluta", "l3.jump": "Salta", "l3.scratch": "Gratta", "l3.spin": "Gira", "l3.dance": "Balla", "l3.start": "Fallo muovere", "l3.wait": "Arriva…", "l3.keys": "Con le frecce ← e → lo fai girare.", "l3.achoo": "Etciù!", "l3.phew": "Uff…", "h.board": "Scrivi ai LYKN",
    "hero.sr": "{band}: {site}, fan site non ufficiale",
    "cd.days": "giorni", "cd.hours": "ore", "cd.min": "min", "day": "giorno", "days": "giorni",
    
    "cal.prev": "Mese precedente", "cal.next": "Mese successivo", "cal.today": "Oggi",
    "cal.empty": "Nessun evento questo mese.", "cal.goto": "Vai a {m}", "cal.caption": "Eventi di {m}",
    "cal.ev1": "1 evento", "cal.evN": "{n} eventi", "cal.with": "con {list}", "cal.and": " e ",
    "cal.group": "LYKN (tutto il gruppo)", "cal.noone": "Nessun membro indicato", "cal.legend": "Chi c'è",
    "next.none": "Nessuna data annunciata per ora.",
    "kind.concert": "Concerto", "kind.official": "Evento ufficiale", "kind.fan": "Evento fanpage",
    "people": "Persone presenti",
    "when": "{date} · ore {time} ({tz})", "when.notime": "{date} · orario da definire", "cd.notime": "orario da definire", "cd.today": "Oggi", "when.alt": "{date}ore {time} ({tz})",
    "tz.label": "Orari in", "scroll.label": "Scorrimento della pagina", "scroll.top": "Vai in cima alla pagina", "scroll.bottom": "Vai in fondo alla pagina", "tz.auto": "Automatico: {tz}", "tz.others": "Altri fusi orari",
    "btn.tickets": "Biglietti ufficiali", "btn.join": "Iscriviti", "btn.details": "Dettagli", "btn.allDates": "Tutte le date", "btn.pastDates": "Date passate",
    "btn.addCal": "Aggiungi al calendario", "btn.ticket": "Crea il tuo ticket",
    "tk.title": "Il tuo ticket", "tk.name": "Nome o nickname", "tk.you": "Il tuo nome", "tk.need": "Scrivi un nome o un nickname.",
    "tk.color": "Colore", "tk.c.yellow": "giallo", "tk.c.blue": "azzurro", "tk.c.red": "rosso", "tk.c.green": "verde", "tk.c.pink": "rosa", "tk.c.purple": "viola",
    "tk.lupo": "LYKYOU sopra il ticket", "tk.none": "No", "tk.sleep": "Dorme", "tk.smile": "Sorriso chiuso", "tk.laugh": "Sorriso aperto",
    "tk.png": "Scarica PNG", "tk.pdf": "Scarica PDF", "tk.wait": "Preparo il ticket…", "tk.done": "Ticket scaricato in {type}.", "tk.fail": "Non è stato possibile creare il ticket. Riprova.",
    "tk.when": "Quando", "tk.where": "Dove", "tk.with": "Con", "tk.time": "ore {time}, ora thailandese", "tk.noTime": "orario da definire", "tk.owner": "Ticket di",
    "tk.warn": "Non vale come biglietto d'ingresso per l'evento", "tk.credits": "Creato da fan per fan su {url}", "tk.alt": "Anteprima del ticket di {name} per {title}",
    "status.cancelled": "Annullato", "status.postponed": "Rinviato",
    "allVideos": "Tutti i video", "allNews": "Tutte le news",
    "board.text": "Un saluto ai {band}, un ricordo di un concerto, due parole agli altri fan. Anche in anonimo, senza registrarti.",
    "board.cta": "Scrivi un messaggio",

    "events.title": "Eventi", "events.h1": "Eventi",
    "events.desc": "Tutte le date dei {band}{cities}: concerti, eventi ufficiali ed eventi della fanpage. Filtra per giorno e per membro.",
    "events.descNone": "Concerti dei {band} ed eventi della fanpage: date passate e prossimi live.",
    "f.label": "Filtra gli eventi", "f.title": "Titolo", "f.search": "Cerca un evento…", "f.day": "Giorno", "f.reset": "Azzera filtri", "f.more": "Altri filtri", "f.apply": "Mostra i risultati", "f.close": "Chiudi", "f.week": "Giorni della settimana", "f.prevWeek": "Settimana precedente", "f.nextWeek": "Settimana successiva", "f.dayN": "{day}: {n} eventi", "f.day1": "{day}: 1 evento", "f.day0": "{day}: nessun evento",
    "f.found1": "{n} evento trovato", "f.foundN": "{n} eventi trovati", "f.total": "{n} eventi in tutto",
    "events.none": "Nessuna data in programma.", "events.past": "Date passate", "events.noResults": "Nessun evento con questi filtri.",
    "event.over": "Questo evento si è già svolto.", "event.others": "Prossime date",
    "event.titleFan": "{title}, {date} | {site} fan site", "event.titleLive": "{band} live{where}, {date} | {site} fan site", "event.in": " a {city}",
    "event.desc": "{title}: {band} {what} il {date}{where}. {text}", "event.whatFan": "evento della fanpage", "event.whatOfficial": "evento ufficiale", "event.whatLive": "in concerto",

    "c.title": "Commenti", "c.name": "Nome", "c.optional": "(facoltativo)", "c.namePh": "Anonimo…", "c.country": "Paese", "c.countryNone": "Preferisco non dirlo", "c.msg": "Messaggio", "c.msgPh": "Scrivi un messaggio…",
    "c.send": "Invia messaggio", "c.loading": "Caricamento dei messaggi…", "c.nojs": "Per leggere e scrivere messaggi serve JavaScript.",
    "c.min": "Scrivi almeno 2 caratteri.", "c.wait": "Puoi inviare un altro messaggio tra {s} secondi.", "c.sending": "Invio…",
    "c.demo": "Modalità demo: il messaggio non viene salvato.", "c.sent": "Messaggio inviato. Sarà visibile dopo l'approvazione.",
    "c.fail": "Invio non riuscito: controlla la connessione e riprova.", "c.noLinks": "I link non sono ammessi nei messaggi: togli l'indirizzo e riprova.", "c.busy": "Stiamo ricevendo tanti messaggi: riprova tra un minuto (il tuo testo è ancora qui).", "c.anon": "Anonimo", "c.empty": "Ancora nessun messaggio. Scrivi il primo.",
    "c.loadFail": "I messaggi non si sono caricati. Ricarica la pagina per riprovare.",

    "embed.load": "Carica il contenuto da {p}", "embed.remember": "Ricorda la scelta", "embed.cookies": "{p} può usare cookie.", "embed.open": "Apri su {p}", "embed.watch": "Guarda su {p}",

    "music.title": "Discografia", "music.desc": "Album, EP e singoli dei {band}: ascoltali su Spotify e sulle altre piattaforme.", "music.none": "La prima uscita arriva presto.",
    "type.album": "Album", "type.ep": "EP", "type.single": "Singolo", "type.release": "Uscita",
    "rel.cover": "Copertina di {t}", "rel.listen": "Ascolta su {p}", "rel.with": "con {p}", "rel.tracks": "Brani", "music.filter": "Filtra per artista", "music.all": "Tutti", "music.count": "{n} uscite", "music.count1": "1 uscita", "music.noMatch": "Nessuna uscita per questa scelta.",
    "rel.title": "{title}, {type} dei {band} | {site}", "rel.desc": "{title}, {type} dei {band}{year}. {text}", "rel.listenAll": "Ascoltalo su Spotify e sulle altre piattaforme.",

    "video.title": "Video", "video.desc": "I video dei {band} dai canali ufficiali su YouTube, Instagram e TikTok, raccolti dalla fanpage italiana.", "video.none": "Il primo video arriva presto.",
    "news.title": "News", "news.desc": "Le ultime notizie sui {band} dalla fanpage italiana: uscite, concerti e novità, con le fonti ufficiali.", "news.none": "Nessuna news per ora.", "backHome": "Torna alla home",

    "bio.title": "Biografia", "bio.desc": "Storia e formazione dei {band}, raccontate dalla fanpage.", "bio.members": "I membri",
    "bio.crumb": "Biografia dei {band}", "bio.memberTitle": "{name} dei {band} | {site} fan site",

    "board.pageTitle": "LYKYOU Messages",
    "board.desc": "LYKYOU Messages, la bacheca dei fan dei {band}: un messaggio ai LYKN o a un membro, un ricordo di un concerto, un saluto agli altri LYKYOU. Senza registrazione.",
    "board.intro": "Scrivi ai {band} o a uno dei membri, racconta un concerto, saluta gli altri LYKYOU. Non serve registrarsi e il nome è facoltativo. I messaggi compaiono dopo l'approvazione della fanpage.",
    "board.messages": "Scrivi un messaggio", "board.mosaic": "Tutti i messaggi dei LYKYOU", "board.latest": "Gli ultimi messaggi",
    "w.from": "Da", "w.to": "A", "w.toLabel": "A chi scrivi", "w.more": "Mostra altri messaggi", "w.end": "Hai letto tutti i messaggi.", "w.open": "Apri il messaggio di {from} a {to}",
    "w.close": "Chiudi", "w.prev": "Messaggio precedente", "w.next": "Messaggio successivo", "w.count": "{i} di {n}", "w.dialog": "Messaggio di {from} a {to}",

    "fp.title": "La fanpage",
    "fp.desc": "{site}, la fanpage italiana non ufficiale dei {band}: contatti, social della fanpage e link ai canali ufficiali della band.",
    "fp.intro": "<span translate=\"no\">{site}</span> è una fanpage italiana <strong>non ufficiale</strong>: raccogliamo date, video e notizie sui <span translate=\"no\">{band}</span> e organizziamo streaming party e raduni tra fan. Non rappresentiamo la band né la sua etichetta.",
    "fp.write": "Scrivi alla fanpage:", "fp.follow": "Seguici", "fp.official": "Canali ufficiali",
    "fp.officialText": "Per annunci, biglietti e contenuti ufficiali segui sempre i profili della band e dell'etichetta.", "fp.label": "Etichetta",

    "ld.label": "Caricamento…", "nf.lost": "Ops, William ha cancellato questa pagina per errore.", "nf.home": "Torna alla home", "nf.go": "Oppure vai a", "nf.title": "Pagina non trovata", "nf.text": "Questa pagina non esiste o è stata spostata. Prova da qui:",

    "privacy.desc": "Informativa privacy di {site}, fan site non ufficiale.",
    "privacy.body": [
      "<p class=\"muted\">Informativa breve sul trattamento dei dati di questo sito.</p>",
      "<h2>Chi tratta i dati</h2>",
      "<p>Il titolare è la fanpage <span translate=\"no\">{site}</span>{email}.</p>",
      "<h2>Quali dati raccogliamo</h2>",
      "<p><strong>Messaggi e commenti.</strong> Se scrivi nella bacheca o sotto un evento o una news, salviamo il nome che indichi (facoltativo), il paese (facoltativo), il testo, la data e, nella bacheca, a chi è indirizzato il messaggio. Il messaggio è pubblicato solo dopo l'approvazione e puoi chiederne la cancellazione scrivendoci. I dati sono conservati su Google Firebase (Firestore), con server nell'Unione Europea.</p>",
      "<p><strong>Statistiche.</strong> Contiamo le visite con GoatCounter in forma anonima e aggregata, senza cookie e senza identificarti.</p>",
      "<p><strong>Preferenze.</strong> Il browser ricorda in locale la lingua che hai scelto e la tua scelta sui contenuti esterni. Queste informazioni restano sul tuo dispositivo.</p>",
      "<h2 id=\"cookie\">Cookie e contenuti esterni</h2>",
      "<p>Il sito usa solo <strong>cookie tecnici</strong>, salvati nella memoria del tuo browser e mai inviati a noi né ad altri. Servono a far funzionare il sito e per questo non serve il tuo consenso:</p><ul><li><code>lang</code>: la lingua che hai scelto;</li><li><code>embedsOk</code>: se hai chiesto di ricordare la scelta di caricare i player esterni;</li><li><code>lastComment</code>: l'ora del tuo ultimo messaggio, per evitare invii a raffica;</li><li><code>games</code>: i tuoi record nei giochi;</li><li><code>cookieOk</code>: che hai già letto l'avviso sui cookie;</li><li><code>tz</code>: il fuso orario che hai scelto;</li><li><code>visita</code>: la data dell'ultima versione del sito che hai visto, per segnare con una stella gli eventi aggiunti dopo.</li></ul><p>Li puoi cancellare quando vuoi dalle impostazioni del browser. Niente pubblicità e niente tracciamento.</p>",
      "<p>I video e i player di YouTube, Instagram, TikTok e Spotify sono forniti da queste piattaforme, che possono usare cookie secondo le proprie informative: per questo si caricano solo dopo che clicchi su \"Carica il contenuto\".</p>",
      "{recaptcha}",
      "<h2>I tuoi diritti</h2>",
      "<p>Puoi chiedere in ogni momento di accedere ai tuoi dati, correggerli o cancellarli scrivendo al titolare. Puoi anche presentare reclamo al Garante per la protezione dei dati personali.</p>",
    ],
    "privacy.recaptcha": "<p><strong>Protezione dallo spam.</strong> Nelle pagine con i messaggi e nel pannello usiamo Google reCAPTCHA (tramite Firebase App Check) per riconoscere i bot. Google riceve alcune informazioni tecniche sul tuo browser e sul tuo dispositivo e le tratta secondo la sua <a href=\"https://policies.google.com/privacy\" target=\"_blank\" rel=\"noopener\">informativa privacy</a>. Senza questa protezione non potremmo tenere aperta la bacheca senza registrazione.</p>", "privacy.email": ", contattabile a {email}",
  },

  en: {
    "site.desc": "Unofficial Italian fan site of {band}: concert dates, videos, music, biography and a fan wall.",
    "title.page": "{title} | {site} fan site",
    "title.home": "{site}: Italian fan site of {band}",
    "skip": "Skip to content",
    "menu.link": "Links", "menu.more": "More", "menu.videoSub": "Clips, live, interviews", "menu.musicSub": "Every release", "menu.newsSub": "Latest news", "menu.fanpageSub": "About us and contacts",
    "foot.menu": "Menu", "foot.contacts": "About us and contacts", "foot.cookie": "Cookies", "foot.credits": "Credits", "foot.creditsDefault": "Made by fans for fans by the {site} fanpage. Photos and videos belong to their respective owners.",
    "ck.label": "Cookie notice", "ck.title": "Nut baked some protein cookies for you", "ck.text": "Only technical cookies: we remember your language and preferences. No ads, no tracking.", "ck.more": "Details", "ck.ok": "Got it",
    "menu.open": "Open menu", "menu.close": "Close menu", "menu.band": "LYKN", "menu.fans": "Fans", "menu.unofficial": "Unofficial fan site",
    "bio.more": "Read more", "bio.calTitle": "{name}'s calendar", "bio.calNote": "Events with {name} and events with the whole group.", "bio.calNoteBand": "Events with the whole group.", "bio.next": "Upcoming events", "bio.noNext": "No events scheduled for now.",
    "evo.kicker": "The story", "evo.title": "How {band} evolved",
    "awd.title": "Awards and nominations", "awd.all": "All", "awd.won": "Won", "awd.nom": "Nominations", "awd.wonOne": "Won", "awd.nomOne": "Nominated", "awd.prev": "Previous awards", "awd.next": "Next awards", "awd.source": "Source", "awd.filter": "Show", "awd.list": "List of awards", "awd.count": "{n} awards",
    "music.timeline": "Every release, from the latest to the first", "rel.details": "Details",
    "nav.label": "Site sections", "nav.dock": "Quick menu",
    "nav.home": "Home", "nav.live": "Events", "nav.video": "Videos", "nav.music": "Music", "nav.news": "News", "nav.bio": "Bio", "nav.board": "LYKYOU", "nav.fanpage": "Fanpage",
    "nav.cinema": "Cinema", "nav.photocard": "Photocards", "menu.cinemaSub": "Series and films with LYKN", "menu.photocardSub": "Editions and templates",
    "cin.title": "Cinema: LYKN series and films", "cin.desc": "Every series and film starring LYKN members: characters, episodes and where to watch them.", "cin.intro": "Series and films LYKN have appeared in, with each member's character and where to watch them.", "cin.bioTitle": "Series and films", "cin.filterPeople": "Who's in it", "cin.filterKind": "Type", "cin.all": "All", "cin.allLink": "All series and films", "cin.series": "Series", "cin.film": "Film", "cin.noMatch": "No titles match these filters.", "cin.none": "No series or films yet.", "cin.count": "{n} titles", "cin.soon": "Coming soon", "cin.as": "as", "cin.watch": "Where to watch",
    "pc.title": "LYKN photocards", "pc.desc": "LYKN photocard editions: how many cards per member, photos and templates to download.", "pc.intro": "Each edition with the number of cards per member and group cards, photos and templates to download.", "pc.filterYear": "Year", "pc.allYears": "All years", "pc.filterScope": "Edition", "pc.allScopes": "All", "pc.lykn": "LYKN only", "pc.perPack": "{n} cards per pack", "pc.tableCap": "Cards per member in {name}", "pc.group": "Group", "pc.total": "Total", "pc.gallery": "Photos", "pc.open": "Open photo {i} of {n}", "pc.download": "Templates to download", "pc.downloadOf": "Download {label}", "pc.noMatch": "No editions match these filters.", "pc.none": "No editions yet.", "pc.prev": "Previous photo", "pc.next": "Next photo", "pc.count": "{n} editions",
    "nav.games": "Games", "menu.gamesSub": "Memory, quiz and more", "g.title": "Games for LYKYOU", "g.desc": "Games for {band} fans: memory with the members' photos, quiz, which member are you and concept photos to match.", "g.intro": "Little games to spend some time with {band}. No account and no leaderboard: your best score stays on this device only.", "g.play": "Play", "g.back": "All games", "g.again": "Play again", "g.share": "Share", "g.copied": "Text copied: paste it wherever you like.", "g.best": "Your best: {v}", "g.newBest": "New best!", "g.none": "Games are coming soon.", "g.next": "Next", "g.result": "Result", "g.start": "Start", "g.score": "{n} out of {tot}", "g.points": "{n} points", "g.of": "Question {i} of {n}", "g.right": "Correct!", "g.wrong": "No: it was “{a}”.", "g.mem.name": "Members memory", "g.mem.sub": "Flip the cards and find the matching photos.", "g.mem.level": "Level", "g.mem.bestTxt": "{l}, {n} moves in {t}", "g.mem.easy": "Easy", "g.mem.medium": "Medium", "g.mem.hard": "Hard", "g.mem.cards": "{n} cards", "g.mem.moves": "Moves: {n}", "g.mem.time": "Time: {t}", "g.mem.card": "Card {i}, face down", "g.mem.cardOpen": "Card {i}: {name}", "g.mem.found": "Pair found: {name}", "g.mem.miss": "Not a match.", "g.mem.done": "Done in {moves} moves and {time}!", "g.mem.share": "I finished the LYKN memory in {moves} moves and {time} ({level} level) on {site}", "g.quiz.name": "LYKN quiz", "g.quiz.sub": "10 questions on songs, milestones and awards.", "g.quiz.share": "I scored {n}/{tot} on the LYKN quiz at {site}", "g.aq.year": "What year did “{t}” come out?", "g.aq.thai": "What is the Thai title of “{t}”?", "g.aq.solo": "Who sings “{t}” solo?", "g.aq.type": "What kind of release is “{t}”?", "g.aq.won": "What year did they win “{t}”?", "g.aq.nom": "What year were they nominated for “{t}”?", "g.aq.tl": "What year: “{t}”?", "g.type.album": "Album", "g.type.ep": "EP", "g.type.single": "Single", "g.per.name": "Which member are you?", "g.per.sub": "Answer a few questions and find out who is most like you.", "g.per.res": "You are {name}!", "g.per.listen": "Listen to “{song}”", "g.per.share": "On the {site} test I'm {name}! What about you?", "g.per.def": "Of all LYKN, {name} is the most like you.", "g.con.name": "Match the concept photo", "g.con.sub": "Each concept photo to its song.", "g.con.help": "Tap a photo, then the title of its song (on a computer you can also drag it).", "g.con.round": "Round {i} of {n}", "g.con.photo": "Concept photo {i}", "g.con.pick": "Photo {i} selected: now tap a title.", "g.con.ok": "Correct: “{t}”.", "g.con.no": "Not this one: try again.", "g.con.share": "I matched {n}/{tot} LYKN concept photos first time at {site}", "rel.concepts": "Concept photos",
    "lang.menu": "Language",
    "demo": "Demo mode: sample data. Set up Firebase in",
    "foot.fanpage": "The fanpage", "foot.privacy": "Privacy", "foot.official": "Follow {band}",
    "fp.members": "The members", "bio.social": "On social", "music.spotify": "{band} on Spotify",
    "map.title": "Where you write from", "map.label": "World map of the countries fans write from",
    "map.top": "Countries with the most messages", "map.msg1": "1 message", "map.msgN": "{n} messages", "map.countries1": "1 country", "map.countriesN": "{n} countries",
    "map.empty": "No countries on the map yet: write a message and tell us where you're from.", "map.demo": "Demo mode: sample numbers.",
    "disclaimer": "Unofficial fan site, not affiliated with {band}, Riser Music or GMMTV. All trademarks belong to their respective owners.",
    "untranslated": "Available in Italian only",
    "crumbs": "Breadcrumb", "home": "Home",

    // §42: home con biglietto e mascotte
    "h.at": "{time} ({tz})", "h.today": "Today", "h.tomorrow": "Tomorrow", "h.in": "In {n} days", "h.then": "Next up", "h.new": "Recently added", "h.free": "Nothing planned", "h.noDate": "No dates yet",
    "h.sing": "There's singing today! I'm ready.", "h.awake": "Eyes open: today it's {who}!", "h.awakeAny": "Eyes open: something's on today!", "h.sleep": "Nap day. I'll wake you for the next one.", "h.wave": "Say hi to the mascot", "h.saved": "Saved",
    "h.week": "The next 7 days", "h.fresh1": "1 new event since your last visit", "h.freshN": "{n} new events since your last visit", "h.members": "When do we see them?", "h.dayNone": "Tap a coloured day to see its events.",
    "h.follow": "Follow the calendar", "h.followText": "Connect once and new events show up in your own calendar.", "h.followNote": "Add it to Google from a computer, then it shows on your phone too. Updates can take a few hours.", "h.copy": "Copy the address", "h.copied": "Copied",
    "h.latest": "Latest videos and news",
    "nav.world": "World", "menu.worldSub": "LYKYOU's meadow and cabin", "mo.go": "Enter LYKYOU's world", "mo.title": "LYKYOU's World", "mo.desc": "The meadow, cabin and little lake where LYKYOU lives, the wolf cub of the Italian {band} fans: running through flowers, chasing butterflies and playing ball.",
    "mo.how": "Tap the meadow and LYKYOU goes there. Drag to look around.", "mo.alt": "A mountain meadow with a red-roofed wooden cabin and a little lake. LYKYOU wanders among the flowers.", "mo.bar": "What shall we do?", "mo.play": "Play", "mo.close": "Close", "mo.sky": "Sky and sounds",
    "mo.dance": "Dance", "mo.d.title": "LYKYOU dances", "mo.d.with": "Dance to the music", "mo.d.no": "No music", "mo.d.orig": "Original video", "mo.d.cookies": "The music comes from YouTube, which may use cookies.", "mo.d.tap": "Tap play on the video to start.", "mo.s.balla": "LYKYOU dances the chorus of Charm.",
    "mo.flowers": "Flowers", "mo.butter": "Butterflies", "mo.ball": "Ball", "mo.tea": "Tea", "mo.stones": "Stones", "mo.moon": "Moon", "mo.oops": "Oops!", "mo.howl": "Awooo!", "mo.brr": "Brrr!", "mo.kite": "Kite", "mo.storm": "Storm", "mo.clear": "Clear up", "mo.out": "Go out", "mo.help": "Eek!", "mo.whoa": "Whoaaa!", "mo.pet": "Stroke the blanket to calm LYKYOU down.", "mo.home": "Home", "mo.night": "Night", "mo.day": "Day", "mo.sound": "Sounds", "mo.start": "Enter the meadow", "mo.wait": "LYKYOU is on the way…", "mo.off": "The 3D world can't open on this device. With an up-to-date browser, LYKYOU will be waiting here.",
    "mo.s.passeggia": "LYKYOU strolls through the meadow.", "mo.s.vai": "LYKYOU goes where you tapped.", "mo.s.siedi": "LYKYOU sits down to rest.", "mo.s.ciao": "LYKYOU waves at you.", "mo.s.annusa": "LYKYOU sniffs a flower.", "mo.s.fiori": "LYKYOU runs through the flowers, stirring up pollen.", "mo.s.farfalle": "LYKYOU chases a butterfly.", "mo.s.naso": "A butterfly lands on LYKYOU's nose.", "mo.s.pallone": "LYKYOU plays ball.", "mo.s.casa": "LYKYOU heads back to the cabin.", "mo.s.te": "LYKYOU makes tea.", "mo.s.ops": "LYKYOU trips, spills the tea and pretends nothing happened.", "mo.s.sassi": "LYKYOU skips stones on the lake.", "mo.s.bagno": "A splash soaks LYKYOU.", "mo.s.luna": "LYKYOU watches the moon with a hot chocolate.", "mo.s.ulula": "LYKYOU howls at the moon. Someone answers from afar.", "mo.s.aquilone": "LYKYOU flies a kite.", "mo.s.vola": "A gust lifts LYKYOU off the ground for a moment.", "mo.s.temporale": "A storm is coming. LYKYOU is scared of thunder and hides under the blankets.", "mo.s.letto": "LYKYOU is hidden under the blankets. Stroke the blanket to calm LYKYOU down, or press Clear up.", "mo.s.calmo": "LYKYOU has calmed down.", "mo.s.sereno": "The sky clears and LYKYOU comes out of the cabin.", "mo.s.arco": "LYKYOU looks at the rainbow.", "mo.s.dentro": "LYKYOU is in the cabin, by the fireplace.", "mo.s.notte": "Night falls.", "mo.s.giorno": "It's daytime.",
    "l3.title": "Play with LYKYOU", "l3.how": "Scratch LYKYOU's head, grab the tail, tap the belly or a paw. Just don't spin too much!", "l3.alt": "LYKYOU, the LYKN wolf cub: one yellow eye with a star, one blue eye with a heart and a spiky black collar.", "l3.wave": "Wave", "l3.jump": "Jump", "l3.scratch": "Scratch", "l3.spin": "Spin", "l3.dance": "Dance", "l3.start": "Make LYKYOU move", "l3.wait": "On the way…", "l3.keys": "Use ← and → to spin LYKYOU.", "l3.achoo": "Achoo!", "l3.phew": "Phew…", "h.board": "Write to LYKN",
    "hero.sr": "{band}: {site}, unofficial fan site",
    "cd.days": "days", "cd.hours": "hours", "cd.min": "min", "day": "day", "days": "days",
    
    "cal.prev": "Previous month", "cal.next": "Next month", "cal.today": "Today",
    "cal.empty": "No events this month.", "cal.goto": "Go to {m}", "cal.caption": "Events in {m}",
    "cal.ev1": "1 event", "cal.evN": "{n} events", "cal.with": "with {list}", "cal.and": " and ",
    "cal.group": "LYKN (whole group)", "cal.noone": "No member listed", "cal.legend": "Who's there",
    "next.none": "No dates announced yet.",
    "kind.concert": "Concert", "kind.official": "Official event", "kind.fan": "Fanpage event",
    "people": "Who's there",
    "when": "{date} · {time} ({tz})", "when.notime": "{date} · time TBA", "cd.notime": "time TBA", "cd.today": "Today", "when.alt": "{date}{time} ({tz})",
    "tz.label": "Times in", "scroll.label": "Page scrolling", "scroll.top": "Go to the top of the page", "scroll.bottom": "Go to the bottom of the page", "tz.auto": "Automatic: {tz}", "tz.others": "Other time zones",
    "btn.tickets": "Official tickets", "btn.join": "Sign up", "btn.details": "Details", "btn.allDates": "All dates", "btn.pastDates": "Past dates",
    "btn.addCal": "Add to calendar", "btn.ticket": "Create your ticket",
    "tk.title": "Your ticket", "tk.name": "Name or nickname", "tk.you": "Your name", "tk.need": "Write a name or nickname.",
    "tk.color": "Colour", "tk.c.yellow": "yellow", "tk.c.blue": "light blue", "tk.c.red": "red", "tk.c.green": "green", "tk.c.pink": "pink", "tk.c.purple": "purple",
    "tk.lupo": "LYKYOU on top of the ticket", "tk.none": "No", "tk.sleep": "Sleeping", "tk.smile": "Smiling", "tk.laugh": "Laughing",
    "tk.png": "Download PNG", "tk.pdf": "Download PDF", "tk.wait": "Preparing your ticket…", "tk.done": "Ticket downloaded as {type}.", "tk.fail": "The ticket could not be created. Please try again.",
    "tk.when": "When", "tk.where": "Where", "tk.with": "With", "tk.time": "{time}, Thai time", "tk.noTime": "time to be announced", "tk.owner": "Ticket of",
    "tk.warn": "Not valid as an entry ticket for the event", "tk.credits": "Made by fans for fans on {url}", "tk.alt": "Preview of {name}'s ticket for {title}",
    "status.cancelled": "Cancelled", "status.postponed": "Postponed",
    "allVideos": "All videos", "allNews": "All news",
    "board.text": "A hello to {band}, a concert memory, a few words for other fans. Anonymous if you like, no sign-up.",
    "board.cta": "Write on the wall",

    "events.title": "Events", "events.h1": "Events",
    "events.desc": "All {band} dates{cities}: concerts, official events and fanpage events. Filter by day and member.",
    "events.descNone": "{band} concerts and fanpage events: past dates and upcoming shows.",
    "f.label": "Filter events", "f.title": "Title", "f.search": "Search events…", "f.day": "Day", "f.reset": "Clear filters", "f.more": "More filters", "f.apply": "Show results", "f.close": "Close", "f.week": "Days of the week", "f.prevWeek": "Previous week", "f.nextWeek": "Next week", "f.dayN": "{day}: {n} events", "f.day1": "{day}: 1 event", "f.day0": "{day}: no events",
    "f.found1": "{n} event found", "f.foundN": "{n} events found", "f.total": "{n} events in total",
    "events.none": "No upcoming dates.", "events.past": "Past dates", "events.noResults": "No events match these filters.",
    "event.over": "This event has already taken place.", "event.others": "Upcoming dates",
    "event.titleFan": "{title}, {date} | {site} fan site", "event.titleLive": "{band} live{where}, {date} | {site} fan site", "event.in": " in {city}",
    "event.desc": "{title}: {band} {what} on {date}{where}. {text}", "event.whatFan": "fanpage event", "event.whatOfficial": "official event", "event.whatLive": "live in concert",

    "c.title": "Comments", "c.name": "Name", "c.optional": "(optional)", "c.namePh": "Anonymous…", "c.country": "Country", "c.countryNone": "Prefer not to say", "c.msg": "Message", "c.msgPh": "Write a message…",
    "c.send": "Send message", "c.loading": "Loading messages…", "c.nojs": "JavaScript is needed to read and write messages.",
    "c.min": "Write at least 2 characters.", "c.wait": "You can send another message in {s} seconds.", "c.sending": "Sending…",
    "c.demo": "Demo mode: the message is not saved.", "c.sent": "Message sent. It will appear once approved.",
    "c.fail": "Sending failed: check your connection and try again.", "c.noLinks": "Links are not allowed in messages: remove the address and try again.", "c.busy": "We are getting lots of messages: try again in a minute (your text is still here).", "c.anon": "Anonymous", "c.empty": "No messages yet. Be the first.",
    "c.loadFail": "Messages didn't load. Reload the page to try again.",

    "embed.load": "Load content from {p}", "embed.remember": "Remember my choice", "embed.cookies": "{p} may use cookies.", "embed.open": "Open on {p}", "embed.watch": "Watch on {p}",

    "music.title": "Discography", "music.desc": "Albums, EPs and singles by {band}: listen on Spotify and other platforms.", "music.none": "The first release is coming soon.",
    "type.album": "Album", "type.ep": "EP", "type.single": "Single", "type.release": "Release",
    "rel.cover": "Cover of {t}", "rel.listen": "Listen on {p}", "rel.with": "with {p}", "rel.tracks": "Tracklist", "music.filter": "Filter by artist", "music.all": "All", "music.count": "{n} releases", "music.count1": "1 release", "music.noMatch": "No releases for this choice.",
    "rel.title": "{title}, {type} by {band} | {site}", "rel.desc": "{title}, {type} by {band}{year}. {text}", "rel.listenAll": "Listen on Spotify and other platforms.",

    "video.title": "Videos", "video.desc": "{band} videos from the official YouTube, Instagram and TikTok channels, collected by the Italian fanpage.", "video.none": "The first video is coming soon.",
    "news.title": "News", "news.desc": "The latest {band} news from the Italian fanpage: releases, concerts and updates, always with official sources.", "news.none": "No news yet.", "backHome": "Back to home",

    "bio.title": "Biography", "bio.desc": "History and line-up of {band}, told by the fanpage.", "bio.members": "The members",
    "bio.crumb": "{band} biography", "bio.memberTitle": "{name} of {band} | {site} fan site",

    "board.pageTitle": "LYKYOU Messages",
    "board.desc": "LYKYOU Messages, the {band} fan wall: a message to LYKN or one of the members, a concert memory, a hello to other LYKYOU. No sign-up needed.",
    "board.intro": "Write to {band} or one of the members, share a concert memory, say hi to other LYKYOU. No sign-up, and your name is optional. Messages appear once the fanpage approves them.",
    "board.messages": "Write a message", "board.mosaic": "All messages from LYKYOU", "board.latest": "Latest messages",
    "w.from": "From", "w.to": "To", "w.toLabel": "Who are you writing to", "w.more": "Show more messages", "w.end": "You've read every message.", "w.open": "Open the message from {from} to {to}",
    "w.close": "Close", "w.prev": "Previous message", "w.next": "Next message", "w.count": "{i} of {n}", "w.dialog": "Message from {from} to {to}",

    "fp.title": "The fanpage",
    "fp.desc": "{site}, the unofficial Italian fanpage of {band}: contacts, our socials and links to the band's official channels.",
    "fp.intro": "<span translate=\"no\">{site}</span> is an <strong>unofficial</strong> Italian fanpage: we collect dates, videos and news about <span translate=\"no\">{band}</span> and organise streaming parties and fan meetups. We do not represent the band or its label.",
    "fp.write": "Write to the fanpage:", "fp.follow": "Follow us", "fp.official": "Official channels",
    "fp.officialText": "For announcements, tickets and official content, always follow the band's and the label's profiles.", "fp.label": "Label",

    "ld.label": "Loading…", "nf.lost": "Oops, William deleted this page by mistake.", "nf.home": "Back to home", "nf.go": "Or go to", "nf.title": "Page not found", "nf.text": "This page doesn't exist or has moved. Try from here:",

    "privacy.desc": "Privacy notice of {site}, unofficial fan site.",
    "privacy.body": [
      "<p class=\"muted\">Short notice on how this site handles data.</p>",
      "<h2>Who handles the data</h2>",
      "<p>The data controller is the fanpage <span translate=\"no\">{site}</span>{email}.</p>",
      "<h2>What we collect</h2>",
      "<p><strong>Messages and comments.</strong> If you write on the fan wall or under an event or a news post, we store the name you enter (optional), the country (optional), the text, the date and, on the fan wall, who the message is addressed to. Messages are published only after approval and you can ask us to delete them. Data is stored on Google Firebase (Firestore), on servers in the European Union.</p>",
      "<p><strong>Statistics.</strong> We count visits with GoatCounter anonymously and in aggregate, without cookies and without identifying you.</p>",
      "<p><strong>Preferences.</strong> Your browser stores locally the language you chose and your choice about external content. This information stays on your device.</p>",
      "<h2 id=\"cookie\">Cookies and external content</h2>",
      "<p>The site only uses <strong>technical cookies</strong>, kept in your browser's storage and never sent to us or anyone else. They make the site work, so no consent is needed:</p><ul><li><code>lang</code>: the language you picked;</li><li><code>embedsOk</code>: whether you asked to remember loading external players;</li><li><code>lastComment</code>: when you last posted a message, to prevent spam bursts;</li><li><code>games</code>: your best scores in the games;</li><li><code>cookieOk</code>: that you have seen the cookie notice;</li><li><code>tz</code>: the time zone you picked;</li><li><code>visita</code>: the date of the last version of the site you saw, so we can put a star on events added since.</li></ul><p>You can delete them at any time from your browser settings. No ads, no tracking.</p>",
      "<p>Videos and players from YouTube, Instagram, TikTok and Spotify are provided by those platforms, which may use cookies under their own policies: that is why they load only after you click \"Load content\".</p>",
      "{recaptcha}",
      "<h2>Your rights</h2>",
      "<p>You can ask at any time to access, correct or delete your data by writing to the controller. You can also lodge a complaint with the Italian data protection authority (Garante per la protezione dei dati personali).</p>",
    ],
    "privacy.recaptcha": "<p><strong>Spam protection.</strong> On pages with messages and in the admin panel we use Google reCAPTCHA (through Firebase App Check) to recognise bots. Google receives some technical information about your browser and device and handles it under its <a href=\"https://policies.google.com/privacy\" target=\"_blank\" rel=\"noopener\">privacy policy</a>. Without this protection we could not keep the message board open without sign-up.</p>", "privacy.email": ", reachable at {email}",
  },
};

/** t = T(lang); t("chiave", { var: valore }) → testo nella lingua, con {var} sostituite. */
/** Tipo di evento (R-EV-12): "concert" | "official" | "fanclub". I dati vecchi senza tipo valgono come concerto. */
export const kindOf = (ev) => (ev?.kind === "fanclub" ? "fanclub" : ev?.kind === "official" ? "official" : "concert");
export const KIND_KEY = { concert: "kind.concert", official: "kind.official", fanclub: "kind.fan" };

export function T(lang) {
  const dict = S[lang] || S.it;
  return (key, vars = {}) => {
    const v = key in dict ? dict[key] : S.it[key];
    if (v === undefined) return key;
    if (typeof v !== "string") return v;
    return v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
  };
}

// Paesi per il campo facoltativo dei messaggi (R-COM-1b): codici ISO a 2 lettere, nomi nella lingua della pagina.
const NOT_COUNTRIES = new Set(["AC", "CP", "DG", "EA", "EU", "EZ", "IC", "QO", "TA", "UN", "XA", "XB", "ZZ"]);
export function countries(lang) {
  const dn = new Intl.DisplayNames([LOCALE[lang] || LOCALE.it], { type: "region" });
  const out = [];
  for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
    const code = String.fromCharCode(a, b);
    if (NOT_COUNTRIES.has(code)) continue;
    let name;
    try { name = dn.of(code); } catch { continue; }
    if (name && name !== code) out.push([code, name]);
  }
  return out.sort((x, y) => x[1].localeCompare(y[1], LOCALE[lang]));
}
/** "🇮🇹 Italia" dal codice. */
export function countryLabel(code, lang) {
  if (!/^[A-Z]{2}$/.test(code || "")) return "";
  const flag = String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
  try { return `${flag} ${new Intl.DisplayNames([LOCALE[lang] || LOCALE.it], { type: "region" }).of(code)}`; } catch { return flag; }
}

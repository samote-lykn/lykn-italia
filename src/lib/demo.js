// Dati di esempio per la modalità demo (Firebase non ancora configurato).
const day = 86400000;
const now = Date.now();
import { zonedToDate, dayKeyIn, BANGKOK, ROME } from "./tz.js";
// ora "h:m" nel fuso indicato, fra offsetDays giorni (spec §23: gli eventi in Thailandia sono in ora di Bangkok)
const at = (offsetDays, h = 21, m = 30, tz = ROME) =>
  zonedToDate(dayKeyIn(new Date(now + offsetDays * day), tz), `${h}:${m}`, tz);

export const DEMO = {
  settings: [
    {
      id: "site",
      tagline: "La fanpage italiana dei LYKN: date, video e una bacheca per tutti i fan.",
      taglineEn: "The Italian LYKN fanpage: dates, videos and a wall for every fan.",
      heroImage: "",
      contactEmail: "fanpage@example.com",
      // social della fanpage
      instagram: "https://instagram.com/",
      youtube: "",
      tiktok: "https://tiktok.com/",
      spotify: "",
      facebook: "",
      // canali ufficiali della band e dell'etichetta
      officialX: "https://x.com/LYKNofficial",
      officialInstagram: "",
      officialYoutube: "",
      officialTiktok: "",
      officialSpotify: "",
      officialLabel: "",
    },
    { id: "meta", updatedAt: new Date(now) },
  ],
  events: [
    { id: "e1", kind: "concert", title: "Concerto di esempio", titleEn: "Sample concert", descriptionEn: "Sample date: tickets only from official sellers.", date: at(9, 19, 0, BANGKOK), tz: BANGKOK, venue: "Arena di esempio", city: "Bangkok", country: "TH", address: "", ticketUrl: "https://example.com", description: "Data di esempio: biglietti solo dai rivenditori ufficiali.", people: ["lykn"], status: "scheduled" },
    { id: "e4", kind: "fanclub", title: "Viewing party prima del concerto", date: at(9, 12, 0), venue: "Online", city: "Milano", country: "IT", address: "", ticketUrl: "", description: "Ci colleghiamo insieme prima del concerto.", people: [], status: "scheduled" },
    { id: "e7", kind: "official", noTime: true, title: "Diretta di esempio senza orario", titleEn: "Sample live, time TBA", descriptionEn: "Sample event without a time.", date: at(2, 12, 0, BANGKOK), tz: BANGKOK, venue: "Diretta Facebook", city: "", country: "TH", address: "", ticketUrl: "", description: "Evento di esempio senza orario.", people: ["lykn"], status: "scheduled" },
    { id: "e5", kind: "official", title: "Diretta di William e Lego", titleEn: "William and Lego live stream", descriptionEn: "Sample event.", date: at(3, 14, 0, BANGKOK), tz: BANGKOK, venue: "Live streaming", city: "Bangkok", country: "TH", address: "", ticketUrl: "", description: "Evento di esempio.", people: ["william", "lego"], status: "scheduled" },
    { id: "e2", kind: "fanclub", title: "Streaming party della fanpage", date: at(16, 14, 0), venue: "Online e a Milano", city: "Milano", country: "IT", address: "", ticketUrl: "", description: "Guardiamo insieme il concerto in diretta. Ingresso libero.", people: [], status: "scheduled" },
    { id: "e6", kind: "official", title: "Fan meeting di Tui e Nut", titleEn: "Tui and Nut fan meeting", descriptionEn: "Sample event.", date: at(38, 17, 0, BANGKOK), tz: BANGKOK, venue: "Hall di esempio", city: "Bangkok", country: "TH", address: "", ticketUrl: "https://example.com", description: "Evento di esempio.", people: ["tui", "nut"], status: "scheduled" },
    { id: "e9", kind: "official", noTime: true, title: "Evento da annunciare – Nut e Hong", titleEn: "Event to be announced – Nut and Hong", date: at(12, 12, 0, BANGKOK), tz: BANGKOK, venue: "", city: "Bangkok", country: "TH", address: "", ticketUrl: "", description: "", people: ["nut", "hong"], status: "scheduled" },
    { id: "e3", kind: "official", title: "Fan meeting di esempio", titleEn: "Sample fan meeting", descriptionEn: "Past event.", date: at(-30, 18, 0, BANGKOK), tz: BANGKOK, venue: "Hall di esempio", city: "Bangkok", country: "TH", address: "", ticketUrl: "", description: "Evento già svolto.", people: ["lykn"], status: "scheduled" },
    { id: "e8", kind: "official", title: "Ospitata in TV di Hong", titleEn: "Hong on TV", descriptionEn: "Past event.", date: at(-4, 20, 0, BANGKOK), tz: BANGKOK, venue: "Studio TV", city: "Bangkok", country: "TH", address: "", ticketUrl: "", description: "Evento già svolto.", people: ["hong"], status: "scheduled" },
  ],
  videos: [
    { id: "v1", title: "Video di esempio (YouTube)", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw", date: new Date(now - 5 * day), people: ["lykn"], description: "I video arrivano solo dai canali ufficiali." },
    { id: "v2", title: "Link esterno di esempio", url: "https://example.com/video", date: new Date(now - 20 * day), description: "" },
  ],
  posts: [
    { id: "p1", title: "Benvenuti nella fanpage", titleEn: "Welcome to the fanpage", bodyEn: "This is a sample post.\n\nNews posts report announcements **always citing the official source**: https://x.com/LYKNofficial", date: new Date(now - 2 * day), imageUrl: "", body: "Questo è un articolo di esempio.\n\nLe news riportano gli annunci **citando sempre la fonte ufficiale**: https://x.com/LYKNofficial" },
  ],
  releases: [
    { id: "r1", title: "Uscita di esempio", titleTh: "ตัวอย่าง", tracks: "Primo brano · เพลงแรก\nSecondo brano (feat. Ospite)", artist: "lykn", type: "ep", youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw", date: new Date(now - 60 * day), coverUrl: "", spotifyUrl: "https://open.spotify.com/album/4aawyAB9vmqN3uQ7FjRGTy", otherUrl: "", description: "Un EP di esempio.", concepts: [{ url: "/img/demo/concept-1.svg", alt: "Foto concept di esempio 1" }, { url: "/img/demo/concept-2.svg", alt: "Foto concept di esempio 2" }] },
    { id: "r2", title: "Singolo di esempio", titleTh: "ซิงเกิลตัวอย่าง", artist: "lykn", featuring: "Artista ospite", type: "single", date: new Date(now - 10 * day), youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw", coverUrl: "", spotifyUrl: "", otherUrl: "https://example.com", description: "" },
    { id: "r3", title: "Singolo solista di esempio", titleTh: "เพลงเดี่ยว", artist: "william", type: "single", date: new Date(now - 30 * day), coverUrl: "", spotifyUrl: "https://open.spotify.com/album/3lBrefeSY9SwTYiKn2DQjY", otherUrl: "", description: "", youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw", concepts: [{ url: "/img/demo/concept-3.svg", alt: "Foto concept di esempio 3" }] },
    { id: "r4", title: "Album di esempio", titleTh: "อัลบั้มตัวอย่าง", artist: "lykn", type: "album", date: new Date(now - 400 * day), coverUrl: "", spotifyUrl: "", otherUrl: "", description: "", youtubeUrl: "https://www.youtube.com/watch?v=jNQXAC9IVRw", concepts: [{ url: "/img/demo/concept-4.svg", alt: "Foto concept di esempio 4" }, { url: "/img/demo/concept-5.svg", alt: "Foto concept di esempio 5" }] },
    { id: "r5", title: "Secondo singolo di esempio", titleTh: "ซิงเกิลที่สอง", artist: "lykn", type: "single", date: new Date(now - 700 * day), coverUrl: "", spotifyUrl: "", otherUrl: "", description: "", youtubeUrl: "https://youtu.be/jNQXAC9IVRw", concepts: [{ url: "/img/demo/concept-6.svg", alt: "Foto concept di esempio 6" }] },
  ],
  pages: [
    { id: "b1", slug: "lykn", title: "I LYKN", titleEn: "LYKN", role: "", type: "band", order: 0, imageUrl: "", body: "Testo di esempio scritto dalla fanpage.\n\nIn fondo alla biografia vanno le fonti ufficiali.", bodyEn: "Sample text written by the fanpage.\n\nOfficial sources go at the end of the biography.",
      blocks: [
        { title: "Chi sono", titleEn: "Who they are", body: "Testo di esempio scritto dalla fanpage.\n\nOgni blocco ha un titolo, un'immagine facoltativa, il testo e i link per approfondire.", bodyEn: "Sample text written by the fanpage.\n\nEach block has a title, an optional image, the text and links to read more.", imageUrl: "", links: [{ label: "Articolo di esempio", url: "https://example.com/articolo" }] },
        { title: "Il nome", titleEn: "The name", body: "Un secondo blocco di esempio: le immagini si alternano a sinistra e a destra.", bodyEn: "A second sample block: images alternate left and right.", imageUrl: "", links: [] },
      ] },
    ...[["Nut", "oro"], ["Hong", "blu"], ["Tui", "rosso"], ["William", "viola"], ["Lego", "verde"]].map(([name, color], i) => ({
      id: `m${i + 1}`, slug: name.toLowerCase(), title: name, role: "Ruolo di esempio", roleEn: "Sample role", type: "member", order: i + 1, color, imageUrl: "", body: "Profilo di esempio scritto dalla fanpage.",
      blocks: [{ title: "Profilo", titleEn: "Profile", body: "Profilo di esempio scritto dalla fanpage.", imageUrl: "", links: [] }],
    })),
  ],
  // Timeline dell'evoluzione dei LYKN (spec §25.3) e premi (spec §25.4): dati di esempio
  timeline: [
    { id: "t1", date: new Date(2020, 0, 1), precision: "year", title: "Tappa di esempio: la formazione", titleEn: "Sample milestone: the line-up", description: "Le tappe si scrivono dal pannello, sezione Timeline.", descriptionEn: "Milestones are written in the admin panel, Timeline section.", imageUrl: "", url: "" },
    { id: "t2", date: new Date(2022, 4, 1), precision: "month", title: "Tappa di esempio: il debutto", titleEn: "Sample milestone: the debut", description: "Ogni tappa può avere un'immagine e un link.", descriptionEn: "Each milestone can have an image and a link.", imageUrl: "", url: "https://example.com" },
    { id: "t3", date: new Date(2025, 9, 12), precision: "day", title: "Tappa di esempio: il primo tour", titleEn: "Sample milestone: the first tour", description: "", imageUrl: "", url: "" },
  ],
  awards: [
    { id: "a1", title: "Premio di esempio", category: "Miglior gruppo esordiente", categoryEn: "Best new group", year: 2023, result: "won", people: ["lykn"], url: "https://example.com" },
    { id: "a2", title: "Premio di esempio", category: "Canzone dell'anno", categoryEn: "Song of the year", year: 2024, result: "nominated", people: ["lykn"], url: "" },
    { id: "a3", title: "Altro premio di esempio", category: "Artista più popolare", categoryEn: "Most popular artist", year: 2024, result: "won", people: ["nut"], url: "" },
    { id: "a4", title: "Altro premio di esempio", category: "Miglior performance", categoryEn: "Best performance", year: 2025, result: "nominated", people: ["lykn"], url: "" },
    { id: "a5", title: "Premio di esempio", category: "Miglior attore", categoryEn: "Best actor", year: 2025, result: "nominated", people: ["hong"], url: "" },
  ],
  // Cinema (spec §27.1): serie e film in cui compaiono i membri
  screen: [
    { id: "s1", kind: "series", title: "Serie di esempio", titleEn: "Sample series", date: new Date(now - 200 * day), imageUrl: "/img/demo/serie1.svg", imageAlt: "Locandina di esempio", imageAltEn: "Sample poster",
      description: "Una serie di esempio: qui va una trama breve.", descriptionEn: "A sample series: a short plot goes here.",
      platforms: [{ label: "YouTube GMMTV", url: "https://www.youtube.com/@GMMTV" }, { label: "Netflix", url: "https://www.netflix.com" }],
      cast: [{ person: "nut", character: "Kai", episodes: "1–12" }, { person: "hong", character: "Phum", episodes: "1–12" }, { person: "william", character: "Tan", episodes: "cameo ep. 10" }] },
    { id: "s2", kind: "film", title: "Film di esempio", titleEn: "Sample film", date: new Date(now - 520 * day), imageUrl: "/img/demo/film1.svg", imageAlt: "Locandina di esempio", imageAltEn: "Sample poster",
      description: "", platforms: [{ label: "iQIYI", url: "https://www.iq.com" }],
      cast: [{ person: "tui", character: "Mek", episodes: "" }] },
    { id: "s3", kind: "series", title: "Serie in arrivo", titleEn: "Upcoming series", date: new Date(now + 40 * day), imageUrl: "/img/demo/serie2.svg", imageAlt: "Locandina di esempio", imageAltEn: "Sample poster",
      description: "Annunciata, esce tra poco.", descriptionEn: "Announced, coming soon.", platforms: [],
      cast: [{ person: "lego", character: "Bank", episodes: "" }, { person: "nut", character: "Kai", episodes: "ep. 1, 3" }] },
  ],
  // Photocard (spec §27.2): edizioni
  photocards: [
    { id: "pc1", title: "Edizione di esempio", titleEn: "Sample edition", year: 2025, country: "TH", city: "Bangkok", perPack: 2, scope: "lykn",
      description: "Photocard del fan meeting di esempio.", descriptionEn: "Photocards from the sample fan meeting.",
      counts: { nut: 3, hong: 3, tui: 2, william: 2, lego: 2, group: 1 },
      images: [{ url: "/img/demo/pc-cover.svg", alt: "Fronte della photocard di gruppo" }, { url: "/img/demo/pc-nut.svg", alt: "Photocard di Nut" }, { url: "/img/demo/pc-hong.svg", alt: "Photocard di Hong" }],
      templates: [{ label: "Fronte", labelEn: "Front", url: "/img/demo/pc-cover.svg" }, { label: "Retro", labelEn: "Back", url: "/img/demo/pc-group.svg" }] },
    { id: "pc2", title: "Edizione GMMTV di esempio", titleEn: "Sample GMMTV edition", year: 2024, country: "TH", city: "Bangkok", perPack: 5, scope: "gmmtv",
      description: "", counts: { nut: 1, hong: 1, tui: 1, william: 1, lego: 1, group: 0 },
      images: [{ url: "/img/demo/pc-group.svg", alt: "Photocard di esempio" }], templates: [] },
  ],
  // Giochi (spec §38)
  memory: [
    { id: "mm-nut-1", imageUrl: "/img/demo/mem-nut-1.svg", person: "nut", imageAlt: "Foto di esempio di Nut", imageAltEn: "Sample photo of Nut" },
    { id: "mm-nut-2", imageUrl: "/img/demo/mem-nut-2.svg", person: "nut", imageAlt: "Foto di esempio di Nut", imageAltEn: "Sample photo of Nut" },
    { id: "mm-nut-3", imageUrl: "/img/demo/mem-nut-3.svg", person: "nut", imageAlt: "Foto di esempio di Nut", imageAltEn: "Sample photo of Nut" },
    { id: "mm-hong-1", imageUrl: "/img/demo/mem-hong-1.svg", person: "hong", imageAlt: "Foto di esempio di Hong", imageAltEn: "Sample photo of Hong" },
    { id: "mm-hong-2", imageUrl: "/img/demo/mem-hong-2.svg", person: "hong", imageAlt: "Foto di esempio di Hong", imageAltEn: "Sample photo of Hong" },
    { id: "mm-hong-3", imageUrl: "/img/demo/mem-hong-3.svg", person: "hong", imageAlt: "Foto di esempio di Hong", imageAltEn: "Sample photo of Hong" },
    { id: "mm-tui-1", imageUrl: "/img/demo/mem-tui-1.svg", person: "tui", imageAlt: "Foto di esempio di Tui", imageAltEn: "Sample photo of Tui" },
    { id: "mm-tui-2", imageUrl: "/img/demo/mem-tui-2.svg", person: "tui", imageAlt: "Foto di esempio di Tui", imageAltEn: "Sample photo of Tui" },
    { id: "mm-tui-3", imageUrl: "/img/demo/mem-tui-3.svg", person: "tui", imageAlt: "Foto di esempio di Tui", imageAltEn: "Sample photo of Tui" },
    { id: "mm-william-1", imageUrl: "/img/demo/mem-william-1.svg", person: "william", imageAlt: "Foto di esempio di William", imageAltEn: "Sample photo of William" },
    { id: "mm-william-2", imageUrl: "/img/demo/mem-william-2.svg", person: "william", imageAlt: "Foto di esempio di William", imageAltEn: "Sample photo of William" },
    { id: "mm-william-3", imageUrl: "/img/demo/mem-william-3.svg", person: "william", imageAlt: "Foto di esempio di William", imageAltEn: "Sample photo of William" },
    { id: "mm-lego-1", imageUrl: "/img/demo/mem-lego-1.svg", person: "lego", imageAlt: "Foto di esempio di Lego", imageAltEn: "Sample photo of Lego" },
    { id: "mm-lego-2", imageUrl: "/img/demo/mem-lego-2.svg", person: "lego", imageAlt: "Foto di esempio di Lego", imageAltEn: "Sample photo of Lego" },
    { id: "mm-lego-3", imageUrl: "/img/demo/mem-lego-3.svg", person: "lego", imageAlt: "Foto di esempio di Lego", imageAltEn: "Sample photo of Lego" },
  ],
  quiz: [
    { id: "q1", question: "Domanda di esempio scritta dalla fanpage: come si chiamano le fan dei LYKN?", questionEn: "Sample question: what are LYKN fans called?", a1: "LYKYOU", a2: "LYKNERS", a3: "LYKERS", a4: "YOULYKN", correct: "1", explanation: "Le domande si scrivono nel pannello, Giochi: Quiz.", explanationEn: "Questions are written in the admin panel." },
    { id: "q2", question: "Domanda di esempio: quanti sono i membri dei LYKN?", questionEn: "Sample question: how many LYKN members are there?", a1: "4", a2: "5", a3: "6", a4: "7", correct: "2" },
  ],
  persona: [
    {"id": "pq1", "order": 1, "question": "Il tuo sabato ideale?", "questionEn": "Your ideal Saturday?", "a1": "Concerto in prima fila", "a1En": "Front row at a concert", "w1": ["hong"], "a2": "Divano, serie e snack", "a2En": "Sofa, series and snacks", "w2": ["tui"], "a3": "In giro per la città con gli amici", "a3En": "Out in town with friends", "w3": ["nut", "lego"], "a4": "Una giornata a creare qualcosa", "a4En": "A day making something", "w4": ["william"]},
    {"id": "pq2", "order": 2, "question": "Lo snack per un lungo viaggio?", "questionEn": "Snack for a long trip?", "a1": "Patatine", "a1En": "Crisps", "w1": ["lego"], "a2": "Frutta fresca", "a2En": "Fresh fruit", "w2": ["nut"], "a3": "Dolci, tanti dolci", "a3En": "Sweets, lots of sweets", "w3": ["hong", "tui"], "a4": "Solo un caffè", "a4En": "Just a coffee", "w4": ["william"]},
    {"id": "pq3", "order": 3, "question": "Al karaoke…", "questionEn": "At karaoke…", "a1": "Scegli la ballata più emozionante", "a1En": "You pick the most emotional ballad", "w1": ["nut"], "a2": "Balli più di quanto canti", "a2En": "You dance more than you sing", "w2": ["hong"], "a3": "Scegli le canzoni per tutti", "a3En": "You pick the songs for everyone", "w3": ["lego"], "a4": "Fai il tifo dal divanetto", "a4En": "You cheer from the sofa", "w4": ["tui", "william"]},
    {"id": "pq4", "order": 4, "question": "Nel tuo gruppo di amici sei…", "questionEn": "In your group of friends you are…", "a1": "Chi organizza tutto", "a1En": "The one who plans everything", "w1": ["william"], "a2": "Chi fa ridere", "a2En": "The one who makes everyone laugh", "w2": ["lego"], "a3": "Chi ascolta", "a3En": "The one who listens", "w3": ["nut"], "a4": "Chi trascina tutti", "a4En": "The one who gets everyone going", "w4": ["hong", "tui"]},
    {"id": "pq5", "order": 5, "question": "La tua stagione?", "questionEn": "Your season?", "a1": "Estate", "a1En": "Summer", "w1": ["hong"], "a2": "Autunno", "a2En": "Autumn", "w2": ["nut"], "a3": "Inverno", "a3En": "Winter", "w3": ["william"], "a4": "Primavera", "a4En": "Spring", "w4": ["tui", "lego"]},
    {"id": "pq6", "order": 6, "question": "Il tuo messaggio della buonanotte?", "questionEn": "Your goodnight message?", "a1": "Un vocale lunghissimo", "a1En": "A very long voice note", "w1": ["tui"], "a2": "Solo emoji e sticker", "a2En": "Only emoji and stickers", "w2": ["lego"], "a3": "Una foto del cielo", "a3En": "A photo of the sky", "w3": ["william"], "a4": "Un semplice \"dormi bene\"", "a4En": "A simple \"sleep well\"", "w4": ["nut", "hong"]},
    {"id": "pq7", "order": 7, "question": "Prima di una sfida importante…", "questionEn": "Before a big challenge…", "a1": "Playlist a tutto volume", "a1En": "Playlist at full volume", "w1": ["hong"], "a2": "Ripasso tutto con calma", "a2En": "I go over everything calmly", "w2": ["william"], "a3": "Chiamo un amico", "a3En": "I call a friend", "w3": ["tui"], "a4": "Faccio una passeggiata", "a4En": "I go for a walk", "w4": ["nut", "lego"]},
    {"id": "pq8", "order": 8, "question": "Il superpotere che vorresti?", "questionEn": "The superpower you'd want?", "a1": "Teletrasporto", "a1En": "Teleportation", "w1": ["lego"], "a2": "Leggere nel pensiero", "a2En": "Reading minds", "w2": ["nut"], "a3": "Fermare il tempo", "a3En": "Stopping time", "w3": ["william"], "a4": "Volare", "a4En": "Flying", "w4": ["hong", "tui"]},
  ],
};

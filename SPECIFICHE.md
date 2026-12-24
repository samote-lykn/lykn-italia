# Specifiche — Sito promozionale della band (MVP)

| | |
|---|---|
| Versione | 1.12 (biografie a blocchi, timeline, premi) |
| Data | 7 dicembre 2026 |
| Stato | v1.0, v1.1 (SEO) e v1.2 (identità visiva, fan site) approvate il 7 dicembre 2026. v1.3 (§16) approvata lo stesso giorno. Anche la v1.4 (§17, nuova grafica) è approvata il 7 dicembre 2026. Anche la v1.5 (§18, italiano e inglese) è approvata il 7 dicembre 2026. Anche la v1.6 (§19, cartina dei fan) è approvata il 7 dicembre 2026. La v1.7 (§20) raccoglie richieste dirette dello stesso giorno. Anche la v1.8 (§21, bacheca LYKYOU) è approvata il 7 dicembre 2026, con le proposte di D36–D39. Anche la v1.9 (§22, import da Excel) e la v1.10 (§23, fusi orari) sono approvate il 7 dicembre 2026, con le proposte di D40–D47. Anche la v1.11 (§24, pannello admin e dashboard) è approvata il 7 dicembre 2026, con le proposte di D48–D53. R-ADM-16/17 e R-V17-11/12 sono richieste dirette dello stesso giorno. Anche la v1.12 (§25, biografie a blocchi, timeline e premi) è approvata il 7 dicembre 2026, con le proposte di D54–D57 |

---

## 1. Obiettivo

Un sito web dedicato a **una sola band**, che serve a:
1. far conoscere la band (biografia, membri, video);
2. riempire i concerti (calendario delle date, biglietti, promemoria);
3. creare un rapporto con i fan (messaggi, commenti, partecipazione agli eventi);
4. **[v1.1]** farsi trovare su Google: nome della band, date dei concerti, uscite e membri devono comparire nei risultati di ricerca.

**Vincolo principale: costo zero.** Hosting, database, login admin e statistiche devono usare piani gratuiti. L'unica spesa facoltativa è un dominio personalizzato (circa 10 €/anno).

### 1.1 Indicatori di successo
- L'admin pubblica un nuovo evento in meno di 2 minuti, da computer o da telefono.
- Un fan lascia un messaggio in meno di 30 secondi, senza registrarsi.
- Le visite e le pagine più viste sono consultabili ogni giorno.
- **[v1.1]** Cercando il nome della band su Google, il sito è il primo risultato entro 4–8 settimane dalla pubblicazione.
- **[v1.1]** I prossimi concerti compaiono nei risultati "eventi" di Google.

---

## 2. Utenti e ruoli

| Ruolo | Chi è | Come accede | Cosa può fare |
|---|---|---|---|
| **Visitatore / fan** | Chiunque | Nessun login | Leggere tutti i contenuti, lasciare messaggi e commenti (anche anonimi), cliccare "Ci sarò!" sugli eventi, aggiungere le date al proprio calendario |
| **Admin** | Una sola persona | Email e password | Creare, modificare ed eliminare tutti i contenuti, moderare i commenti, cambiare le impostazioni del sito |

Requisiti:
- **R-RUO-1** Esiste **una sola** utenza admin. Non è possibile registrarsi dal sito.
- **R-RUO-2** I fan non hanno account e non devono mai inserire email o password.
- **R-RUO-3** I permessi sono imposti dal database (regole di sicurezza), non solo dall'interfaccia.

---

## 3. Mappa del sito

### 3.1 Sezioni dell'MVP (da realizzare)

| # | Sezione | Indirizzo | Contenuto |
|---|---|---|---|
| S1 | Home | `/` | Nome e slogan della band, immagine di copertina, link ai social, prossimo concerto, ultimo video, ultime 3 news, invito a scrivere nella bacheca |
| S2 | Live (calendario) | `/eventi` | Date future in ordine cronologico, poi le date passate (in grigio) |
| S3 | Dettaglio live | `/evento/<id>` | Tutte le informazioni dell'evento e i commenti |
| S4 | Video | `/video` | Griglia di video da YouTube, Instagram e TikTok, riprodotti nella pagina |
| S5 | News | `/news` | Elenco degli articoli, dal più recente |
| S6 | Dettaglio news | `/news/<id>` | Articolo completo con commenti |
| S7 | Biografia | `/bio` | Storia della band e schede dei membri |
| S8 | Scheda membro | `/bio/<nome>` | Foto, ruolo nella band, testo |
| S9 | Bacheca dei fan | `/fan` | Messaggi liberi alla band |
| S10 | Contatti | `/contatti` | Email per booking e informazioni, link ai social, iscrizione alla newsletter |
| S11 | Pannello admin | `/admin.html` | Login e gestione di tutti i contenuti (non linkato dal sito, non indicizzato) |
| S12 | Discografia | `/musica` | Album, EP e singoli con copertina e player Spotify |
| ~~S13~~ | ~~Newsletter~~ | — | **[v1.4] tolta**: nessuna newsletter |
| S14 | Privacy | `/privacy` | Informativa breve: quali dati si raccolgono e chi li tratta |

### 3.2 Sezioni da valutare in seguito (fuori dall'MVP)

| Priorità | Sezione | Perché serve |
|---|---|---|
| Media | **Galleria foto** | Foto dei live, comprese quelle inviate dai fan e approvate dall'admin |
| Media | **Press kit / EPK** | Una pagina per locali e giornalisti: bio breve, foto in alta qualità da scaricare, scheda tecnica, contatti |
| Media | **Sondaggi** | "Che pezzo volete in scaletta?", "In che città vi portiamo?" |
| Bassa | **Merch** | Link a un negozio esterno (Bandcamp o Big Cartel) |
| Bassa | **Multilingua** | Versione inglese, se la band suona all'estero |

---

## 4. Requisiti funzionali

### 4.1 Eventi / calendario (S2, S3)
- **R-EV-1** Campi di un evento: titolo*, data e ora*, locale, indirizzo, città, link per i biglietti, descrizione. (*obbligatorio)
- **R-EV-2** Gli eventi futuri compaiono per primi, dal più vicino. Quelli passati stanno in una sezione separata, dal più recente.
- **R-EV-3** Un evento passa automaticamente tra i "passati" dal giorno dopo la sua data.
- **R-EV-4** Per ogni evento futuro ci sono i pulsanti:
  - **Biglietti** (solo se c'è un link);
  - **+ Calendario**: scarica un file `.ics` valido per Apple, Outlook e Google;
  - **Google Calendar**: apre l'evento già compilato;
  - ~~**Ci sarò!**: aggiunge 1 a un contatore pubblico.~~ *[v1.3] tolto, vedi §16.*
- ~~**R-EV-5**~~ *[v1.3] tolto, vedi §16.*
- ~~**R-EV-6**~~ *[v1.3] tolto, vedi §16.*
- **R-EV-7** La home mostra il prossimo evento futuro. Se non ce ne sono, mostra un messaggio come "Nessuna data in programma".
- **R-EV-8** Durata predefinita nel calendario: 3 ore.

### 4.2 Video (S4)
- **R-VID-1** Campi di un video: titolo*, link*, data*, descrizione.
- **R-VID-2** L'admin incolla il normale link della piattaforma. Il sito riconosce da solo:

  | Piattaforma | Formati di link supportati | Visualizzazione |
  |---|---|---|
  | YouTube | `youtube.com/watch?v=`, `youtu.be/`, `/shorts/`, `/live/` | Player 16:9 (9:16 per gli Shorts), in modalità senza cookie |
  | Instagram | `/p/`, `/reel/`, `/tv/` | Player verticale |
  | TikTok | `tiktok.com/@utente/video/<id>` | Player verticale |
  | Altro (compresi i link brevi `vm.tiktok.com`) | qualsiasi | Pulsante "Guarda su …" |

- **R-VID-3** I video si caricano solo quando entrano nello schermo, così la pagina resta veloce.
- **R-VID-4** I video non sono caricati sul nostro sito: restano sulle piattaforme, quindi non occupano spazio.

### 4.3 News (S5, S6)
- **R-NEWS-1** Campi di una news: titolo*, data*, immagine (link), testo*.
- **R-NEWS-2** Formattazione semplice del testo: una riga vuota crea un nuovo paragrafo, `**testo**` diventa grassetto, i link diventano cliccabili da soli.
- **R-NEWS-3** L'elenco mostra titolo, data e un'anteprima di circa 180 caratteri.

### 4.4 Biografia (S7, S8)
- **R-BIO-1** Due tipi di pagina: **band** (storia del gruppo) e **membro**.
- **R-BIO-2** Campi: titolo o nome*, tipo*, ruolo (solo per i membri), indirizzo della pagina (generato dal nome se lasciato vuoto), ordine di visualizzazione, foto (link), testo*.
- **R-BIO-3** In `/bio` compaiono prima le pagine di tipo band, poi la griglia dei membri. Senza foto, il membro ha un cerchio con la sua iniziale.

### 4.5 Bacheca e commenti dei fan (S3, S6, S9)
- **R-COM-1** Un fan può scrivere senza login. Campi: nome (facoltativo, massimo 40 caratteri) e messaggio* (da 2 a 1.000 caratteri).
- **R-COM-1b** [v1.5] Campo facoltativo **Paese**: elenco di tutti i paesi con i nomi nella lingua della pagina, Italia e Thailandia in cima, "Preferisco non dirlo" come scelta predefinita. Si salva il codice di 2 lettere (es. `IT`) e accanto al nome compaiono bandiera e nome del paese nella lingua di chi legge. Vale per la bacheca e per i commenti di eventi e news (stesso modulo). Le regole di Firestore accettano solo un codice di 2 lettere maiuscole.
- **R-COM-2** Se il nome è vuoto, il messaggio appare firmato "Anonimo".
- **R-COM-3** Ogni messaggio appartiene a un contesto: la bacheca generale, un evento o una news.
- **R-COM-4** **Moderazione preventiva:** un messaggio nuovo resta invisibile finché l'admin non lo approva. Dopo l'invio, il fan vede la conferma "Il messaggio sarà visibile dopo l'approvazione".
- **R-COM-5** Protezioni antispam:
  - un campo nascosto che solo i bot compilano (honeypot);
  - almeno 30 secondi tra due messaggi dallo stesso browser;
  - limiti di lunghezza e dei campi ammessi, imposti dal database;
  - il fan non può pubblicarsi da solo né modificare o cancellare messaggi.
- **R-COM-6** I messaggi sono mostrati come testo semplice: niente HTML, quindi nessun codice malevolo può essere inserito nella pagina.
- **R-COM-7** I messaggi approvati compaiono dal più recente.

### 4.6 Contatti e social (S10)
- **R-CON-1** Email di contatto cliccabile.
- **R-CON-2** Link a Instagram, YouTube, TikTok, Spotify e Facebook. Si vedono solo quelli compilati.

### 4.7 Pannello admin (S11)
- **R-ADM-1** Login con email e password. Si esce con "Esci". La sessione resta attiva sul dispositivo.
- **R-ADM-2** Schede del pannello: **Eventi · Video · News · Biografia · Commenti · Impostazioni**.
- **R-ADM-3** Per Eventi, Video, News e Biografia: elenco, nuovo, modifica, elimina (con conferma).
- **R-ADM-4** Commenti: elenco "Da approvare" con il numero in attesa, elenco "Pubblicati". Azioni possibili: approva, nascondi, elimina.
- **R-ADM-5** Impostazioni: slogan, immagine di copertina, email di contatto, link ai social.
- **R-ADM-6** Il pannello deve essere usabile da telefono.
- **R-ADM-7** Le modifiche sono visibili sul sito appena salvate, senza ripubblicare il sito.
- **R-ADM-8** Il pannello non è linkato dal sito e chiede ai motori di ricerca di non indicizzarlo.
- **R-ADM-9** Per aggiungere un campo a un contenuto basta modificare un solo punto della configurazione del pannello.

### 4.8 Discografia (S12)
- **R-DISC-1** Campi di un'uscita: titolo*, tipo* (album / EP / singolo), data di uscita*, copertina (link), link Spotify, altro link (Bandcamp, Apple Music…), descrizione.
- **R-DISC-2** Le uscite sono ordinate dalla più recente.
- **R-DISC-3** Il link Spotify (album, traccia o playlist) diventa un player nella pagina. L'altro link diventa un pulsante "Ascolta su …".
- **R-DISC-4** La home mostra l'ultima uscita.

### 4.9 ~~Newsletter (S13)~~
**[v1.4] Tolta su richiesta (7 dicembre 2026): il sito non ha newsletter e non raccoglie email.** Le regole sotto non valgono più.
- **R-NL-1** Modulo con il solo campo email e un pulsante "Iscriviti", in home e in Contatti.
- **R-NL-2** Le email sono raccolte e gestite da **Buttondown** (piano gratuito fino a 100 iscritti); il sito non le salva.
- **R-NL-3** L'iscrizione è a doppia conferma (email di verifica inviata da Buttondown).
- **R-NL-4** Sotto il modulo c'è il link all'informativa privacy.
- **R-NL-5** Se la newsletter non è configurata, il box non compare.

### 4.10 Privacy e contenuti esterni (S14)
- **R-PRIV-1** Pagina `/privacy` linkata nel footer, con: titolare (nome e email della band), dati raccolti (messaggi dei fan, email per la newsletter), fornitori (Google Firebase, Buttondown, servizio statistiche), assenza di cookie propri, contenuti di terze parti.
- **R-PRIV-2** I player esterni (YouTube, Instagram, TikTok, Spotify) possono installare cookie. Per questo **non si caricano finché il visitatore non clicca** su "Carica il contenuto". Con la spunta "Ricorda la scelta", nelle visite successive si caricano da soli.
- **R-PRIV-3** Il testo è una base semplice, non una consulenza legale: va riletto dalla band prima della pubblicazione.

### 4.12 [v1.1] SEO — farsi trovare sui motori di ricerca

**Pagine e indirizzi**
- **R-SEO-1** Ogni pagina ha un indirizzo vero e leggibile, senza `#`: `/eventi/`, `/eventi/2026-12-16-milano-circolo-arci/`, `/musica/primo-ep/`, `/news/nuovo-singolo/`, `/bio/giulia/`.
- **R-SEO-2** Ogni pagina arriva al browser **già completa in HTML**: testi, date e link sono leggibili anche senza JavaScript, quindi Google li indicizza subito e bene.
- **R-SEO-3** Eventi, news e uscite hanno uno slug generato dal titolo (e dalla data e città per gli eventi). Lo slug non cambia se in seguito si modifica il titolo, per non rompere i link già indicizzati.
- **R-SEO-4** Gli eventi passati restano online come pagine indicizzabili, segnati come "concluso".
- **R-SEO-5** Una pagina 404 personalizzata, con i link alle sezioni principali.

**Informazioni per i motori di ricerca e i social**
- **R-SEO-6** Ogni pagina ha un `<title>` e una meta description unici, generati in automatico dai contenuti (es. "Nome Band live a Milano — 16 dicembre 2026, Circolo Arci"). L'admin può sovrascriverli con due campi facoltativi "Titolo SEO" e "Descrizione SEO".
- **R-SEO-7** Ogni pagina ha l'URL canonico, la lingua (`lang="it"`) e un solo `<h1>`.
- **R-SEO-8** **Anteprime social** (Open Graph e Twitter Card): titolo, descrizione e immagine quando un link viene condiviso su WhatsApp, Instagram, Facebook, Telegram, X. Se una pagina non ha un'immagine sua, si usa quella di copertina del sito.
- **R-SEO-9** **Dati strutturati** (JSON-LD schema.org), che permettono a Google di mostrare risultati arricchiti:

  | Pagina | Tipo schema.org | Effetto su Google |
  |---|---|---|
  | Home, Bio | `MusicGroup` con membri (`member`), social (`sameAs`) | scheda della band più completa |
  | Ogni evento | `MusicEvent` con luogo, data, biglietti, stato | il concerto può comparire nei risultati "eventi" |
  | Ogni uscita | `MusicAlbum` / `MusicRecording` | collegamento band–disco |
  | Ogni news | `BlogPosting` | data e autore corretti |
  | Tutte | `BreadcrumbList` | percorso leggibile nei risultati |

- **R-SEO-10** `sitemap.xml` e `robots.txt` generati in automatico a ogni pubblicazione. Il pannello admin e la pagina privacy sono esclusi dall'indicizzazione.

**Qualità tecnica (incide sul posizionamento)**
- **R-SEO-11** Core Web Vitals "buoni" su telefono: le immagini hanno larghezza e altezza dichiarate, quelle sotto la piega si caricano dopo, l'immagine principale si carica per prima.
- **R-SEO-12** Ogni immagine ha un testo alternativo, generato dal contesto se l'admin non lo inserisce (es. "Copertina di Primo EP").
- **R-SEO-13** I link interni collegano le pagine tra loro: ogni evento rimanda alle altre date, ogni membro alla band, ogni news alla home.

**Strumenti (gratuiti)**
- **R-SEO-14** Il sito è registrato su **Google Search Console** con la sitemap inviata, per controllare indicizzazione, errori e ricerche con cui le persone arrivano al sito.
- **R-SEO-15** Facoltativo, consigliato: scheda **Google Business Profile** della band e link al sito da tutti i profili social e da Spotify for Artists.

**Cosa resta dinamico (e non serve al SEO)**
- Commenti, contatore "Ci sarò!", newsletter e player esterni continuano a caricarsi nel browser come oggi.

### 4.11 Statistiche visite
- **R-AN-1** Conteggio di visite e pagine viste, comprese le pagine interne (es. `/eventi`).
- **R-AN-2** Nessun cookie e nessun dato personale: le statistiche non richiedono consenso. Su richiesta della fanpage c'è comunque un avviso informativo sui cookie tecnici (§26.3).
- **R-AN-3** Si consultano su una dashboard esterna gratuita.
- **R-AN-4** Si possono disattivare dalla configurazione.

---

## 5. Requisiti non funzionali

| ID | Requisito |
|---|---|
| R-NF-1 | **Costo zero**, entro i limiti dei piani gratuiti (vedi §8) |
| R-NF-2 | **Mobile first:** perfettamente usabile a 375 px di larghezza, menu a scomparsa |
| R-NF-3 | **Veloce:** nessun framework pesante. La home è usabile in meno di 2 secondi su 4G |
| R-NF-4 | **Manutenzione minima:** nessun server da gestire. **[v1.1]** Il sito viene generato da un passaggio di build che gira da solo su GitHub Actions: la band non deve installare niente sul computer |
| R-NF-5 | **Sicurezza:** permessi imposti dal database, nessun segreto nel codice pubblico, testo dei fan sempre trattato come testo semplice |
| R-NF-6 | **Privacy / GDPR:** nessun cookie di tracciamento, video YouTube senza cookie, nessun dato personale obbligatorio per i fan. Serve una pagina con una breve informativa privacy (vedi §10) |
| R-NF-7 | **Accessibilità:** contrasto adeguato, testi alternativi per le immagini, navigazione da tastiera |
| R-NF-8 | **Lingua:** italiano |
| R-NF-9 | **Grafica:** ~~tema scuro, un solo colore principale~~ **[v1.2]** identità "Shattered Storm" descritta al §14, con i colori definiti in un solo punto |
| R-NF-10 | **Demo:** prima della configurazione il sito mostra dati di esempio, per valutarlo senza alcun account |

---

## 6. Architettura

**[v1.1] Cosa cambia per la SEO.** Oggi le pagine sono costruite nel browser con JavaScript (indirizzi `/#/eventi`). Google le legge male e i social non mostrano anteprime. Con la v1.1 le pagine vengono **generate in anticipo come file HTML statici** a partire dai dati di Firestore, e poi pubblicate su GitHub Pages. Per la band il flusso resta lo stesso: si inseriscono i contenuti dal pannello admin.

```
 Admin ──salva──► Firestore
                      │  (lettura pubblica, nessuna chiave segreta)
                      ▼
          GitHub Actions: build con Astro  ◄── ogni ora (se ci sono novità)
                      │                    ◄── pulsante "Pubblica ora" nel pannello
                      ▼
          GitHub Pages: HTML statico + sitemap ──► Google, social, fan
                      │
                      └── nel browser: commenti, "Ci sarò!", newsletter, player
```

Architettura v1.0 (sostituita dalla v1.1, per riferimento):

```
 Browser del fan / dell'admin
        │
        ├──► GitHub Pages ............ file del sito (HTML, CSS, JS)
        ├──► Firebase Firestore ...... contenuti, commenti, contatori
        ├──► Firebase Authentication . login dell'unico admin
        ├──► GoatCounter / Cloudflare  statistiche visite
        └──► YouTube / Instagram / TikTok  video incorporati
```

| Componente | Servizio scelto | Alternativa gratuita |
|---|---|---|
| Hosting | GitHub Pages | Firebase Hosting, Netlify, Cloudflare Pages |
| Database | Firebase Firestore (piano Spark) | Supabase |
| Login admin | Firebase Authentication (email e password) | — |
| Statistiche | GoatCounter | Cloudflare Web Analytics |
| Immagini | Cartella `img/` nel repository | Cloudinary (piano free) |
| **[v1.1]** Generatore del sito | **Astro** (output statico) | script Node su misura, Eleventy |
| **[v1.1]** Build automatica | **GitHub Actions** | Cloudflare Pages build |

**Note sulle scelte**
- ~~Le pagine del sito sono gestite nel browser con indirizzi del tipo `/#/eventi`.~~ **[v1.1]** Sostituito da pagine statiche con indirizzi veri (R-SEO-1).
- **[v1.1] Perché Astro:** genera HTML statico (ideale per la SEO), lascia usare JavaScript solo dove serve (commenti, "Ci sarò!"), è molto diffuso e ben documentato e pubblica su GitHub Pages con una configurazione ufficiale. Il pannello admin resta una pagina JavaScript come oggi.
- **[v1.1] Nessun segreto nella build:** i contenuti sono già leggibili pubblicamente secondo le regole di Firestore, quindi la build li legge senza chiavi di servizio.
- **[v1.1] Ritardo di pubblicazione:** un contenuto salvato nel pannello compare sul sito alla build successiva (entro l'ora, oppure in circa 2 minuti con "Pubblica ora"). Commenti e contatori restano in tempo reale.
- **[v1.1] "Pubblica ora":** il pannello apre la pagina di GitHub Actions dove si avvia la build con un clic (serve essere loggati su GitHub). Così nessuna chiave di GitHub viene messa nel codice del sito.
- **Firebase Storage** (lo spazio per caricare file) oggi richiede il piano a pagamento. Per questo le immagini si inseriscono come **link**.
- La chiave di configurazione di Firebase è pubblica per natura. La sicurezza è affidata alle regole del database.

---

## 7. Modello dati

| Collezione | Campi | Chi legge | Chi scrive |
|---|---|---|---|
| `events` | title, date, venue, address, city, ticketUrl, description, going | tutti | admin; il pubblico può solo aggiungere 1 a `going` |
| `videos` | title, url, date, description | tutti | admin |
| `posts` | title, date, imageUrl, body | tutti | admin |
| `pages` | title, type (`band`/`member`), role, slug, order, imageUrl, body | tutti | admin |
| `comments` | target (`guestbook` / `event:<id>` / `post:<id>`), name, text, createdAt, approved | il pubblico solo quelli approvati, l'admin tutti | il pubblico solo nuovi messaggi non approvati; l'admin approva, nasconde, elimina |
| `releases` | title, type (`album`/`ep`/`single`), date, coverUrl, spotifyUrl, otherUrl, description | tutti | admin |
| `settings/site` | tagline, heroImage, contactEmail, instagram, youtube, tiktok, spotify, facebook | tutti | admin |
| **[v1.1]** `settings/meta` | updatedAt (aggiornato a ogni salvataggio dal pannello, così la build oraria parte solo se c'è qualcosa di nuovo) | tutti | admin |

**[v1.1]** Ai contenuti `events`, `posts`, `releases` e `pages` si aggiungono: `slug` (fisso dopo la creazione), `seoTitle` e `seoDescription` (facoltativi), `imageAlt` (facoltativo). Agli eventi si aggiungono `status` (`scheduled` / `cancelled` / `postponed`) per i dati strutturati e `imageUrl` (locandina, usata anche per l'anteprima social).

**[v1.1]** Il contatore "Ci sarò!" nelle pagine è quello dell'ultima build; dopo il clic il fan vede subito il valore aggiornato.

Qualsiasi altra collezione è chiusa sia in lettura sia in scrittura.

---

## 8. Limiti dei piani gratuiti

| Servizio | Limite | Stima per il sito |
|---|---|---|
| Firestore | 50.000 letture e 20.000 scritture al giorno, 1 GB | circa 4 letture per visita → oltre 10.000 visite al giorno |
| GitHub Pages | 100 GB di traffico al mese, repository fino a 1 GB | ampiamente sufficiente, se le immagini sono compresse |
| GoatCounter | circa 100.000 pagine viste al mese, solo uso non commerciale | se il sito diventa un'attività commerciale si passa a Cloudflare |
| Buttondown | gratis fino a 100 iscritti | oltre quella soglia si passa a Brevo (gratis fino a 300 email al giorno) o al piano a pagamento |
| Firebase Auth | gratis per email e password | 1 utente |
| **[v1.1]** GitHub Actions | illimitato con repository pubblico; 2.000 minuti al mese con repository privato | build di circa 1–2 minuti, solo quando ci sono novità → poche decine di minuti al mese |
| **[v1.1]** Google Search Console | gratis | — |

Se un limite viene superato, il sito smette di caricare i contenuti fino al giorno dopo. Non arriva nessun addebito, perché il piano Spark non ha carta collegata.

---

## 9. Deploy e gestione

1. **Setup una tantum:** creare il progetto Firebase, il database in Europa (`eur3`), l'utente admin; disattivare le registrazioni; pubblicare le regole; autorizzare il dominio GitHub.
2. **Pubblicazione del sito:** ~~con `git push`, GitHub Pages pubblica dal branch `main`.~~ **[v1.1]** GitHub Actions genera il sito con Astro e lo pubblica su GitHub Pages: a ogni `git push`, ogni ora se ci sono contenuti nuovi, oppure con "Pubblica ora".
3. **Contenuti:** solo dal pannello admin. Non richiedono push. **[v1.1]** Vanno online alla build successiva.
4. **[v1.1] SEO, una tantum:** collegare il dominio, registrare il sito su Google Search Console, inviare la sitemap.
4. **Backup:** esportazione manuale dalla console Firebase (facoltativa).
5. Le istruzioni passo passo sono nel `README.md`.

---

## 10. Fuori dall'MVP
- Account per i fan, like o profili.
- Upload di file dal sito (immagini, audio).
- Vendita diretta di biglietti o merch.
- Notifiche email all'admin per i nuovi commenti (possibile in futuro con un servizio esterno gratuito).
- Più admin o ruoli diversi.

---

## 11. Rischi

| Rischio | Impatto | Mitigazione |
|---|---|---|
| Spam nella bacheca | Medio | Moderazione preventiva, trappola per bot, limite di frequenza. In seguito si può aggiungere Firebase App Check con reCAPTCHA (gratuito) |
| Contatore "Ci sarò!" gonfiato | Basso | Accettato: è un indicatore non certificato |
| Superamento dei limiti gratuiti | Basso | Stime ampie (§8), avvisi di utilizzo nella console Firebase |
| Instagram o TikTok cambiano il formato dei player | Basso | In quel caso si mostra il pulsante "Guarda su …" |
| Cookie dei player esterni senza consenso | Medio | I player si caricano solo dopo un clic del visitatore (R-PRIV-2) |
| **[v1.1]** Contenuto salvato ma non ancora online | Basso | Il pannello mostra "Sarà online entro l'ora" e il pulsante "Pubblica ora" |
| **[v1.1]** Build fallita (es. Firestore non raggiungibile) | Basso | Resta online l'ultima versione buona; GitHub invia un'email di errore |
| **[v1.1]** Posizionamento lento o debole con l'indirizzo `utente.github.io/nome-band` | Medio | Dominio personalizzato (D10) e link al sito da tutti i profili social |
| Perdita della password admin | Medio | Reset password dalla console Firebase |

---

## 12. Criteri di accettazione

- [ ] L'admin fa il login, crea un evento e lo vede sul sito senza ricaricare la pubblicazione.
- [ ] Un visitatore non loggato non riesce a modificare nessun contenuto, nemmeno chiamando direttamente il database.
- [ ] Un fan lascia un messaggio anonimo, che non è visibile finché l'admin non lo approva.
- [ ] Un link YouTube, uno Instagram e uno TikTok si vedono come player nella pagina.
- [ ] "+ Calendario" aggiunge correttamente l'evento al calendario dell'iPhone e a Google Calendar.
- [ ] "Ci sarò!" aumenta il contatore di 1 e non si può ripetere dallo stesso browser.
- [ ] Il sito è usabile su un telefono di 375 px senza scorrimento orizzontale.
- [ ] Le visite compaiono nella dashboard delle statistiche.
- [ ] Un'uscita con link Spotify mostra il player dopo il clic di consenso.
- [ ] L'iscrizione alla newsletter arriva su Buttondown e parte l'email di conferma.
- [ ] Nessun player esterno si carica prima del clic del visitatore.
- [ ] **[v1.1]** Ogni pagina, aperta con JavaScript disattivato, mostra già tutti i testi e i link.
- [ ] **[v1.1]** Il Rich Results Test di Google riconosce `MusicEvent` su una pagina evento e `MusicGroup` sulla home, senza errori.
- [ ] **[v1.1]** Un link a un evento condiviso su WhatsApp mostra titolo, data e immagine.
- [ ] **[v1.1]** `sitemap.xml` elenca tutte le pagine pubbliche e nessuna pagina admin.
- [ ] **[v1.1]** Lighthouse su telefono: SEO ≥ 95, Prestazioni ≥ 90, Accessibilità ≥ 95.
- [ ] **[v1.1]** Un evento creato dal pannello compare sul sito entro un'ora, o in circa 2 minuti con "Pubblica ora".
- [ ] Il costo mensile è 0 €.

---

## 13. Decisioni prese (confermate il 7 dicembre 2026)

| # | Decisione |
|---|---|
| D1 | Commenti dei fan con **approvazione preventiva** |
| D2 | Hosting su **GitHub Pages** |
| D3 | Statistiche con **GoatCounter** |
| D4 | Dominio personalizzato **facoltativo**, aggiungibile dopo |
| D5 | Entrano nell'MVP **Newsletter** (Buttondown) e **Discografia** |
| D6 | Nome della band, colore principale, testi della bio e social: **da fornire** (nel frattempo restano i segnaposto) |
| D7 | Sito **solo in italiano** |

### [v1.1] Decisioni SEO (confermate il 7 dicembre 2026)

| # | Decisione |
|---|---|
| D8 | Pagine statiche generate con **Astro** e pubblicate da **GitHub Actions** su GitHub Pages |
| D9 | Aggiornamento automatico **ogni ora, solo se ci sono novità**, più il pulsante **"Pubblica ora"** |
| D10 | **Dominio personalizzato** consigliato da subito (circa 10 €/anno, unica spesa). Il sito funziona anche senza, su `utente.github.io/nome-band` |
| D11 | Repository GitHub **pubblico** |

---

## 14. [v1.2] Identità visiva: "Shattered Storm"

Tavola di riferimento da aprire nel browser: [design/concept.html](design/concept.html). Il concept "Tra le nuvole" è stato scartato.
La testata della home segue la **variante C** del vetro (D18): [design/glass/c-three.html](design/glass/c-three.html), a confronto con le altre in [design/glass/](design/glass/index.html).

### 14.1 Concetto
**Scuro, d'impatto, pieno di animazioni.** Il riferimento è il poster del Reflexion Concert e le foto dal palco: lastre di vetro che esplodono nel buio, titoli cromati, riflessi olografici, coriandoli lilla e azzurri sotto le luci. A questo si aggiunge la **tempesta**: pioggia e fulmini nella testata.

**Motto della fanpage**: "Baby, Back in line. LYKN NEVER DIE!", in testata (sotto il nome) e nel footer.

Il sito usa solo forme, colori e animazioni originali. **Non** riproduce il logo ufficiale, il poster o le foto senza autorizzazione (vedi D16).

### 14.2 Colori

| Nome | Valore | Uso |
|---|---|---|
| Abisso | `#04080A` | sfondo: nero con un filo di verde-acqua, come il poster |
| Lastra | `#0C1A1E` | pannelli |
| Ghiaccio | `#8FE3E8` | bordi del vetro, fulmini, focus, link |
| Lilla | `#C8B8FF` | coriandoli, luci del palco |
| Rosa palco | `#FF8FD8` | coriandoli, accenti |
| Cromo | gradiente argento | titoli, date, pulsante principale |
| Olografico | gradiente oro → rosa → viola → azzurro → verde | "Ci sarò!", carte dei membri, dettagli |
| Testo | `#EEF6F7` / secondario `#9FB3B7` | contrasto AA su Abisso e Lastra |

**Colore per membro**: come nel poster, ogni membro ha la sua lastra colorata (oggi rosso, verde, giallo, blu, rosa: vedi R-DOO-13). Il colore si sceglie nel pannello admin.

### 14.3 Caratteri
- **Titoli: Unbounded** (900): largo e pesante, con effetto cromato.
- **Testi: Instrument Sans**: pulito e leggibile.
- Gratuiti su Google Fonts. Il logo della band, se autorizzato, può sostituire il nome scritto in testata.

### 14.4 Animazioni

| Animazione | Dove | Quando parte |
|---|---|---|
| **Lastra di vetro 3D** (spessore, rifrazione, riflessi iridescenti) davanti al nome, che si **frantuma al rallentatore** in schegge con bordi luminosi, insieme a coriandoli e lampo | testata home | all'apertura, una volta; poi al tocco nel punto colpito |
| **Schegge sospese** intorno al nome, che fluttuano e seguono il mouse (parallasse) | testata home | dopo la rottura |
| **La lastra si ricompone** (le schegge tornano al loro posto) | testata home | al tocco sulle schegge sospese |
| **Pioggia** e **fulmini** con lampo di luce | testata home | sempre; un fulmine ogni 5–11 secondi |
| **Conto alla rovescia** al prossimo concerto | testata home | sempre |
| **Esplosione di coriandoli** lilla, azzurri, bianchi, argento e rosa | "Ci sarò!", invio di un messaggio | al clic |
| **Il vetro si incrina** sulla card dell'evento | date live | al passaggio del mouse |
| **Carte olografiche** che si inclinano in 3D, con riflesso iridescente che segue il mouse | membri | al passaggio del mouse |
| **Scarica elettrica** che corre lungo il bordo | video, musica, news | al passaggio del mouse |
| **Comparsa delle sezioni** dal basso | tutte le pagine | allo scroll, una volta |

### 14.5 Vincoli (per non perdere SEO e accessibilità)
- **Meno animazioni su richiesta**: se il sistema del visitatore chiede meno animazioni (`prefers-reduced-motion`), restano solo schegge ferme, colori e riflessi al passaggio del mouse.
- **Fotosensibilità**: al massimo un lampo ogni 5 secondi, mai lampeggi ripetuti (WCAG 2.3.1: massimo 3 al secondo).
- **Prestazioni**: tutte le animazioni sono in CSS o in canvas, senza librerie esterne, **con un'unica eccezione: Three.js per la testata 3D della home** (D18). Regole per l'eccezione:
  - Three.js (circa 170 KB compressi) è servito dal sito stesso, non da un CDN, e si carica **solo sulla home e solo dopo** che la pagina è già visibile e utilizzabile; il nome "LYKN" è comunque testo HTML (R-SEO-2).
  - **Versione statica** al posto del 3D se: il visitatore chiede meno animazioni, WebGL non è disponibile, il dispositivo è debole (meno di 4 GB di memoria o meno di 4 core, quando il browser lo dice), oppure il risparmio dati è attivo. La versione statica è un'immagine del titolo con qualche scheggia ferma.
  - Sul telefono: meno schegge (circa la metà), risoluzione ridotta, bagliore più leggero.
  - La scena si ferma quando la testata non è visibile o la scheda è in secondo piano.
  - Restano validi gli obiettivi Lighthouse del §12 (Prestazioni ≥ 90 su telefono), misurati con la testata 3D attiva.
- **Contrasto AA** per tutti i testi, verificato con AccessLint dopo l'applicazione.
- **Testi sempre leggibili**: i contenuti sono nel codice HTML anche prima che partano le animazioni (R-SEO-2).

### 14.6 Decisioni aperte

| # | Domanda | Proposta |
|---|---|---|
| D12 | La tavola [design/concept.html](design/concept.html) va nella direzione giusta? | **Decisa**: sì, si applica a tutto il sito (7 dicembre 2026) |
| D13 | Tema scuro "Shattered Storm" con le animazioni del §14.4? | **Decisa**: sì (7 dicembre 2026) |
| D14 | Font Unbounded + Instrument Sans? | **Decisa**: sì, ospitati sul sito stesso (niente Google Fonts esterno, per la privacy) |
| D15 | Un colore per ogni membro, scelto dal pannello admin? | **Decisa**: sì, tra oro, blu, rosso, viola e verde |
| D18 | Quale vetro per la testata? | **Decisa**: variante C, vetro 3D con Three.js (7 dicembre 2026) |
| D17 | Nome del fan site e dominio | **Decisa**: "LYKN Italia", dominio `lyknitalia.it` (7 dicembre 2026) |

Decisione presa: **D16 — è un fan site** (7 dicembre 2026). Le conseguenze sono al §15.

---

## 15. [v1.2] Regole da fan site (D16)

Il sito è un **fan site non ufficiale** dedicato ai LYKN. Non deve mai sembrare il sito della band o della sua etichetta.

**Identità e trasparenza**
- **R-FAN-1** In ogni pagina, nel footer: "Fan site non ufficiale, non affiliato ai LYKN, a Riser Music o a GMMTV. Tutti i marchi appartengono ai rispettivi proprietari."
- **R-FAN-2** Il nome del sito è quello del fan site (D17), non "LYKN". Il nome della band compare come testo nel nostro carattere, mai con il logo ufficiale.
- **R-FAN-3** Nessun uso del logo, dei poster, delle foto ufficiali o dei loghi degli sponsor, salvo permesso scritto. Immagini ammesse: foto scattate dai fan con il loro consenso, grafiche originali della fanpage, oppure nessuna immagine.
- **R-FAN-4** Video e musica solo tramite i player ufficiali (YouTube, Instagram, TikTok, Spotify dei canali ufficiali). Nessun file caricato sul sito.

**Contenuti**
- **R-FAN-5** La pagina Contatti diventa **"La fanpage"**: email della fanpage, social della fanpage, e una sezione **"Canali ufficiali"** con i link ai profili ufficiali della band e dell'etichetta. Niente booking.
- **R-FAN-6** Gli eventi riportano le date ufficiali e rimandano ai **rivenditori ufficiali** dei biglietti. Si possono aggiungere eventi della fanpage (proiezioni, raduni, streaming party), segnati come tali. Nuovo campo evento: tipo `concerto ufficiale` / `evento della fanpage`.
- **R-FAN-7** La Biografia descrive la band e i membri con testi scritti dalla fanpage, con le fonti ufficiali in fondo.
- **R-FAN-8** Le News sono scritte dalla fanpage e citano la fonte ufficiale (link) quando riportano un annuncio.

**SEO senza fingersi ufficiali**
- **R-FAN-9** Titoli e descrizioni dicono sempre che è un fan site, es. "LYKN live a Bangkok, 24 ottobre 2026 | LYKN Italia fan site".
- **R-FAN-10** Dati strutturati: il sito è un `WebSite` pubblicato dalla fanpage (`Organization`). La band è descritta come `MusicGroup` con `sameAs` verso i profili ufficiali, senza dichiarare che questo sito è il suo. Gli eventi hanno `performer` = la band, `offers` verso il rivenditore ufficiale, e niente `organizer` falso.

**Privacy**
- **R-FAN-11** Il titolare del trattamento nell'informativa è la fanpage (nome e email da D17).

---

## 16. [v1.3] Calendario in home, via "Ci sarò!"

### 16.1 Via il pulsante "Ci sarò!"
- **R-V13-1** Il pulsante "Ci sarò!" e il contatore spariscono da tutte le pagine (anche "N fan c'erano" sugli eventi passati). Sostituisce R-EV-4 (ultima voce), R-EV-5 e R-EV-6.
- **R-V13-2** Le regole di Firestore non permettono più al pubblico di modificare gli eventi: solo l'admin scrive. Il campo `going` già salvato resta nel database ma non si usa più. Nel pannello admin sparisce il conteggio "ci sarò".
- **R-V13-3** I coriandoli restano solo sull'invio di un messaggio in bacheca o nei commenti (§14.4).

### 16.2 Calendario degli eventi in home
Subito dopo la testata con il vetro, prima di "Prossimo live".

- **R-CAL-1** Mostra il **mese corrente**, con frecce **‹ ›** per andare al mese precedente o successivo e un pulsante **"Oggi"** per tornare al mese corrente. Settimana da lunedì a domenica, nomi in italiano.
- **R-CAL-2** [v1.5] Ogni giorno con almeno un evento ha dei **pallini in base ai membri presenti** (non al tipo di evento): un pallino per ogni membro, del colore della sua carta (D15); un unico pallino **olografico** se c'è tutto il gruppo (LYKN); un pallino **bianco tenue** se l'evento non indica membri. Più eventi nello stesso giorno: i pallini si sommano senza ripetizioni. Sotto il calendario la legenda con i nomi e i colori, con margine a sinistra allineato alla griglia. Il giorno di oggi è evidenziato.
- **R-CAL-3** Toccando un giorno con eventi si apre la **pagina Live** (`/eventi/`) già filtrata su quel giorno (§16.3), es. `/eventi/?giorno=2026-12-16`. I giorni senza eventi non sono cliccabili.
- **R-CAL-4** Se il mese non ha eventi compare "Nessun evento questo mese" e, se esiste, un link al prossimo mese con eventi.
- **R-CAL-5** Il calendario mostra **tutti** gli eventi pubblicati, passati e futuri, compresi quelli annullati o rinviati (con la loro etichetta nell'elenco).
- **R-CAL-6** Accessibilità: i giorni con eventi sono link raggiungibili da tastiera, con frecce per spostarsi tra i giorni; ogni giorno ha una descrizione per i lettori di schermo (es. "16 dicembre, 1 concerto ufficiale"). Il cambio di mese viene annunciato.
- **R-CAL-7** Senza JavaScript il mese corrente è già nel codice HTML (generato alla build), con i link agli eventi: Google e chi ha JS disattivato vedono comunque le date. Con JavaScript si naviga tra i mesi senza ricaricare la pagina e senza letture da Firestore (gli eventi sono già nella pagina).
- **R-CAL-8** Stile "Shattered Storm": lastra di vetro come le card degli eventi; i pallini brillano leggermente; il passaggio da un mese all'altro scorre di lato (niente animazione se il visitatore chiede meno movimento).
- **R-CAL-9** Gli orari sono quelli di Roma, come nel resto del sito.

### 16.3 Pagina Live con filtri
La pagina `/eventi/` diventa l'elenco filtrabile di tutti gli eventi. Il calendario della home ci porta già filtrata sul giorno toccato.

- **R-FIL-1** Tre filtri sopra l'elenco:
  - **Titolo**: casella di ricerca; trova gli eventi il cui titolo contiene il testo (senza distinguere maiuscole e accenti);
  - **Giorno**: selettore di data; mostra solo gli eventi di quel giorno;
  - **Persone presenti**: etichette cliccabili **LYKN**, **Nut**, **Hong**, **Tui**, **William**, **Lego**; se ne possono attivare più di una.
- **R-FIL-2** I filtri si combinano tra loro (titolo E giorno E persone). Con più persone selezionate compaiono gli eventi con **almeno una** di esse. L'etichetta **LYKN** indica tutto il gruppo: selezionando un membro compaiono anche gli eventi con LYKN (D24).
- **R-FIL-3** I filtri attivi stanno nell'indirizzo (`?giorno=2026-12-16&persone=nut,hong&q=fan`): la pagina filtrata si può condividere e il tasto Indietro funziona. Un pulsante **"Azzera filtri"** torna all'elenco completo. Il numero di risultati viene annunciato ai lettori di schermo.
- **R-FIL-4** Senza filtri l'elenco resta come oggi: prima le date future, poi le passate. Con il filtro sul giorno si vedono gli eventi di quel giorno anche se è passato.
- **R-FIL-5** Se nessun evento corrisponde: "Nessun evento con questi filtri" e il pulsante "Azzera filtri".
- **R-FIL-6** Senza JavaScript la pagina mostra l'elenco completo (come oggi, buona per Google). I filtri funzionano nel browser sugli eventi già presenti nella pagina, senza letture da Firestore.
- **R-FIL-7** La pagina filtrata ha l'URL canonico `/eventi/` (le versioni con filtri non vanno indicizzate come pagine diverse).

### 16.4 Nuovo campo evento: persone presenti
- **R-EV-9** Ogni evento ha il campo **Persone presenti**: caselle da spuntare nel pannello admin (LYKN, Nut, Hong, Tui, William, Lego). Per un concerto di tutto il gruppo basta spuntare LYKN.
- **R-EV-10** Le persone presenti compaiono come piccole etichette sulla card dell'evento e nella sua pagina.
- **R-EV-11** L'elenco delle persone sta in `site.config.mjs` (D23): se cambia la formazione si modifica lì.
- **R-EV-12** [v1.5] Tre **tipologie** di evento: **Evento ufficiale** (fan meeting, dirette, ospitate TV…), **Concerto** (ufficiale) ed **Evento fanpage** (proiezioni, raduni, streaming party). Il tipo compare come etichetta sulla card e si sceglie nel pannello. Per Google: concerto = `MusicEvent` con la band come performer; evento ufficiale = `Event` con la band come performer; evento fanpage = `Event` organizzato dalla fanpage.

### 16.5 Decisioni
| # | Domanda | Proposta |
|---|---|---|
| D19 | Togliere "Ci sarò!" da tutto il sito, non solo dalla home? | **Decisa**: sì, ovunque |
| D20 | Il calendario mostra anche gli eventi passati? | **Decisa**: sì, con pallini più spenti |
| D21 | Toccando un giorno cosa succede? | **Decisa**: si apre la pagina Live filtrata su quel giorno, con filtri per titolo, giorno e persone (7 dicembre 2026) |
| D23 | Dove si definisce l'elenco delle persone (LYKN + 5 membri)? | **Decisa**: in `site.config.mjs` |
| D24 | Filtrando per un membro (es. Nut) compaiono anche gli eventi di tutto il gruppo (etichetta LYKN)? | **Decisa**: sì |
| D22 | La sezione "Prossimo live" in home resta dopo il calendario? | **Decisa**: sì |

---

## 17. [v1.4] Nuova grafica: "Notte azzurra"

Tavola da aprire nel browser: [design/concept-v2.html](design/concept-v2.html).

### 17.1 Cosa resta e cosa cambia
- **Resta il concept**: vetro, tempesta, coriandoli, olografico, cromo, il motto, tutte le funzioni (calendario, filtri, bacheca, regole da fan site).
- **Cambia la grafica e la composizione**: un sito dove "atterrare e restare". Più **sognante e morbido agli occhi**, sempre **scuro e azzurro**, molto più **dinamico**, con una **home più pulita** e **molte più cose che si muovono**.

### 17.2 Atmosfera
- **Notte azzurra**: sfondo blu notte profondissimo invece del nero verde-acqua; luci morbide azzurre e lilla che respirano lentamente, come un'aurora o le luci del palco viste attraverso un vetro bagnato.
- **Morbido**: angoli più arrotondati, ombre luminose diffuse invece di bordi netti, vetro smerigliato (sfocatura dietro i pannelli), contrasti forti solo sui testi.
- **Il vetro diventa luce**: meno schegge taglienti e bianche, più frammenti trasparenti che galleggiano e rifrangono l'azzurro.
- **Rosa del palco** usato pochissimo, solo come scintilla.

### 17.3 Colori (sostituiscono il §14.2)

| Nome | Valore | Uso |
|---|---|---|
| Notte | `#050B16` | sfondo |
| Profondo | `#0A1626` | pannelli (semitrasparenti, con sfocatura) |
| Azzurro | `#7CCBFF` | luci, link, focus, pallini dei concerti |
| Ghiaccio | `#B8F1F5` | riflessi del vetro, titoli |
| Lilla nebbia | `#B9B4FF` | seconda luce, eventi della fanpage |
| Rosa scintilla | `#FF9AD5` | solo dettagli e coriandoli |
| Testo | `#EAF4F8` / secondario `#A3B6C4` | contrasto AA su Notte e Profondo |
| Cromo e Olografico | come §14.2, ma più chiari e luminosi | titoli, etichette, carte dei membri |

### 17.4 Animazioni (si aggiungono al §14.4)

| Animazione | Dove |
|---|---|
| **Aurora** di fondo: grandi macchie di luce azzurra e lilla che si spostano e respirano lentamente | tutte le pagine, dietro i contenuti |
| **Particelle di luce** e piccoli **frammenti di vetro** che galleggiano e salgono piano | tutte le pagine (poche, sullo sfondo) |
| **Alone del cursore**: una luce morbida segue il mouse e illumina i pannelli di vetro | computer |
| **Titoli che si compongono** lettera per lettera, con una leggera sfocatura che si dissolve | titoli di sezione, allo scroll |
| **Comparsa morbida** delle sezioni: salgono e passano da sfocate a nitide | tutte le pagine |
| **Nastro del motto** "Baby, Back in line · LYKN NEVER DIE" che scorre all'infinito | home, tra le sezioni |
| **Pulsanti che si illuminano** al passaggio del mouse, **senza muoversi** (niente effetto magnetico né spostamenti: richiesta del 7 dicembre) | tutte le pagine |
| **Carte dei membri che fluttuano** in una fila che si muove piano | home e Bio |
| **Parallasse** leggera: sfondo e frammenti si muovono a velocità diverse allo scroll | tutte le pagine |
| **Bolle dei messaggi** che salgono come in una chat | bacheca e invito in home |

### 17.5 Nuova composizione della home (più pulita)
1. **Testata a schermo intero**: il vetro 3D resta (D18) ma più morbido (luci azzurre, schegge più trasparenti, bagliore diffuso). Sotto, solo motto e conto alla rovescia.
2. **Calendario** (§16.2), su una grande lastra di vetro al centro.
3. **Prossimo live**: una sola card grande con conto alla rovescia e pulsanti.
4. **Nastro del motto** che scorre.
5. **I membri**: le 5 carte olografiche in fila, che fluttuano.
6. **Ultimo video e ultima news**, affiancati, senza testi lunghi.
7. **Invito alla bacheca** con i messaggi che salgono.
8. Footer con motto e disclaimer (nessuna newsletter).

Escono dalla home: "Ultima uscita" (resta in Musica) e la newsletter (tolta dal sito).

### 17.6 Vincoli
Restano tutti quelli del §14.5: meno animazioni su richiesta (aurora ferma, niente particelle, niente cursore), al massimo un lampo ogni 5 secondi, Lighthouse ≥ 90 su telefono, contrasto AA, testi nell'HTML. In più:
- **R-V14-1** Aurora e particelle in CSS e in un solo canvas leggero (nessuna libreria nuova); si fermano quando la scheda è in secondo piano.
- **R-V14-2** Sul telefono: niente alone del cursore, metà delle particelle.
- **R-V14-3** I pulsanti non si spostano mai (né all'hover né al clic): cambiano solo luce e colore.

### 17.6b Altre modifiche del 7 dicembre
- **R-V14-4** Nessuna newsletter in tutto il sito (home, footer, pagina della fanpage, informativa privacy, configurazione).
- **R-V14-5** Il sito è una **fanpage**, non un fan club: tutti i testi dicono "fanpage" (menu, pagina `/contatti/` "La fanpage", eventi "Evento della fanpage", informativa). Il valore interno del tipo di evento resta `fanclub`.

### 17.7 Decisioni
| # | Domanda | Proposta |
|---|---|---|
| D25 | La tavola [design/concept-v2.html](design/concept-v2.html) va nella direzione giusta? | **Decisa**: sì |
| D26 | In testata resta il vetro 3D (ammorbidito) o lo sostituiamo con l'aurora e i frammenti che galleggiano? | **Decisa**: resta il vetro 3D, con le luci azzurre della nuova palette |
| D27 | Font: restano Unbounded + Instrument Sans? | **Decisa**: sì, e i titoli usano anche il peso più leggero (400) |

---

## 18. [v1.5] Sito in italiano e inglese

Richiesta del 7 dicembre 2026: il sito è in **italiano e inglese**. L'italiano resta la lingua principale (il sito è "LYKN Italia"); l'inglese serve ai fan di altri paesi.

### 18.1 Indirizzi e cambio lingua
- **R-I18N-1** Italiano all'indirizzo principale (`/eventi/`, `/bio/`…), inglese sotto `/en/` (`/en/eventi/`, `/en/bio/`…). Ogni pagina esiste in entrambe le lingue (D29).
- **R-I18N-2** Nella barra in alto un selettore **IT / EN** porta alla stessa pagina nell'altra lingua (se si è su un evento, allo stesso evento), mantenendo i filtri della pagina Live.
- **R-I18N-3** Lingua iniziale (D30, cambiata il 7 dicembre): alla prima visita, se il browser ha l'italiano tra le sue lingue si resta in italiano, altrimenti si passa alla stessa pagina in inglese. Il selettore IT / EN è sempre disponibile e la scelta fatta a mano viene ricordata sul dispositivo (vale più della lingua del browser). I motori di ricerca non vengono reindirizzati, così entrambe le versioni restano indicizzate. `x-default` punta alla versione inglese.
- **R-I18N-4** `<html lang>` corretto per pagina, `hreflang` it/en/x-default su tutte le pagine, sitemap con le due versioni, `og:locale` `it_IT` / `en_GB`.

### 18.2 Testi
- **R-I18N-5** Tutti i testi fissi del sito (menu, pulsanti, etichette, calendario, filtri, messaggi della bacheca, footer, disclaimer, informativa privacy) sono tradotti in un unico file di traduzioni.
- **R-I18N-6** Date e orari nel formato della lingua: "mer 16 dicembre 2026, ore 19:00" / "Wed 16 December 2026, 7:00 pm"; il calendario inizia di lunedì in entrambe.
- **R-I18N-7** Il motto resta com'è ("Baby, Back in line. LYKN NEVER DIE!"), già in inglese.
- **R-I18N-8** I titoli delle pagine dicono sempre che è un fan site: "LYKN Italia: Italian fan site of LYKN" in inglese.

### 18.3 Contenuti dal pannello (eventi, news, bio, video, discografia)
- **R-I18N-9** Nel pannello ogni contenuto ha, accanto ai campi in italiano, campi **facoltativi in inglese** (titolo, descrizione/testo, testo alternativo delle immagini, titolo e descrizione SEO).
- **R-I18N-10** Se il campo inglese è vuoto, la pagina inglese mostra il testo italiano (D31).
- **R-I18N-11** Slug (la parte finale dell'indirizzo) uguale nelle due lingue.

### 18.4 Bacheca e commenti
- **R-I18N-12** Una sola bacheca e un solo filo di commenti per evento/news, condivisi tra le due lingue: i fan scrivono nella lingua che vogliono (D32).

### 18.5 Vincoli
Restano tutti quelli del §14.5 e §17.6. Nessun servizio di traduzione automatica esterno; nessuna libreria nuova (le traduzioni sono un file del sito).

### 18.6 Decisioni
| # | Domanda | Proposta |
|---|---|---|
| D28 | Inglese sotto `/en/` e italiano all'indirizzo principale? | **Decisa**: sì |
| D29 | Tradurre anche l'informativa privacy e la pagina "La fanpage"? | **Decisa**: sì, tutte le pagine (il pannello admin resta in italiano) |
| D30 | Reindirizzare in automatico in base alla lingua del browser? | **Decisa**: sì. Italiano se il browser lo ha tra le sue lingue, altrimenti inglese; sempre modificabile con il selettore, che ricorda la scelta |
| D31 | Contenuto senza traduzione inglese: cosa si mostra? | **Decisa**: il testo italiano, con una piccola nota "Available in Italian only" |
| D32 | Bacheca e commenti separati per lingua o condivisi? | **Decisa**: condivisi |

---

## 19. [v1.6] Cartina dei fan nella bacheca

Richiesta del 7 dicembre 2026: con il paese dei messaggi (R-COM-1b) la bacheca mostra una **cartina del mondo con i paesi colorati**.

### 19.1 Come funziona
- **R-MAP-1** In cima alla bacheca (`/fan/` e `/en/fan/`) una cartina del mondo nello stile "Notte azzurra": paesi spenti in blu notte, paesi con messaggi in azzurro, più intensi dove i messaggi sono di più, con un leggero bagliore.
- **R-MAP-2** Contano solo i messaggi **approvati** che indicano un paese (D34).
- **R-MAP-3** Passando il mouse o toccando un paese: nome del paese (nella lingua della pagina) e numero di messaggi. Sotto la cartina, la classifica dei primi 5 paesi, utile anche per i paesi troppo piccoli da vedere (es. Singapore) e per chi usa un lettore di schermo.
- **R-MAP-4** All'apertura i paesi si accendono uno dopo l'altro (niente animazione con "meno animazioni" attivo).
- **R-MAP-5** La cartina si aggiorna da sola quando l'admin approva nuovi messaggi, senza pubblicare il sito. Per non consumare le letture gratuite di Firestore, i conteggi stanno in **un solo documento** (`stats/countries`, es. `{ IT: 12, TH: 30 }`): il visitatore legge solo quello. Il pannello lo aggiorna quando approva, nasconde o elimina un messaggio con un paese, e ha un pulsante "Ricalcola la cartina" che rifà i conteggi da zero.

### 19.2 Come si costruisce (D35)
- **R-MAP-6** Il disegno della cartina (contorni dei paesi) è un **SVG generato durante la build** dai dati pubblici di Natural Earth (pacchetto `world-atlas`, licenza ISC, dati di pubblico dominio) con `d3-geo` e `topojson-client`, più `i18n-iso-countries` per collegare i paesi della cartina ai codici di 2 lettere. Queste librerie servono **solo alla build**: nel browser non arriva nessuna libreria, solo l'SVG (circa 30–40 KB compressi) caricato soltanto nella pagina della bacheca.
- **R-MAP-7** Nessun servizio di mappe esterno (Google Maps, Mapbox…): niente cookie, niente costi.

### 19.3 Decisioni
| # | Domanda | Proposta |
|---|---|---|
| D33 | Dove sta la cartina? | **Decisa**: solo in cima alla bacheca |
| D34 | Quali messaggi contano? | **Decisa**: tutti quelli approvati con un paese: bacheca, commenti degli eventi e delle news |
| D35 | Va bene aggiungere `world-atlas`, `d3-geo` e `topojson-client` solo per la build? | **Decisa**: sì. è l'unico modo semplice di avere contorni dei paesi corretti, e nel browser non pesa |

---

## 20. [v1.7] Menu, Eventi, Musica e social ufficiali

Richieste dirette del 7 dicembre 2026.

- **R-V17-1** Nel menu c'è anche **Home** (prima voce).
- **R-V17-2** La sezione "Live" si chiama **Eventi** (in inglese "Events"): menu, titoli, briciole di pane. In home "Prossimo live" diventa **"Prossimo evento"**. L'indirizzo resta `/eventi/`.
- **R-V17-3** La pagina **Musica** mostra in cima il profilo ufficiale dei LYKN su Spotify (player dell'artista, caricato solo dopo il consenso come gli altri player): `https://open.spotify.com/intl-it/artist/16JoSyjAZcwB1b8SvkTSXj`.
- **R-V17-4** **Social ufficiali** della band: X, Instagram, TikTok e Facebook. Compaiono nel footer di tutte le pagine, nella pagina "La fanpage" (Canali ufficiali) e nei dati per Google (`sameAs`).
- **R-V17-5** **Social dei singoli membri** su X, Instagram e TikTok: nella pagina "La fanpage" (una riga per membro) e nella pagina Bio di ogni membro.
- **R-V17-6** Gli indirizzi stanno in `site.config.mjs` (`official`). I campi "Canale ufficiale" del pannello, se compilati, hanno la precedenza.
- **R-V17-8** **Tutti i social si cambiano dal pannello admin** (richiesta diretta): quelli della band e della fanpage in "Impostazioni", quelli di ogni membro nella sua pagina "Biografia" (campi X, Instagram, TikTok). `site.config.mjs` resta solo come valore di partenza quando il campo del pannello è vuoto. Le modifiche arrivano sul sito con "Pubblica", come il resto dei contenuti.
- **R-V17-9** **Pannello admin** (richiesta diretta): menu delle sezioni in alto, diviso in gruppi (Contenuti: Eventi, Video, Discografia, News, Biografia · Fan: Commenti, Destinatari · Sito: Impostazioni), che resta visibile scorrendo. Il riquadro "Pubblicazione" è una barra **fissa in basso**. Su telefono il menu è una riga che scorre di lato.
- **R-V17-10** (richiesta diretta, aggiornata) Su **tutte le pagine**, compreso il pannello admin, c'è un solo pulsante fisso in basso a destra: **↑ torna in cima**. Compare dopo che si è scesi di circa 300px e sparisce di nuovo in cima. Con "riduci movimento" il salto è immediato. Il pulsante "vai in fondo" è stato tolto.
- **R-V17-11** (richiesta diretta) **Cielo stellato** dietro a tutto il sito: tante piccole stelle ferme (alcune azzurre o lilla) che brillano piano, sotto le particelle di luce che salgono. Scorrendo si muovono appena (parallasse leggera). Con "riduci movimento" le stelle restano, ma ferme.
- **R-V17-12** (richiesta diretta) Il **menu del sito** è lo stesso del pannello admin: pulsante ☰ in alto a destra su tutti i dispositivi, che apre un menu a tutto schermo con voci grandi divise in gruppi (Home · LYKN: Eventi, Video, Musica, News, Bio · Fan: LYKYOU, Fanpage) e il selettore IT / EN in fondo. Si chiude con ×, Esc o scegliendo una voce. Senza JavaScript le voci restano visibili come elenco.
- **R-V17-7** Gli account dei membri sono stati raccolti da siti di fan e **vanno verificati** (spunta blu) prima della pubblicazione: un link sbagliato manderebbe i fan su un profilo falso.

---

## 21. [v1.8] Bacheca LYKYOU: mosaico di messaggi, mittente e destinatario

Richiesta del 7 dicembre 2026. I fan dei LYKN si chiamano **LYKYOU**: la bacheca diventa la loro.

### 21.1 Nomi
- **R-LY-1** La pagina `/fan/` si chiama **LYKYOU Messages** (titolo, titolo per Google, briciole di pane), uguale in italiano e in inglese perché è un nome. L'indirizzo `/fan/` non cambia.
- **R-LY-2** La cartina dei fan si chiama **LYKYOU Map**. Il sottotitolo resta tradotto ("Da dove ci scrivete" / "Where you write from").
- **R-LY-3** Nel menu la voce diventa **LYKYOU** (vedi D37).

### 21.2 Ordine della pagina
1. Titolo "LYKYOU Messages", due righe di introduzione e un pulsante **"Scrivi un messaggio"** che porta al modulo.
2. **LYKYOU Map** (com'è oggi, senza numeri d'ordine nella classifica).
3. **Mosaico dei messaggi** (subito sotto la cartina, §21.3).
4. **Modulo** per scrivere.

### 21.3 Mosaico dei messaggi
- **R-LY-4** I messaggi approvati compaiono come **foglietti** sparsi "qua e là": piccole carte di vetro con una leggera rotazione casuale (fra −3° e +3°) e larghezze diverse, che insieme compongono un quadro. Ogni foglietto mostra: **A** (destinatario), l'inizio del messaggio (circa 120 caratteri, poi "…"), **DA** (nome o "Anonimo") con la bandiera del paese.
- **R-LY-5** Il colore del foglietto segue il destinatario: il colore della carta del membro (oro, blu, rosso, viola, verde, come nel calendario), un riflesso olografico per i messaggi ai LYKN.
- **R-LY-6** Si vedono i **50 messaggi più recenti**. Quando si scorre in fondo al mosaico se ne caricano altri 50, finché ci sono (c'è anche un pulsante "Mostra altri messaggi" per chi usa la tastiera o se il caricamento automatico non parte).
- **R-LY-7** **Clic (o Invio) su un foglietto** = il messaggio si apre **ingrandito** in una finestra al centro: testo completo, DA, A, paese e data. Si chiude con la ×, con Esc o cliccando fuori; frecce ‹ › per passare al messaggio precedente o successivo. Il foglietto è un pulsante, quindi funziona anche da tastiera e con i lettori di schermo.
- **R-LY-8** Animazione: i foglietti compaiono a cascata con la sfocatura che si scioglie, come il resto del sito. Al passaggio del mouse **non si spostano**: si illuminano soltanto (R-V14-3). Con "riduci movimento" niente cascata.
- **R-LY-9** Senza messaggi: un foglietto unico "Ancora nessun messaggio. Scrivi il primo".

### 21.4 DA e A
- **R-LY-10** Nel modulo della bacheca il campo nome diventa **DA** (facoltativo, "Anonimo" se vuoto) e si aggiunge il campo **A**, un menu a tendina obbligatorio. Scelta proposta all'apertura: **LYKN**.
- **R-LY-11** **La tendina A si configura dal database**: un documento Firestore `lists/recipients` con l'elenco dei destinatari (codice e nome, es. `lykn` → "LYKN", `nut` → "Nut"…), modificabile nel pannello admin (nuova voce "Destinatari": aggiungi, rinomina, riordina, nascondi). Le modifiche valgono **subito**, senza "Pubblica": il modulo legge l'elenco quando si apre la pagina.
- **R-LY-12** Elenco di partenza: LYKN, Nut, Hong, Tui, William, Lego. Ogni destinatario può avere un colore (per R-LY-5); di partenza quelli delle carte dei membri.
- **R-LY-13** Si salva il **codice** del destinatario (`to: "nut"`), non il nome: se rinomini un destinatario, i messaggi vecchi si aggiornano da soli. Un destinatario nascosto sparisce dalla tendina ma i suoi messaggi restano visibili.
- **R-LY-14** Le regole di Firestore accettano solo un codice presente in `lists/recipients`.
- **R-LY-15** I messaggi già scritti senza destinatario compaiono come indirizzati a **LYKN**.
- **R-LY-16** DA e A valgono **solo per la bacheca**. I commenti di eventi e news restano come sono.
- **R-LY-17** Nel pannello admin, in "Commenti", ogni messaggio della bacheca mostra anche "→ destinatario".
- **R-LY-18** (richiesta diretta) In home resta il riquadro del concept-v2: "La bacheca" · **"Lascia un messaggio per i LYKN"**, con le bolle che salgono. Le bolle mostrano gli **ultimi messaggi veri** della bacheca (nome in evidenza + inizio del messaggio, letti nel browser); finché non ce ne sono, restano le frasi d'invito. Il pulsante porta al modulo della pagina LYKYOU Messages.
- **R-LY-19** (richiesta diretta, aggiornata; sostituisce l'ordine di §21.2) Ordine della pagina LYKYOU Messages, sotto titolo, introduzione e pulsante "Scrivi un messaggio": **1) LYKYOU Map**, **2) gli ultimi 4 messaggi approvati** (stessi foglietti del mosaico, cliccabili e ingranditi nella stessa finestra), **3) il modulo** per scrivere, **4) tutti i messaggi** (mosaico con scorrimento infinito). Il pulsante porta direttamente al modulo.
- **R-V17-13** (richiesta diretta) Filtri della pagina Eventi: in prima riga la striscia dei giorni della settimana corrente con le frecce ‹ › per la settimana prima o dopo (clic su un giorno lo seleziona, un secondo clic lo toglie); in seconda riga le chip delle persone e subito a destra la scelta del fuso orario; ricerca per titolo e giorno preciso stanno nella finestra "Altri filtri", il cui pulsante mostra quanti filtri extra sono attivi.
- **R-V17-14** (richiesta diretta) I link video non incorporabili mostrano un riquadro con il cerchio "play" e il pulsante "Guarda su {sito}", coerente con gli altri pulsanti tondi.
- **R-V17-15** Pagina Fanpage/contatti: le righe dei membri hanno la linea divisoria solo tra un membro e l'altro, non sopra i singoli pulsanti social.

### 21.5 Decisioni (approvate il 7 dicembre 2026, tutte come da proposta)
| # | Domanda | Proposta |
|---|---|---|
| D36 | Il nome si scrive **LYKNYOU** (come hai scritto "i fan si chiamano LYKNYOU") e non "LYKYOU"? | **LYKNYOU**: "LYKNYOU Messages" e "LYKNYOU Map". **Sostituita da D127** |
| D37 | Voce del menu: "LYKNYOU" o "LYKNYOU Messages" (più lunga)? | **LYKNYOU** |
| D38 | Ingrandimento: con frecce ‹ › per scorrere i messaggi, o solo apri e chiudi? | **Con le frecce** |
| D39 | La tendina A è obbligatoria con LYKN già scelto, o c'è anche "Tutti / nessuno in particolare"? | **Obbligatoria, LYKN già scelto** |

---

## 22. [v1.9] Import massivo degli eventi da Excel

Richiesta del 7 dicembre 2026: caricare molti eventi insieme da un file Excel, partendo da un modello scaricabile dal pannello.

### 22.1 Come si usa
- **R-IMP-1** In **Eventi**, accanto a "Nuovo", c'è il pulsante **"Importa da Excel"**. Apre un riquadro con tre passi:
  1. **Scarica il modello** (`modello-eventi.xlsx`).
  2. **Carica il file compilato**: pulsante "Scegli file" oppure trascinando il file nel riquadro. Formati: `.xlsx` (e `.csv`, vedi D40).
  3. **Controlla e importa**: una tabella mostra ogni riga del file con il suo esito (✓ pronta, ⚠ già presente, ✕ errore con il motivo, es. "Data mancante", "Tipologia non valida"). Il pulsante **"Importa N eventi"** salva solo le righe pronte.
- **R-IMP-2** **Prima della conferma non si salva nulla.** Dopo l'import compare il riepilogo ("12 eventi importati, 2 già presenti, 1 con errori") e la lista degli eventi si aggiorna. Gli eventi vanno online con la pubblicazione, come quelli creati a mano.
- **R-IMP-3** Gli eventi importati sono uguali a quelli creati a mano: indirizzo della pagina generato dal titolo e dalla data (stessa regola di oggi, mai duplicato), e si possono poi modificare uno per uno (per esempio per aggiungere i campi SEO).

### 22.2 Il modello
- **R-IMP-4** Il file ha due fogli:
  - **Eventi**: una riga di intestazione e una riga di esempio da sovrascrivere (se resta uguale all'esempio viene ignorata).
  - **Istruzioni**: cosa va in ogni colonna, i valori ammessi e un esempio.
- **R-IMP-5** Colonne (* = obbligatoria):

| Colonna | Cosa scrivere |
|---|---|
| Titolo* | testo |
| Data* | gg/mm/aaaa (va bene anche una cella data di Excel) |
| Ora* | hh:mm, nel fuso della colonna seguente (D41) |
| Fuso orario* | **tendina**: Bangkok · Roma (§23, R-TZ-2) |
| Tipologia* | **tendina**: Concerto · Evento ufficiale · Evento fanpage |
| Persone | nomi separati da virgola, es. `Nut, Hong`; per tutto il gruppo `LYKN`. Accetta solo nomi dell'elenco dei membri |
| Stato | **tendina**: In programma (se vuoto) · Rinviato · Annullato |
| Locale, Indirizzo, Città | testo |
| Paese | codice di 2 lettere (`TH`, `IT`) o nome in italiano o inglese (`Thailandia`, `Thailand`); vuoto = Italia |
| Link biglietti | indirizzo completo `https://…` (solo rivenditori ufficiali) |
| Descrizione | testo |
| Locandina (URL), Descrizione locandina | indirizzo dell'immagine e testo alternativo |
| Titolo EN, Descrizione EN | versione inglese, facoltativa |

- **R-IMP-6** Le tendine di Tipologia e Stato sono vere tendine di Excel, così non si sbaglia a scrivere. I campi SEO non sono nel modello: si aggiungono dopo, evento per evento, se servono.

### 22.3 Controlli
- **R-IMP-7** Una riga ha un **errore** (e non viene importata) se manca un campo obbligatorio, la data o l'ora non si leggono, la tipologia o lo stato non sono tra quelli ammessi, una persona non è nell'elenco, il paese non si riconosce o un link non inizia con `https://`.
- **R-IMP-8** Una riga è **già presente** se esiste già un evento (o un'altra riga del file) con lo stesso titolo nello stesso giorno, senza badare a maiuscole e spazi: non viene importata due volte (D42).
- **R-IMP-9** Righe completamente vuote: ignorate. Al massimo **500 righe** per file.

### 22.4 Come si costruisce
- **R-IMP-10** Tutto avviene nel browser del pannello: il file non va su nessun server. La libreria per leggere e scrivere Excel (ExcelJS, gratuita e open source) è inclusa nel sito e si scarica **solo** quando apri il riquadro d'importazione, quindi il sito pubblico non diventa più pesante.
- **R-IMP-11** Il salvataggio usa scritture a gruppi in Firestore (fino a 500 per volta): resta ampiamente nei limiti gratuiti.

### 22.5 Decisioni (approvate il 7 dicembre 2026, tutte come da proposta)
| # | Domanda | Proposta |
|---|---|---|
| D40 | Accettare anche file `.csv` (per chi usa Google Fogli o Numbers), oltre a `.xlsx`? | **Sì**: `.xlsx` e `.csv`. Google Fogli e Numbers sanno comunque anche esportare in `.xlsx` |
| D41 | L'ora è obbligatoria? Se no, che ora mettere quando manca? | **Obbligatoria**: un evento senza ora sul sito mostrerebbe un orario sbagliato |
| D42 | Gli eventi già presenti si saltano o si aggiornano con i dati del file? | **Si saltano**: l'import aggiunge e non modifica mai quello che c'è già. Per correggere un evento esistente si usa "Modifica" |
| D43 | Import solo per gli Eventi o anche per Video, Discografia e News? | **Solo Eventi** per ora; la stessa base si può estendere dopo |

---

## 23. [v1.10] Fusi orari degli eventi

Richiesta del 7 dicembre 2026: gli orari arrivano a volte in ora di Bangkok, a volte in ora italiana. Chi visita il sito può scegliere il fuso orario in cui vedere gli eventi.

### 23.1 Inserimento: il calcolo si fa subito (data entry)
- **R-TZ-1** Si segue la seconda strada che hai indicato: **l'orario si calcola subito, quando inserisci l'evento**. Scrivi l'ora così come te la passano e scegli il fuso. Il pannello salva l'istante preciso (lo stesso momento in tutto il mondo) e, a parte, il fuso dell'evento. Da lì il sito sa convertire l'orario in qualsiasi fuso, senza altri passaggi da parte tua.
- **R-TZ-2** Nel modulo dell'evento, accanto a "Data e ora", c'è il campo **"Fuso dell'orario"** con **Bangkok** e **Roma**. In fondo all'elenco c'è "Altro fuso…", per un evento per esempio a Tokyo. Il pannello ripropone l'ultimo fuso che hai usato (D45). Sotto il campo compare la conversione, per controllo: "= 14:00 ora italiana" oppure "= 20:00 ora di Bangkok".
- **R-TZ-3** Quando riapri un evento per modificarlo, data e ora sono mostrate **nel fuso dell'evento**, cioè come le avevi scritte.
- **R-TZ-4** Gli eventi già inseriti, che non hanno un fuso, valgono come **ora italiana**: è il modo in cui sono stati scritti finora.
- **R-TZ-5** Anche il modello Excel (§22) ha la colonna **Fuso orario** (tendina Bangkok / Roma).
- **R-TZ-6** La data nell'indirizzo della pagina di un nuovo evento è la data **del luogo dell'evento** (il giorno del concerto a Bangkok). Gli indirizzi già esistenti non cambiano (R-SEO-3).

### 23.2 Sul sito: ognuno sceglie il suo fuso
- **R-TZ-7** Vicino agli orari c'è un selettore **"🕑 Orari in: …"**: nella pagina Eventi (accanto ai filtri), sul calendario e sul prossimo evento in home, e nella pagina di ogni evento. Le scelte disponibili:
  - **Automatico**: il fuso del dispositivo di chi visita, con il nome indicato (es. "Automatico: ora italiana");
  - **Ora italiana**;
  - **Ora di Bangkok**;
  - **Altri fusi…**: l'elenco completo, con il nome della città e lo scarto da GMT (es. "New York (GMT−5)").
- **R-TZ-8** La scelta vale **per tutto il sito** e viene ricordata (come la lingua). Cambiandola, gli orari si aggiornano subito senza ricaricare la pagina: le schede degli eventi, il prossimo evento, il calendario (un evento può cambiare giorno, per esempio le 2:00 di Bangkok sono le 20:00 del giorno prima in Italia) e il raggruppamento per mese.
- **R-TZ-9** Accanto a ogni orario c'è sempre il nome del fuso ("20:00 ora di Bangkok"), così non c'è mai dubbio su quale ora si sta leggendo.
- **R-TZ-10** Nella **pagina dell'evento** si vedono due orari quando il fuso scelto è diverso da quello dell'evento: prima l'ora del luogo, poi quella scelta. Esempio: "sabato 16 dicembre, 20:00 ora di Bangkok · 14:00 ora italiana" (D47).
- **R-TZ-11** Non cambiano, perché indicano già l'istante preciso: il conto alla rovescia, "Aggiungi al calendario" (.ics e Google Calendar, che usano il fuso del telefono di chi lo aggiunge) e i dati per Google (`startDate` con il fuso del luogo, es. `2026-12-16T20:00:00+07:00`).
- **R-TZ-12** Pagina senza JavaScript e motori di ricerca: gli orari sono scritti nel **fuso del luogo dell'evento**, con il suo nome.

### 23.3 Decisioni (approvate il 7 dicembre 2026, tutte come da proposta)
| # | Domanda | Proposta |
|---|---|---|
| D44 | Chi apre il sito per la prima volta vede gli orari in quale fuso? | **Automatico**: il fuso del suo dispositivo (un fan italiano vede l'ora italiana, uno thailandese quella di Bangkok). Può sempre cambiarlo |
| D45 | Nel pannello, che fuso è proposto quando crei un evento? | **L'ultimo usato** (la prima volta Bangkok, visto che la maggior parte degli eventi è in Thailandia) |
| D46 | Il selettore del fuso compare solo dove ci sono orari, o anche in alto accanto a IT/EN? | **Solo dove ci sono orari**: la barra in alto resta pulita |
| D47 | Nella pagina dell'evento mostrare anche l'ora del luogo, oltre a quella scelta? | **Sì**, quando sono diverse |

---

## 24. [v1.11] Pannello admin più semplice

Richiesta del 7 dicembre 2026: il pannello è ancora confuso e macchinoso. Sostituisce il menu a schede di R-V17-9; la barra "Pubblicazione" fissa in basso e i pulsanti ↑ ↓ restano.

### 24.1 Menu
- **R-ADM-1** In alto c'è una barra sottile: a sinistra il **nome della sezione** in cui sei (es. "Eventi"), a destra il pulsante **☰ Menu**. Il pulsante apre un **menu a tutto schermo** con le sezioni in grandi voci, divise in gruppi:
  - **Dashboard** (prima voce, §24.4b);
  - **Contenuti**: Eventi, Video, Discografia, News, Biografia;
  - **Fan**: Messaggi, Imp. messaggi;
  - **Sito**: Impostazioni; poi "Vai al sito" ed "Esci".
  Si chiude con ×, con Esc o scegliendo una sezione. La voce aperta è evidenziata; accanto a "Messaggi" c'è il numero di quelli da approvare.
- **R-ADM-2** Dopo il login si apre la **Dashboard**. Ricaricando la pagina si torna alla sezione in cui eri.

### 24.2 Nomi
- **R-ADM-3** "Commenti" diventa **Messaggi**. "Destinatari della bacheca" diventa **Imp. messaggi** (titolo della pagina: "Impostazioni dei messaggi").

### 24.3 Liste, filtri e modifica
- **R-ADM-4** Ogni lista ha in cima una **barra dei filtri**. I risultati si aggiornano mentre scrivi, con il conteggio ("12 di 40") e "Azzera filtri". Filtri per sezione:

| Sezione | Filtri |
|---|---|
| Eventi | nome, persone (LYKN e i membri), giorno |
| Video | piattaforma (YouTube, Instagram, TikTok, altro), nome, persone |
| Discografia | nome, anno di uscita, tipologia (album, EP, singolo) |
| News | nome, mese |
| Biografia | nome, tipo (pagina band, membro) |
| Messaggi | stato (da approvare, pubblicati), dove (bacheca, eventi, news), destinatario, paese, testo o nome |

- **R-ADM-5** **Eventi** si vedono in due modi, con un interruttore **Lista | Calendario** (il pannello ricorda l'ultimo scelto):
  - **Lista**: come oggi, con data, ora e fuso, titolo, città e persone;
  - **Calendario**: un mese per volta (frecce ‹ › e "Oggi"). In ogni giorno compaiono i titoli degli eventi con il pallino del colore delle persone. Cliccando un evento lo modifichi; cliccando un giorno vuoto crei un evento in quella data. I filtri valgono anche per il calendario.
- **R-ADM-6** **Video** si vedono **a card**: anteprima (miniatura per YouTube, icona della piattaforma per gli altri), titolo, data, piattaforma e persone, con i pulsanti Modifica ed Elimina.
- **R-ADM-7** Per filtrare i video per persone, i video hanno un nuovo campo **"Persone presenti"** (le stesse caselle degli eventi; facoltativo). Vedi D49.
- **R-ADM-8** **Modifica e creazione** si aprono in un **riquadro a parte**: a destra su computer, a tutto schermo su telefono e iPad verticale. I pulsanti Salva e Annulla restano sempre visibili in fondo. Così la lista non salta e non si perde il punto in cui eri (D50).
- **R-ADM-9** I **Messaggi** si vedono come card: nome → destinatario, paese, dove è stato scritto, data e testo. Ogni card ha i pulsanti Approva / Nascondi / Elimina. Il filtro "Da approvare" è attivo all'apertura.

### 24.4 Telefono, iPad, computer
- **R-ADM-10** Su telefono il menu, i filtri (che si aprono con il pulsante "Filtri") e il riquadro di modifica occupano tutto lo schermo. Le card vanno in una colonna su telefono, due su iPad e tre su computer. Il calendario degli eventi su telefono mostra i pallini nei giorni e, sotto, la lista del giorno toccato.

### 24.4b Dashboard
Richiesta del 7 dicembre 2026: una pagina iniziale con le segnalazioni più importanti.
- **R-ADM-11** La Dashboard è fatta di riquadri. In cima vanno quelli **"Da fare"**, evidenziati; ognuno ha il pulsante che porta dritto all'azione. Quando non c'è niente da fare compare "Tutto in ordine ✓".
- **R-ADM-12** **Carica gli eventi del mese**: compare se il **mese in corso** non ha eventi, oppure, dal giorno 20, se **il mese successivo** non ne ha ancora. Testo: "Gennaio non ha ancora eventi". Pulsanti: "Aggiungi evento" e "Importa da Excel".
- **R-ADM-13** **Messaggi da approvare**: quanti sono, con l'anteprima dei 3 più vecchi (nome → destinatario, inizio del testo). Pulsanti "Approva" e "Nascondi" direttamente lì, più "Vedi tutti".
- **R-ADM-14** **Visite al sito** (GoatCounter, gratuito): visite totali e, se GoatCounter le fornisce, quelle degli ultimi 7 e 30 giorni, più il link alla statistica completa su GoatCounter. Per mostrarle nel pannello senza chiavi segrete serve attivare in GoatCounter l'opzione **"Allow adding visitor counts on your website"**: le istruzioni vanno nel README. Senza GoatCounter configurato, il riquadro spiega come attivarlo (D52).
- **R-ADM-15** Altre segnalazioni (D53):
  - **Modifiche non ancora online**: hai salvato dopo l'ultima pubblicazione. Pulsante "Pubblica ora";
  - **Prossimo evento**: titolo, data con fuso e quanti giorni mancano;
  - **Contenuti senza inglese**: quanti eventi, news e uscite non hanno la versione inglese, con il link alla lista filtrata;
  - **Messaggi di questa settimana**: quanti, e da quanti paesi.

### 24.4c Richieste dirette dello stesso giorno
- **R-ADM-16** Nel pannello i **pulsanti mostrano solo l'icona** (matita = modifica, cestino = elimina, ✓ = approva, occhio barrato = nascondi, dischetto = salva, × = annulla, + = nuovo, freccia in su = importa, nuvola = pubblica…). Il nome dell'azione compare passando il mouse e viene letto dai lettori di schermo. Le voci del menu restano scritte.
- **R-ADM-17** **Prima di ogni azione il pannello chiede conferma** in un piccolo riquadro ("Salvare le modifiche a …?", "Eliminare …? Non si può annullare."), con ✓ per confermare e × per annullare. Il pulsante già selezionato è "Annulla", così un Invio per sbaglio non fa danni. Vale per salvare, eliminare, approvare, nascondere, importare, ricalcolare la cartina, salvare impostazioni e destinatari, uscire. Chiudendo il riquadro di modifica con modifiche non salvate chiede se chiudere comunque. Aprire, filtrare e spostarsi tra le sezioni non chiede nulla.
- **R-ADM-18** I messaggi hanno tre stati: **da approvare**, **pubblicati**, **nascosti** (campo `hidden`). "Nascondi" toglie un messaggio dal sito e dalla lista da approvare senza cancellarlo; il filtro "Stato" ha anche "Nascosti".

### 24.5 Decisioni (approvate il 7 dicembre 2026, tutte come da proposta)
| # | Domanda | Proposta |
|---|---|---|
| D48 | "Imp. messaggi" scritto così (abbreviato) nel menu? | **Sì** nel menu, "Impostazioni dei messaggi" come titolo della pagina |
| D49 | Le persone dei video si vedono anche sul sito (come negli eventi) o servono solo per filtrare nel pannello? | **Anche sul sito**, come piccole etichette sotto il titolo del video |
| D50 | La modifica si apre in un riquadro a parte (destra / tutto schermo) invece che sopra la lista? | **Sì** |
| D52 | Visite: si mostrano i numeri di GoatCounter dentro il pannello (serve l'opzione pubblica dei conteggi) o solo un link alla statistica completa? | **Numeri nel pannello + link**. L'opzione rende pubblici solo i conteggi delle visite, nessun dato personale |
| D53 | Le altre segnalazioni di R-ADM-15 vanno bene? | **Sì, tutte e quattro** |
| D51 | Anche per le altre liste (Discografia, News, Biografia) vista a card? | **No**: lista compatta con i filtri. Le card solo per Video e Messaggi, dove l'anteprima aiuta |

---

## 25. [v1.12] Biografie a blocchi, timeline e premi

Richieste del 7 dicembre 2026, approvate lo stesso giorno con le proposte di D54–D57.

### 25.1 Biografie a blocchi (band e membri)
- **R-BIO-1** Ogni pagina Biografia (la band e ogni membro) è fatta di **blocchi** in ordine. Ogni blocco ha: **titolo**, **immagine** (URL, facoltativa, con testo alternativo), **testo** e, se servono, **link esterni** (es. articoli, interviste: titolo del link + indirizzo). Tutti i campi hanno la versione inglese facoltativa 🇬🇧.
- **R-BIO-2** Nel pannello i blocchi si aggiungono, si modificano, si riordinano (↑ ↓) e si eliminano dentro il riquadro di modifica della pagina. Il vecchio campo "Testo" diventa il primo blocco, così niente va perso.
- **R-BIO-3** Sul sito i blocchi si alternano: immagine a sinistra e testo a destra, poi il contrario (su telefono uno sotto l'altro). I link esterni sono una lista "Per approfondire" in fondo al blocco, si aprono in una nuova scheda e mostrano il nome del sito.
- **R-BIO-4** Sotto la biografia c'è il **calendario** (come quello di Eventi) con solo gli eventi di quella persona **più gli eventi di gruppo LYKN**. Nella pagina della band: tutti gli eventi con LYKN. Sotto il calendario, la lista dei prossimi.

### 25.2 Timeline della discografia
- **R-DISC-1** La pagina **Musica** diventa una **timeline verticale** da scorrere: in alto l'ultima uscita, in fondo la prima. Una linea luminosa al centro (a sinistra su telefono) con l'anno e il mese di ogni uscita; le card si alternano ai due lati.
- **R-DISC-2** Ogni card mostra copertina, titolo, tipo (album, EP, singolo) e data. La card è **cliccabile**: porta alla canzone o all'album su **Spotify**; se c'è anche **YouTube** (nuovo campo "Link YouTube" nella Discografia) compaiono due pulsanti, Spotify e YouTube. Il player di Spotify in cima alla pagina resta.

### 25.3 Timeline dell'evoluzione dei LYKN
- **R-EVO-1** Nella Bio della band c'è la **timeline della loro evoluzione**, impostata dall'admin: ogni tappa ha **data** (anche solo anno o mese e anno), **titolo**, **testo breve**, **immagine** facoltativa e **link** facoltativo. Stessa grafica della timeline della discografia.
- **R-EVO-2** Nel pannello una nuova sezione **"Timeline"** (gruppo Contenuti) con lista, filtri (nome, anno) e il riquadro di modifica.

### 25.4 Premi e nomination
- **R-AWD-1** Nella Bio della band c'è la sezione **"Premi e nomination"**, da scorrere di lato (una fila di card, con frecce ‹ › su computer e trascinamento con il dito su telefono). Ogni card: **premio** (es. "Nome del premio 2025"), **categoria**, **anno**, **esito** (🏆 Vinto oppure Nomination), a chi va (LYKN o un membro), link facoltativo alla fonte.
- **R-AWD-2** Sopra la fila, due filtri veloci: Tutti · Vinti · Nomination. Nelle Bio dei membri compaiono solo i premi di quel membro.
- **R-AWD-3** Nel pannello una nuova sezione **"Premi"** (gruppo Contenuti) con filtri (nome, anno, esito, persona).

### 25.5 Decisioni (approvate il 7 dicembre 2026, tutte come da proposta)
| # | Domanda | Proposta |
|---|---|---|
| D54 | Il calendario nella Bio: mese per volta come in Eventi, o solo la lista dei prossimi eventi? | **Calendario mese per volta + lista dei prossimi** sotto |
| D55 | La timeline dell'evoluzione è solo nella Bio della band o anche in quelle dei membri (tappe di un membro)? | **Solo band** per ora; ogni tappa può comunque indicare le persone coinvolte |
| D56 | Premi: anche le nomination non vinte si vedono sul sito? | **Sì**, con l'etichetta "Nomination"; i vinti con 🏆 e in evidenza |
| D57 | Discografia: la card porta a Spotify o apre il player dentro la pagina? | **Porta a Spotify / YouTube** in una nuova scheda (niente cookie di terzi finché non scegli) |


## 26. [v1.13, approvata e realizzata] Nuovo menu, footer completo, avviso cookie tecnici

Anteprima cliccabile: `design/menu-b2.html`. Sostituisce R-V17-12 (menu a tutto schermo, non piaciuto). Il menu a tutto schermo resta solo nel pannello admin.

### 26.1 Menu (proposta B rivista)
- **R-MENU-1** Le voci, nell'ordine: **Home** (solo su PC), **Eventi, LYKYOU, LYKN, Link, Altro**. LYKN porta alla biografia (`/bio/`). **Link** apre un sottomenu con **Video** e **Musica**. **Altro** contiene **News** e **Fanpage**.
- **R-MENU-2** Le tre voci principali sono **Eventi, LYKYOU e Link**: hanno l'icona colorata (azzurro, rosa, lilla) e il testo più chiaro. Nessuna voce ha bordo o sottolineatura, tranne la sezione attiva (R-MENU-5).
- **R-MENU-3** **PC (da 1000px circa):** barra in alto con tutto il menu visibile: logo, voci con icona, lingua a destra. Link è un menu a tendina (Video, Musica, ognuno con una riga di descrizione). News e Fanpage stanno direttamente nella barra, dopo un separatore, senza "Altro".
- **R-MENU-4** **iPad e telefono (sotto i 1000px circa):** in alto restano solo logo e lingua. In basso c'è un **dock** fluttuante sempre visibile con cinque voci (icona più etichetta): Eventi, LYKYOU, LYKN, Link, Altro. **Home non è nel dock** (richiesta diretta): si torna alla home toccando il logo "LYKN Italia" in alto. Link e Altro aprono un piccolo riquadro sopra il pulsante.
- **R-MENU-5** Solo la **sezione attiva è cerchiata** (richiesta diretta), con il colore della voce: su PC un anello luminoso, nel dock l'icona su sfondo pieno. Su Video o Musica si accende Link, su News o Fanpage si accende Altro.
- **R-MENU-6** Accessibilità: i sottomenu sono pulsanti con `aria-expanded` e si chiudono con Esc o con un clic fuori. Il dock ha `aria-label` e la voce corrente ha `aria-current="page"`. Le aree cliccabili sono di almeno 44px.
- **R-MENU-7** Su iPad e telefono il pulsante ↑ (R-V17-10), l'avviso cookie e la fascia "modalità demo" stanno sopra il dock. Il contenuto della pagina ha in fondo lo spazio del dock, così niente resta coperto.

### 26.2 Footer completo
- **R-FOOT-1** Il footer ha, in alto, il motto e quattro colonne (su telefono una sotto l'altra):
  - **Menu:** tutte le pagine, con Video e Musica scritte per esteso;
  - **LYKN ufficiali:** i social della band e i link ai social di ogni membro;
  - **La fanpage:** i social della fanpage, "Chi siamo e contatti", Privacy, Cookie;
  - **Credits:** un testo breve.
- **R-FOOT-2** I social della fanpage e il testo dei credits si modificano dal pannello admin, in Sito › Impostazioni (italiano e inglese). Senza testo, i credits mostrano: "Sito fatto da fan per fan dalla fanpage LYKN Italia. Foto e video appartengono ai rispettivi proprietari."
- **R-FOOT-3** Il footer è una **fascia a tutta larghezza** della pagina (richiesta diretta). Dentro ci sono tutto: colonne, credits e, in fondo, © anno, nome del sito e la frase "fan site non ufficiale". Il motto resta sopra la fascia.

### 26.3 Avviso cookie tecnici
- **R-CK-1** Il sito usa solo memoria tecnica: la lingua, il "ricorda la scelta" dei player e lo stato dell'avviso stesso. Le statistiche GoatCounter non usano cookie. Per i soli cookie tecnici serve un'informativa, non un consenso (linee guida del Garante, 2021). Per questo l'avviso ha **un solo pulsante "Ho capito"** e un link "Dettagli" alla pagina Privacy, sezione Cookie.
- **R-CK-2** L'avviso compare alla prima visita, in basso: su PC a destra, su telefono sopra il dock. Una volta chiuso non torna più (la scelta è salvata in memoria locale). Non blocca la pagina e si può leggere il sito anche senza chiuderlo.
- **R-CK-3** La pagina Privacy riceve una sezione "Cookie" con l'elenco delle voci in memoria e a cosa servono. Il footer ha un link diretto a quella sezione.
- **R-CK-4** I player esterni restano bloccati finché non si clicca (R-PRIV-2): l'avviso non li sblocca.
- **R-CK-5** (richiesta diretta: "fallo carino") Aspetto: un cookie disegnato con una stellina, che dondola piano; titolo "Nut ha preparato dei cookies proteici per te" (richiesta diretta; il testo sotto inizia sempre con "Solo cookie tecnici:") (sempre "cookie", mai "biscotti": richiesta diretta) (EN "Only technical cookies"), una riga di testo, il link "Dettagli" e il pulsante chiaro "Ho capito ✦". Il bordo è olografico come quello della card LYKYOU e l'avviso entra scivolando dal basso. Con "riduci movimento" non c'è nessuna animazione.

## 27. [v1.14, approvata e realizzata] Cinema e Photocard

Due nuove sezioni del sito, ognuna con la sua sezione nel pannello admin (gruppo "Contenuti"). Come per il resto del sito, le immagini e i file si inseriscono come **link** (URL). Non c'è un archivio file a pagamento.

### 27.1 Cinema (`/cinema/`)
- **R-CIN-1** Nel pannello admin, sezione **Cinema**, ogni titolo ha:
  - tipo: Serie o Film;
  - immagine (locandina) con la sua descrizione;
  - titolo (più il titolo in inglese, facoltativo);
  - data di uscita;
  - trama breve (facoltativa, italiano e inglese);
  - **link alle piattaforme**, quanti se ne vuole: nome (es. "YouTube GMMTV", "Netflix", "iQIYI") e URL, aggiunti e tolti come i link dei blocchi della Bio.
- **R-CIN-2** Per ogni membro dei LYKN (Nut, Hong, Tui, William, Lego) c'è una riga con:
  - la spunta "è presente";
  - se presente: il **personaggio** e, facoltativo, gli **episodi** in testo libero (es. "1–12", "ep. 3, 5, 8", "cameo ep. 10").
  - Un titolo deve avere almeno un membro presente.
- **R-CIN-3** La pagina pubblica mostra una griglia di locandine, dalla più recente alla più vecchia. Ogni scheda ha:
  - etichetta Serie o Film e anno;
  - titolo;
  - i membri presenti con il personaggio (es. "Nut è Kai · ep. 1–12");
  - i pulsanti delle piattaforme, che si aprono in una nuova scheda.
- **R-CIN-4** Sopra la griglia ci sono i filtri: chip dei membri (stesso stile della pagina Eventi) e Serie / Film. Se la data di uscita è nel futuro, la scheda ha l'etichetta "In arrivo".
- **R-CIN-5** Nella pagina Bio di ogni membro compare una sezione **"Serie e film"** con i suoi titoli e il personaggio.
- **R-CIN-6** Nei dati per Google ogni titolo è un `TVSeries` o un `Movie`, con il cast.
- **R-CIN-7** (realizzazione) Le locandine sono verticali (2:3): ogni scheda ha la locandina a sinistra e il testo a destra. Su PC le schede sono due per riga, su telefono una. Nella Bio la sezione "Serie e film" mostra solo il personaggio di quel membro e ha il link "Tutte le serie e i film".

### 27.2 Photocard (`/photocard/`)
- **R-PC-1** Nel pannello admin, sezione **Photocard**, ogni **edizione** ha:
  - nome;
  - anno di uscita;
  - stato (nazione) e città;
  - numero di photocard per pacchetto;
  - tipo: **solo LYKN** oppure **GMMTV** (edizione condivisa con altri artisti GMMTV);
  - descrizione breve (facoltativa).
- **R-PC-2** Per ogni edizione:
  - il **numero di card** di ciascun membro (Nut, Hong, Tui, William, Lego) e il numero di **card di gruppo**; il totale lo calcola il sito;
  - le **immagini**, quante se ne vuole (URL e descrizione), riordinabili;
  - i **template scaricabili** (uno o più, D61): per ognuno il link al file che carichi tu (es. PDF o PNG su Google Drive o nella cartella del sito) e la sua etichetta.
- **R-PC-3** La pagina pubblica mostra le edizioni dalla più recente. Ogni edizione è una card con:
  - immagine di copertina (la prima), nome, anno, città e stato;
  - etichetta "Solo LYKN" o "GMMTV";
  - "N card per pacchetto";
  - una piccola tabella con le card per membro, quelle di gruppo e il totale;
  - la galleria delle immagini, che si aprono ingrandite con le frecce ‹ › (come i messaggi LYKYOU);
  - un pulsante **"Scarica"** per ogni template, se ci sono.
- **R-PC-4** Filtri: anno e tipo (Solo LYKN / GMMTV).

### 27.3 Menu, footer e dati
- **R-27-1** Cinema e Photocard entrano nel sottomenu **Link**, che diventa: Video, Musica, Cinema, Photocard. Le tre voci principali e le cinque voci del dock non cambiano. Compaiono anche nella colonna Menu del footer.
- **R-27-2** Collezioni nel database: `screen` (Cinema) e `photocards`. Sono pubbliche in lettura e solo l'admin scrive. Entrano nei contenuti di esempio della modalità demo e nel controllo "manca l'inglese" della Dashboard.
- **R-27-3** Ogni pagina ha versione italiana e inglese, titolo e descrizione per Google, e la voce nella sitemap.

### 27.4 Decisioni da prendere (proposta in grassetto)
| # | Domanda | Proposta |
|---|---|---|
| D58 | Dove vanno nel menu? | **Nel sottomenu Link** (Video, Musica, Cinema, Photocard) |
| D59 | "Stato" dell'edizione è la nazione (es. Thailandia) o la disponibilità (es. disponibile / esaurita)? | **Nazione**, insieme alla città. Se intendevi la disponibilità si aggiunge un campo a parte |
| D60 | Nella Bio dei membri compaiono anche serie e film? | **Sì**, sezione "Serie e film" (R-CIN-5) |
| D61 | Il template delle photocard: un solo file per edizione o più (es. fronte e retro)? | **Più file**, ognuno con la sua etichetta (es. "Fronte", "Retro") |

## 28. [v1.15, approvata e realizzata] Accendere e spegnere le sezioni del sito

- **R-SEZ-1** (richiesta diretta) Nel pannello admin, in **Sito › Impostazioni**, c'è il riquadro **"Sezioni del sito"** con un interruttore per ognuna: Eventi, LYKYOU, LYKN (Bio e pagine dei membri), Video, Musica, News, Fanpage, Cinema, Photocard. **Home e Privacy restano sempre accese.** Prima di salvare compare la conferma (R-ADM-17).
- **R-SEZ-2** Una sezione spenta **sparisce** dappertutto: barra del menu, dock, sottomenu Link e Altro, footer, mappa del sito per Google e blocchi della home che ci portano (es. il calendario della home se Eventi è spento). Vale per italiano e inglese. Il sottomenu Link o Altro, se tutte le sue voci sono spente, non compare. Il dock mostra solo le voci accese.
- **R-SEZ-3** **Non si può entrare nemmeno scrivendo l'indirizzo.** Alla pubblicazione successiva le pagine della sezione spenta non vengono proprio create, quindi l'indirizzo porta alla pagina "Pagina non trovata". Questo vale anche per le pagine interne, come il dettaglio di un evento o di una notizia. Il cambio diventa visibile con la pubblicazione (pulsante "Pubblica" del pannello), come gli altri contenuti, e il pannello lo ricorda dopo il salvataggio.
- **R-SEZ-4** Anche i **dati** della sezione spenta non si leggono più dall'esterno. Le regole del database bloccano la lettura pubblica di quella raccolta (per esempio `events` se Eventi è spento), così nessuno può leggerli interrogando direttamente il database. L'admin continua a vederli e modificarli.
- **R-SEZ-5** Spegnere **non cancella nulla**: i contenuti restano nel database e tornano visibili quando si riaccende la sezione e si pubblica.
- **R-SEZ-6** Nel pannello le sezioni spente restano nel menu dell'admin con l'etichetta "spenta", così si possono preparare i contenuti prima di accenderle.

| # | Domanda | Proposta |
|---|---|---|
| D62 | Se una delle tre voci principali (Eventi, LYKYOU, Link) è spenta, il dock si restringe o al suo posto sale un'altra voce? | **Si restringe**: restano solo le voci accese |
| D63 | Bloccare anche la lettura dei dati (R-SEZ-4)? | **Sì** (altrimenti chi conosce il database potrebbe leggerli) |

- **R-SEZ-7** (realizzazione) I contenuti di una sezione spenta spariscono anche dalle altre pagine. Per esempio, con Eventi spento non compaiono il conto alla rovescia, il calendario della home e quello della Bio. Con LYKN spento non compaiono i membri della home e i loro profili nel footer, perché vengono dalle pagine della Bio.
- **R-SEZ-8** Con LYKYOU spenta non si possono più scrivere messaggi in bacheca. Con Eventi o News spenti non si possono scrivere commenti a eventi o notizie.

### 28.1 Note su fluidità e aspetto (7 dicembre 2026, richieste dirette)
- **R-V17-16** Animazioni più fluide:
  - aurora senza sfocatura ricalcolata a ogni fotogramma;
  - pannelli senza sfocatura dello sfondo (sfondo pieno sfumato), mentre barra, dock e finestre la mantengono;
  - stelle disegnate con immagini già pronte e aggiornate a ogni fotogramma, così lo scorrimento non scatta;
  - pioggia a risoluzione 1×;
  - testata 3D a risoluzione ridotta, con qualità che si abbassa da sola se il dispositivo rallenta.
- **R-V17-17** Scritta LYKN della testata meno luminosa (bagliore ridotto). Nel 3D non c'è più "FAN SITE" sotto il titolo, perché copriva il motto.
- **R-V17-18** Cielo stellato più rado: circa la metà delle stelle, meno stelle grandi, luminosità più bassa.
- **R-V17-19** Il titolo LYKN della testata 3D resta nitido (sostituisce la risoluzione ridotta di R-V17-16). La scritta, che nel 3D è un'immagine disegnata sul fondale dietro il vetro, ha sempre almeno un pixel per ogni pixel dello schermo (fino a 4096 px di larghezza). La testata usa sempre la risoluzione piena dello schermo (fino a 2×), anche sul telefono: se il dispositivo rallenta si spegne il bagliore, ma la risoluzione non si abbassa. Il vetro intero davanti alla scritta è trasparente e non più smerigliato, così non la sfoca.
- **R-V17-20** Le card dei membri non restano mai da sole su una riga. Con 5 membri: su iPad e telefono 3 sopra e 2 sotto, centrate.
- **R-V17-21** Le file di card che scorrono di lato (es. Premi) sfumano sui bordi, invece di tagliare la card di netto. La sfumatura compare solo dal lato dove c'è altro da vedere.

## 29. [v1.16, approvata e realizzata] Schermata di caricamento e pagina 404

### 29.1 Schermata di caricamento (richiesta diretta)
- **R-LOAD-1** Mentre la pagina si carica compare una schermata a tutto schermo:
  - sfondo blu notte, come il sito;
  - solo le stelle, ferme o che brillano piano;
  - al centro tre puntini che pulsano uno dopo l'altro;
  - sotto, la scritta **"Entering the LYKYOU world..."**.
- **R-LOAD-2** Compare **solo se il caricamento è lento**, cioè se la pagina non è pronta dopo circa 0,4 secondi. Così, passando da una pagina all'altra con una connessione buona, non lampeggia ogni volta. Quando la pagina è pronta sparisce con una dissolvenza breve.
- **R-LOAD-3** La schermata è scritta direttamente nella pagina (niente file in più da scaricare), quindi appare subito. Se qualcosa va storto sparisce comunque da sola dopo 8 secondi, anche senza JavaScript.
- **R-LOAD-4** Accessibilità: i lettori di schermo leggono solo "Caricamento…" / "Loading…". Con "riduci animazioni" i puntini e le stelle restano fermi.
- **R-LOAD-5** Vale per il sito pubblico, non per il pannello admin.

### 29.2 Pagina 404 (richiesta diretta)
Oggi esiste già una pagina "Pagina non trovata" semplice, con testo in italiano e inglese e 4 link. Proposta di rifarla nello stile del sito:
- **R-404-1** In alto un grande **"404"** con lo stesso effetto cromato della scritta LYKN, sul cielo stellato.
- **R-404-2** (richiesta diretta) Il titolo è "Ops, William ha cancellato questa pagina per errore.", con sotto la frase in inglese, più piccola ("Oops, William deleted this page by mistake."). La pagina è una sola per tutte e due le lingue, perché GitHub Pages ne permette una sola.
- **R-404-3** C'è un pulsante "Torna alla home". Sotto ci sono le card delle sezioni, con la stessa icona del menu. Compaiono **solo le sezioni accese** (§28).
- **R-404-4** La pagina resta fuori dalla mappa per Google, che non la indicizza.
- **R-404-5** (realizzazione) Le card delle sezioni non restano mai da sole su una riga. Sono 5 + 4 su PC e 3 per riga su iPad e telefono, centrate.

| # | Domanda | Proposta |
|---|---|---|
| D64 | La scritta del caricamento: in inglese per tutti o tradotta ("Stai entrando nel mondo LYKNYOU...")? | **In inglese per tutti**, come l'hai scritta (è una frase "di marca") |
| D65 | "LYKYOU" nella richiesta: è LYKNYOU, come la bacheca? | **Sì, LYKNYOU** |
| D66 | Mostrarla a ogni caricamento lento o solo alla prima apertura del sito? | **A ogni caricamento lento** (R-LOAD-2) |

## 30. [v1.17, approvata e realizzata] Eventi senza orario

Richiesta diretta (7 dicembre 2026): deve essere possibile inserire un evento senza indicare l'orario, quando non è ancora stato comunicato.

### 30.1 Inserimento
- **R-NT-1** Nel modulo dell'evento, sotto "Data e ora", c'è la spunta **"Orario non ancora comunicato"**. Con la spunta il campo dell'ora si disattiva e basta la data. Quando l'orario arriva, togli la spunta e lo scrivi.
- **R-NT-2** Nel **modello Excel** (§22) la colonna **Ora** diventa facoltativa. Se è vuota, oppure contiene "–", "-", "da definire" o "TBA", l'evento viene importato senza orario. Il controllo delle righe lo segnala con una nota, non con un errore.
- **R-NT-3** Il **fuso orario** resta obbligatorio anche senza ora, perché dice in quale giorno cade l'evento (il giorno del luogo).
- **R-NT-4** Nel database l'evento ha `noTime: true`. La data si salva a mezzogiorno del giorno dell'evento, nel suo fuso, così l'ordine degli eventi e il calendario restano giusti.

### 30.2 Sul sito
- **R-NT-5** Dove di solito c'è l'ora compare **"Orario da definire"** (EN: "Time TBA"), con la data. La data è quella **del luogo dell'evento** e non cambia con il fuso scelto da chi visita (R-TZ-7), perché senza orario non si può convertire.
- **R-NT-6** Calendario (home e Bio): l'evento sta nel suo giorno, senza ora.
- **R-NT-7** **Conto alla rovescia** in home: se il prossimo evento non ha orario, mostra solo i **giorni** che mancano, senza ore e minuti.
- **R-NT-8** **"Aggiungi al calendario"** (.ics e Google Calendar): l'evento si aggiunge come evento di **tutto il giorno**.
- **R-NT-9** **Dati per Google**: `startDate` contiene solo la data (es. `2026-12-09`), senza ora. È un formato accettato da schema.org.
- **R-NT-10** Un evento senza orario che è "oggi" resta tra i prossimi fino alla fine della giornata.

### 30.3 Decisioni (proposta in grassetto)
| # | Domanda | Proposta |
|---|---|---|
| D67 | Il testo al posto dell'ora | **"Orario da definire"** / **"Time TBA"** |
| D68 | Gli eventi già importati con le 12:00 provvisorie (GrabFood del 9, Seoul Hafe del 12, The Zentric del 25) | **Rifaccio l'Excel** (poi corretto in novembre, R-NT-12) con l'ora vuota, così li importi già senza orario. Se li hai già importati, togli l'ora dal pannello con la nuova spunta |

### 30.4 Note di realizzazione
- **R-NT-11** Excel degli eventi rifatto: GrabFood (9), Seoul Hafe (12) e The Zentric (25) hanno la cella Ora vuota e si importano senza orario.
- **R-NT-12** (7 dicembre) Gli eventi erano di **novembre 2026**, non di dicembre: il mese mancava nella fonte. Il file giusto è `import/eventi-lykn-novembre-2026.xlsx`. I 17 eventi di dicembre importati per sbaglio vanno eliminati dal pannello (Seleziona tutti → Elimina).

## 31. [v1.18, piccole correzioni realizzate] Select e pulsanti del pannello

Richiesta diretta (7 dicembre 2026).
- **R-UI-1** Tutte le select (sito e pannello) hanno una **freccia disegnata** dentro il bordo, a 18px dal lato destro, al posto di quella del browser che finiva quasi sul bordo arrotondato.
- **R-UI-2** Nel pannello, i pulsanti **solo icona** restano **solo nelle righe delle tabelle/liste** (modifica, elimina, approva, nascondi, sposta su/giù, apri sul sito), nella X di chiusura dei riquadri e nelle frecce mese precedente/successivo del calendario.
- **R-UI-3** Tutti gli altri pulsanti hanno **icona + testo**: Nuovo evento, Importa da Excel, Lista/Calendario, Filtri, Azzera filtri, Oggi, Annulla/Salva, Pubblica ora, Vai al sito, Vedi tutti, Aggiungi…, Scarica il modello, Ricalcola cartina, GoatCounter. Se serve una spiegazione più lunga, è nel suggerimento al passaggio del mouse.
- **R-UI-4** Su telefono la barra degli strumenti va a capo; Lista/Calendario occupa tutta la riga.

## 32. [v1.19, approvata e realizzata] Pannello: selezione multipla e menu come il sito

Richiesta diretta (7 dicembre 2026): "eventi > permessi selezione multipla ed elimina" e "il menu non mi piace, metti come quello della pagina pubblica".

### 32.1 Selezione multipla negli eventi
- **R-SEL-1** Nella vista **Lista** degli eventi ogni riga ha una **casella** a sinistra. **Subito sopra la lista**, allineato alle caselle, c'è **"Seleziona tutti (N)"**, che seleziona solo gli eventi **visibili con i filtri attuali**. (Rivisto il 7 dicembre: accanto al conteggio era troppo lontano dalla lista.)
- **R-SEL-2** Appena c'è almeno un evento selezionato compare una **barra fissa in basso** (al posto della barra Pubblicazione, finché la selezione resta): "**3 selezionati**", **Deseleziona**, **Elimina (3)**.
- **R-SEL-3** "Elimina" chiede conferma: "Eliminare 3 eventi? Non si può annullare." con l'elenco dei titoli (al massimo 5, poi "e altri N").
- **R-SEL-4** L'eliminazione avviene in **un'unica operazione** sul database (fino a 500 alla volta). Al termine: "3 eventi eliminati" e la lista si aggiorna.
- **R-SEL-5** Cambiando filtri o passando alla vista Calendario la selezione si azzera. Nel calendario non c'è selezione multipla.
- **R-SEL-6** Le icone di riga (modifica, elimina singolo) restano come ora.

### 32.2 Menu del pannello come quello del sito
- **R-AM-1** **PC e iPad orizzontale**: barra in alto in vetro, uguale a quella pubblica. A sinistra "LYKN Italia · Admin". Al centro le voci a pillola, con **solo la voce attiva cerchiata** e senza sottolineatura: **Dashboard · Eventi · Contenuti ▾ · Messaggi · Impostazioni ▾**. A destra **Vai al sito** ed **Esci**.
  - **Contenuti ▾** apre un menu a tendina con icone, come "Link ▾" del sito: Video, Discografia, News, Pagine, Timeline, Premi, Cinema, Photocard.
  - **Messaggi** ha il pallino col numero di quelli da approvare.
  - **Impostazioni ▾**: Impostazioni del sito, Destinatari dei messaggi.
- **R-AM-2** **Telefono e iPad verticale**: barra in basso come il dock del sito, con **Dashboard · Eventi · Messaggi · Contenuti · Altro**. "Contenuti" e "Altro" aprono il foglio a schermo intero con le schede a icone, come "Altro" del sito.
- **R-AM-3** Il pulsante con le tre linee in alto a destra sparisce. Le sezioni spente nelle impostazioni restano nel menu con l'etichetta "spenta", come ora.
- **R-AM-4** La barra Pubblicazione su telefono sale sopra il dock, senza coprirlo.

### 32.3 Decisioni (proposta in grassetto)
| # | Domanda | Proposta |
|---|---|---|
| D69 | Selezione multipla anche nelle altre sezioni (video, news, messaggi…) | **Solo eventi per ora**; il codice la rende facile da estendere |
| D70 | Voci principali della barra | **Dashboard, Eventi, Contenuti ▾, Messaggi, Impostazioni ▾** |

### 32.4 Note di realizzazione
- **R-AM-5** Le voci del menu sono link `#sezione`: il tasto Indietro del browser riporta alla sezione precedente.
- **R-AM-6** Il nome della sezione è il titolo grande della pagina, sotto la barra. In alto a destra restano **Vai al sito** ed **Esci** (con conferma).
- **R-SEL-7** Su telefono la casella sta accanto al testo dell'evento e le icone di riga vanno sotto. La barra di selezione va su due righe: il conteggio sopra, Deseleziona ed Elimina sotto.
- **R-SEL-8** Quando c'è una selezione parziale, la barra in basso offre anche **"Seleziona tutti (N)"**.

### Nota del 7 dicembre 2026
- **R-LY-20** Pagina LYKYOU: il blocco **"Gli ultimi messaggi"** compare solo se c'è almeno un messaggio approvato. Se non ce ne sono, o se il caricamento non riesce, il blocco non si vede.
- **R-NT-13** Se il prossimo evento senza orario è **oggi**, il conto alla rovescia e il cerchio del prossimo evento mostrano **"Oggi"** (EN "Today") invece di "00 giorni". Con un giorno solo si legge "1 giorno".

## 33. [v1.20, approvata e realizzata · logo sostituito da §46] Logo del sito

Richiesta diretta (7 dicembre 2026): logo con la mascotte LYKYOU dentro un cerchio con la bandiera italiana. Scelta la proposta **G – Tricolore acceso** (`design/logo-g.svg`): mascotte intera in vettoriale (ricalcata dall'immagine fornita), bandiera verde #00B862, bianco, rosso #FF3347, bordo azzurro del sito #7CCBFF.

### 33.1 Dove compare
- **R-LOGO-1** **Intestazione del sito**: il logo rotondo sta a sinistra di "LYKN Italia · FAN SITE", alto quanto la barra (circa 36 px su PC, 30 px su telefono). Cliccandolo si va alla Home, come ora.
- **R-LOGO-2** **Pannello admin**: stesso logo a sinistra di "LYKN Italia · ADMIN".
- **R-LOGO-3** **Icona della scheda del browser** (favicon): il logo in SVG, con un PNG 32 px per i browser che non leggono l'SVG.
- **R-LOGO-4** **Icona sulla schermata Home** di iPhone/iPad (apple-touch-icon): PNG 180 px su fondo blu notte del sito, così gli angoli arrotondati di iOS non mostrano il bianco.
- **R-LOGO-5** **Immagine per i social** (anteprima quando si condivide un link): se la pagina non ha una sua immagine e nelle impostazioni non c'è l'immagine principale, si usa un'immagine 1200×630 con il logo su fondo blu notte e la scritta "LYKN Italia · fan site". Oggi in quel caso non c'è nessuna immagine.
- **R-LOGO-6** Nei dati per i motori di ricerca, la fanpage (Organization) ha il logo (PNG 512 px).

### 33.2 Regole
- **R-LOGO-7** Il logo nell'intestazione è decorativo (il nome del sito è già scritto accanto): testo alternativo vuoto, nessun testo letto due volte dagli screen reader.
- **R-LOGO-8** I file stanno in `public/`: `logo.svg`, `favicon-32.png`, `apple-touch-icon.png`, `logo-512.png`, `og-default.png`. Tutto gratuito, nessun servizio esterno.
- **R-LOGO-9** I file di lavoro restano in `design/` (proposte, mascotte vettoriale).

### 33.3 Decisioni (proposta in grassetto)
| # | Domanda | Proposta |
|---|---|---|
| D71 | Logo accanto al nome o al posto del nome | **Accanto al nome** (il nome resta leggibile e indicizzato) |
| D72 | Immagine social di ripiego | **Sì, logo su fondo blu notte** |

### 33.4 Note di realizzazione
- **R-LOGO-10** Sotto i 440 px di larghezza il logo scende a 30 px. A 320 px di larghezza nome, logo e selettore lingua stanno ancora su una riga, senza scorrimento orizzontale.

## 34. [v1.21, approvata e realizzata] Caricamento con il logo e testata più leggera

Richiesta diretta (7 dicembre 2026): "quando faccio il reload c'è un quadrato bianco che appare, non quello che volevo impostare io (blu, logo lampeggiante con scritto caricamento)" e "è lento, causa ancora attribuibile all'animazione del break glass".

### 34.1 Cause trovate
- **Quadrato bianco**: le lettere di LYKN entrano con una sfocatura animata. In Chrome, finché dura la sfocatura, il riempimento cromato della lettera si vede come un rettangolo pieno (circa mezzo secondo, sulla "L").
- **Lentezza**: la testata 3D è la parte più pesante del sito:
  - 540 KB di codice;
  - un vetro "fisico" (trasparenza vera, iridescenza, doppio strato lucido) che obbliga a disegnare la scena due volte per ogni fotogramma;
  - bagliore e bordi lisciati fatti su un'immagine intermedia a risoluzione doppia;
  - 60 fotogrammi al secondo **sempre**, anche quando il vetro è fermo.

### 34.2 Schermata di caricamento (sostituisce R-LOAD-1 e R-LOAD-2)
- **R-LOAD-6** Al centro, su sfondo blu notte con le stelle, c'è il **logo del sito (§33) che pulsa piano** (si accende e si spegne), con sotto la scritta **"Caricamento…"** (EN "Loading…").
- **R-LOAD-7** Compare **subito**, senza attendere 0,4 secondi, quando si apre o si ricarica il sito, e copre la pagina finché non è pronta, testata compresa. Così non si vede più nulla che si monta a metà. Se la testata 3D tarda, la schermata se ne va comunque dopo **2,5 secondi** e la testata compare con la sua dissolvenza. Passando da una pagina all'altra del sito resta il comportamento di oggi: compare solo se la pagina è lenta.
- **R-LOAD-8** Restano R-LOAD-3 (sparisce da sola dopo 8 secondi anche senza JavaScript), R-LOAD-4 (lettori di schermo; con "riduci animazioni" il logo resta fermo) e R-LOAD-5 (non nel pannello admin).

### 34.3 Lettere del titolo
- **R-HERO-1** Le lettere di LYKN salgono e compaiono in dissolvenza **senza sfocatura**. Il quadrato bianco sparisce e l'entrata costa meno al browser.

### 34.4 Testata 3D più leggera (stesso aspetto, quasi)
- **R-HERO-2** **Fermo = meno fotogrammi**: quando il vetro non si sta rompendo né ricomponendo, la testata disegna 30 fotogrammi al secondo invece di 60. Le luci che fluttuano lente non perdono fluidità visibile.
- **R-HERO-3** Il **vetro** usa un materiale lucido più semplice: riflessi e iridescenza restano, ma senza la trasparenza "fisica" che ridisegna tutta la scena. Il vetro resta trasparente e la scritta dietro nitida.
- **R-HERO-4** Bordi lisciati con 2 campioni invece di 4 anche su PC: la differenza non si nota col bagliore.
- **R-HERO-5** Resta R-V17-19: risoluzione piena e scritta nitida.

### 34.5 Decisioni (proposta in grassetto)
| # | Domanda | Proposta |
|---|---|---|
| D73 | Scritta della schermata: "Caricamento…" o la frase di prima "Entering the LYKYOU world..." | **"Caricamento…" / "Loading…"**, come hai scritto ora |
| D74 | Schermata subito a ogni apertura e ricarica, o solo se lento | **Subito ad apertura e ricarica**, solo se lento passando tra le pagine |
| D75 | Vetro più semplice (R-HERO-3): cambia un po' la resa dei riflessi | **Sì**, è il risparmio più grande; se non ti piace si torna indietro |

### 34.6 Note di realizzazione
- **R-LOAD-9** "Apertura" significa che si arriva da un altro sito, da un link esterno o dalla barra degli indirizzi; "ricarica" è il tasto ricarica. Con la schermata davanti, la testata 3D parte subito invece di aspettare che il browser sia libero, così è pronta prima.
- **R-HERO-6** Il vetro somma soltanto riflessi e iridescenza alla scena, senza coprirla. Se dopo 120 fotogrammi il dispositivo resta lento, il bagliore si spegne come prima; da fermo conta come lento solo sotto i 22 fotogrammi al secondo.
- **R-HERO-7** (rivisto il 7 dicembre, richiesta diretta: "mi piaceva però che passassero sopra alla scritta") Solo il **vetro intero** usa il materiale leggero. Le **schegge** tornano vetro "vero" che passa sopra la scritta e la deforma. Il costo della trasparenza fisica c'è solo mentre il vetro è rotto, e da fermo si disegna comunque a 30 fps.
- **R-HERO-8** (7 dicembre, "ancora quando ricarico si vedono le lettere schiacciate per 1-2 sec") Le lettere del titolo HTML si animano su un elemento e hanno il riempimento cromato su un altro: così Chrome non mostra più il rettangolo bianco. Quando la testata 3D è pronta con la schermata di caricamento ancora davanti, il titolo 3D sostituisce quello HTML **di colpo**, e la schermata se ne va solo dopo il primo fotogramma 3D: non si vedono più due LYKN sovrapposti di misure diverse. Senza schermata, il titolo HTML sparisce in 0,3 secondi.

## 35. [v1.22, correzioni] Modalità scura dei browser e pagine senza grafica dopo una pubblicazione

Segnalazione (7 dicembre 2026): "nella versione dark, molte frasi non si leggono. es: cerchio con oggi è quasi trasparente".

- **R-DARK-1** Il sito è già scuro. Alcuni browser (Samsung Internet in modalità scura, Chrome con il tema scuro per i siti, l'estensione Dark Reader) lo ricolorano comunque e scuriscono le scritte con il riempimento cromato o olografico ("Oggi", i titoli), che diventano quasi invisibili. Il sito ora dichiara di avere già un tema scuro (`color-scheme`, media query `prefers-color-scheme: dark`, `darkreader-lock`), così quei browser lo lasciano com'è.
- **R-CACHE-1** Dopo una pubblicazione, per circa 10 minuti un browser può mostrare la pagina vecchia senza grafica: la pagina, tenuta in memoria, chiede file di stile che non esistono più. Ora a ogni pubblicazione restano online anche i file delle pubblicazioni dei 3 giorni precedenti.
- **R-DARK-2** (7 dicembre, Samsung Internet in modalità scura: "No, ancora no") Samsung Internet ricolora il sito anche se dichiara il tema scuro. Solo su Samsung Internet, le scritte a sfumatura cromata o olografica hanno un colore pieno: "Oggi", titoli, LYKN, "LYKN NEVER DIE!", la striscia "Baby, Back in line", le date degli eventi e il pallino di "LYKN (tutto il gruppo)". Sono bianco ghiaccio, lilla e azzurro, che restano leggibili anche quando il browser ricolora.
- **R-DARK-3** (7 dicembre, "ma mi piaceva più prima") Su Samsung Internet le scritte tornano con un effetto simile a prima, ma fatto in modo che il browser non lo scurisca. Il **cromo** è testo bianco ghiaccio con una maschera di trasparenza che ricrea la fascia più scura a metà lettera. L'**olografico** è un colore che scorre piano tra azzurro, lilla, rosa e menta; con "riduci animazioni" resta lilla. La striscia "Baby, Back in line" torna con le lettere solo contornate, ma con un contorno pieno.
- **R-DARK-4** (7 dicembre, "non la voglio a intermittenza") Su Samsung Internet l'**olografico** (motto in fondo "LYKN NEVER DIE!" e striscia che scorre a metà pagina) non cambia più colore: è fermo, con una lettera per colore che va da azzurro a lilla, rosa e menta. Il **cromo** della scritta in fondo ripete la fascia più scura su ogni riga, così ogni riga ha lo stesso aspetto.

## 36. [v1.23, approvata e realizzata] Discografia da Spotify: titoli thai e inglesi, date, album e video

Richiesta diretta (7 dicembre 2026): "Musica, leggi la discografia su Spotify e importa nomi brani (thai e traduzione titolo in en), data uscita, album…", con l'elenco dei video ufficiali (titolo, data, link YouTube).

### 36.1 Cosa ho letto su Spotify
Il profilo dei LYKN ha **30 uscite**: 2 album, 24 singoli e 4 versioni alternative. Per ognuna ho la data esatta, i brani, gli artisti ospiti e la copertina.
- **Album:** *DUSK & DAWN* (14/10/2025, 12 brani) e *LYKN DUSK & DAWN – Japanese Deluxe* (01/04/2026, 14 brani: i 12 dell'album più CHARM e NO WORRIES in giapponese).
- **Singoli più recenti, che non sono nel tuo elenco:** หน้าไหว้หลังหลอก (Oh My Gosh) del 15/09/2026, ครั้งแรกพอทน (Not Again) con Joke iScream del 04/11/2026, คงต้องเป็นคนนี้ (Always Been) del 13/11/2026.
- **Versioni alternative:** SUGOI Speed Up e Slowed Down (20/09/2024), CHARM e Who Says "Unleashed Tour Version" (24/03/2026).
- **Let's GO** (07/04/2026) **non è su Spotify**: c'è solo il video.

### 36.2 Campi di un'uscita
- **R-SPOT-1** Il **titolo** è quello inglese ufficiale, cioè quello tra parentesi su Spotify (es. "You Shine I Choose"). Nuovo campo **"Titolo thai"** con il titolo originale (es. ล็อกมง). Se il titolo è solo inglese (UMM UMM, LYKYOU, HUI LAY HUI), il campo thai resta vuoto.
- **R-SPOT-2** Nuovo campo **"Con"** per gli artisti ospiti (es. Bow Maylada; Joong Archen e Pond Naravit). Il titolo resta pulito, senza "[feat. …]".
- **R-SPOT-3** Nuovo campo **"Brani"** per album ed EP: un brano per riga, nello stesso formato (inglese, thai). Nella pagina dell'uscita compare la lista numerata.
- **R-SPOT-4** I singoli delle serie hanno nella descrizione, in italiano e in inglese, "Colonna sonora della serie *Thame-Po: Heart That Skips a Beat*" (All I Need, I Know You Want Me, Would You Mind?, Who Says, Fly High).
- **R-SPOT-5** **Link YouTube** = il video ufficiale del tuo elenco. **Copertina** = quella di Spotify (640 px). **Link Spotify** = la pagina dell'uscita, quindi nella timeline la card porta lì.

### 36.3 Sul sito
- **R-SPOT-6** Nella timeline e nella pagina dell'uscita: titolo inglese grande, sotto il **titolo thai** più piccolo (marcato come lingua thai), poi "con Bow Maylada" se ci sono ospiti. Uguale su IT ed EN.
- **R-SPOT-7** Dati per Google: `alternateName` con il titolo thai, `byArtist` con gli ospiti, `track` con la lista dei brani degli album.

### 36.4 Import
- **R-SPOT-8** In **Contenuti › Discografia** compare **"Importa da Excel"**, come negli Eventi (§22): modello scaricabile, controllo riga per riga, salvataggio a gruppi, tutto nel browser. Colonne: Titolo, Titolo thai, Con, Tipo, Data, Link Spotify, Link YouTube, Copertina, Brani, Descrizione, Descrizione EN.
- **R-SPOT-9** Preparo io il file già compilato, `import/discografia-lykn.xlsx`, con le uscite scelte in D77. Tu lo importi dal pannello (serve il tuo accesso).
- **R-SPOT-10** Se esiste già un'uscita con lo stesso link Spotify, l'import la segnala e non la duplica.

### 36.5 Date diverse tra Spotify e il tuo elenco
La data dell'uscita è quella di Spotify; quella del video ufficiale non si mostra (D79). Le differenze:
| Brano | Spotify | Tuo elenco (video) |
|---|---|---|
| Feel Like Me | 14/10/2025 (uscito insieme all'album) | 14/09/2025 |
| Who Says | 20/02/2025 | 19/02/2025 |
| Would You Mind? | 14/02/2025 | 13/02/2025 |
| Trick or Treat | 29/10/2024 | 29/11/2024 |

Quelle di un giorno sono probabilmente dovute al fuso: il video esce la sera in Thailandia, Spotify a mezzanotte.

### 36.6 Decisioni (proposta in grassetto)
| # | Domanda | Proposta |
|---|---|---|
| D76 | "Traduzione titolo in EN": titolo inglese ufficiale o traduzione letterale del thai? | **Titolo inglese ufficiale** (quello di Spotify). Una traduzione letterale fatta da me rischia errori |
| D77 | Quali uscite importare | **26**: i 2 album e i 24 singoli, senza le 4 versioni alternative (Speed Up, Slowed Down, Tour Version), più **Let's GO** con solo il video |
| D78 | Le 3 uscite nuove (Oh My Gosh, Not Again, Always Been) senza video nel tuo elenco | **Le importo** con il solo link Spotify; il video lo aggiungi dal pannello quando vuoi |
| D79 | Data da mostrare | **Quella di Spotify**; per Trick or Treat va bene ottobre? |
| D80 | Dove sta il titolo thai | **Sotto il titolo inglese**, più piccolo |

### 36.7 Note di realizzazione
- **R-SPOT-11** (7 dicembre, richiesta diretta: "mancano i soli dei ragazzi su Spotify") Le uscite soliste dei membri stanno sui loro profili Spotify personali, non su quello dei LYKN. Nuovo campo **"Artista"** (LYKN, Nut, Hong, Tui, William, Lego). Nella timeline il nome del membro compare accanto a tipo e anno. Sopra la timeline ci sono i pulsanti **Tutti · LYKN · nomi dei membri** (solo quelli con uscite) con il conteggio; le card visibili riprendono l'alternanza sinistra/destra. Il filtro "Artista" c'è anche nel pannello.
- **R-SPOT-12** I profili Spotify personali sono **link social** dei membri: Nut (NUTDAN), Hong (HONGSHI), Tui (TuiChayatorn), William (William Jakrapatr), Lego (LEGO). Stanno in `site.config.mjs` e nel nuovo campo "Profilo Spotify personale" della pagina Bio del membro, che ha la precedenza. Compaiono dove compaiono già X, Instagram e TikTok dei membri (Bio, Fanpage, footer).
- **R-SPOT-13** **Let's GO è il singolo solista di Hong** (ถูกสเปก, 07/04/2026), non un'uscita dei LYKN: per questo non era sul profilo del gruppo.
- **R-SPOT-14** Il file `import/discografia-lykn.xlsx` ha **44 righe**: 26 dei LYKN (2 album e 24 singoli) e 18 soliste (Hong 1, Nut 1, Lego 2, Tui 4, William 10). Le canzoni delle serie hanno la nota "Colonna sonora della serie …" in italiano e inglese. *Cat Me If You Can* è un singolo di FELIZZ con Lego ospite: sta sotto Lego, con FELIZZ nel campo "Con". La data salvata è mezzogiorno in Thailandia del giorno di uscita, così il giorno è lo stesso anche in Italia.

## 37. [v1.24, approvata e realizzata] Pannello: selezione multipla, modifica in blocco e import da Excel in tutte le liste

Richiesta diretta (7 dicembre 2026): "In ogni lista lato admin devo poter editare e cancellare massivamente con checkbox le righe, come per gli eventi, o fare import da Excel".

Liste interessate: **Eventi, Video, Discografia, News, Biografia, Timeline, Premi, Cinema, Photocard, Messaggi**. Restano fuori le Impostazioni e i Destinatari, che non sono liste di contenuti.

### 37.1 Selezione multipla ovunque
- **R-MASS-1** La selezione degli eventi (§32, R-SEL-1…8) vale per **tutte le liste**: casella su ogni riga, "Seleziona tutti (N)" sopra la lista (solo le righe visibili con i filtri attuali), barra fissa in basso con il conteggio, **Deseleziona**, **Modifica (N)** ed **Elimina (N)**.
- **R-MASS-2** "Elimina" funziona come per gli eventi: conferma con i titoli (al massimo 5, poi "e altri N"), un'unica operazione sul database e il messaggio finale "N … eliminati".
- **R-MASS-3** Negli **Eventi** la selezione resta solo nella vista Lista, non nel Calendario. Nei **Video**, dove la lista è a card, la casella sta nell'angolo in alto a sinistra della card.

### 37.2 Modifica in blocco
- **R-MASS-4** **"Modifica (N)"** apre un riquadro con i campi della sezione che ha senso avere uguali su più righe. Ogni campo ha una spunta **"Cambia"**: si cambiano solo i campi spuntati, gli altri restano com'erano riga per riga. Esempi:
  - **Eventi:** tipologia, stato, persone, fuso orario, locale, città, paese;
  - **Video:** persone;
  - **Discografia:** artista, tipo, con (ospiti);
  - **Biografia:** tipo, colore;
  - **Timeline:** come mostrare la data, persone;
  - **Premi:** anno, esito, persone;
  - **Cinema:** tipo;
  - **Photocard:** anno, stato, città, tipo.
- **R-MASS-5** Le **persone** si possono **aggiungere** (es. aggiungi Nut a 10 video), **togliere**, oppure **sostituire** la lista intera.
- **R-MASS-6** Non si cambiano in blocco titoli, link, date precise, testi, descrizioni e campi SEO, che sono diversi per ogni riga.
- **R-MASS-7** Prima di salvare compare la conferma: "Cambiare *stato → Rinviato* in 4 eventi?". Il salvataggio è un'unica operazione e poi la lista si aggiorna.
- **R-MASS-8** **Messaggi:** al posto di "Modifica" la barra ha **Approva (N)** e **Nascondi (N)**, oltre a Elimina.

### 37.3 Import da Excel in tutte le liste
- **R-MASS-9** Ogni lista tranne i Messaggi ha **"Importa da Excel"**, con lo stesso giro di Eventi e Discografia: modello scaricabile con tendine e foglio "Istruzioni", controllo riga per riga, niente salvato prima di "Importa", righe già presenti saltate.
- **R-MASS-10** Le colonne del modello sono i campi della sezione. I campi a più righe che hanno una schermata loro restano fuori dall'Excel e si aggiungono poi dal pannello:
  - cast e piattaforme del Cinema;
  - numero di card e immagini delle Photocard;
  - blocchi della Biografia.
- **R-MASS-11** "Già presente" vuol dire:
  - **Video:** stesso link;
  - **News e Timeline:** stesso titolo nello stesso giorno;
  - **Premi:** stesso titolo, categoria e anno;
  - **Cinema e Photocard:** stesso titolo e stesso anno;
  - **Biografia:** stesso nome.
- **R-MASS-12** Dopo un import il pannello ricorda che le novità vanno online con **"Pubblica ora"**.

### 37.4 Decisioni (approvate)
| # | Domanda | Proposta |
|---|---|---|
| D81 | Quali campi si cambiano in blocco | **Tendine, persone, numeri e campi brevi condivisi** (locale, città, paese, ospiti); niente titoli, link, date e testi |
| D82 | Anche "Esporta in Excel" (scarica la lista, la correggi e la reimporti) | **Non ora**: con la modifica in blocco serve meno. Se lo vuoi si aggiunge dopo |
| D83 | Import per Biografia, che ha poche pagine | **Sì comunque**, per avere lo stesso pulsante in ogni lista |

### 37.5 Note di realizzazione
- Ogni lista (righe o schede) ha la casella di selezione, "Seleziona tutti" e la barra con Deseleziona, Modifica (n) ed Elimina (n). Nella vista Calendario degli eventi la selezione non c'è: si usa la vista Lista.
- Messaggi: al posto di "Modifica" ci sono "Approva (n)" e "Nascondi (n)"; i conteggi del sito si aggiornano come per l'azione singola.
- Modifica in blocco: ogni campo ha la casella "Cambia"; solo i campi spuntati vengono scritti. Le persone si possono aggiungere, togliere o sostituire. Cambiando il fuso di più eventi resta l'ora scritta (es. 17:00) e cambia l'istante. Prima di applicare viene chiesta conferma.
- Import: Eventi e Discografia usano i loro modelli (§§ precedenti, §36); le altre liste un modello generato dai campi della sezione, con foglio "Istruzioni" e tendine. Le righe già presenti e quelle con errori sono mostrate e saltate.
- Le scritture vanno a gruppi di 400. Le modifiche ai contenuti vanno online con "Pubblica ora"; i messaggi subito.
- Discografia (aggiunta su richiesta): ogni riga mostra le icone dei link presenti (Spotify, YouTube, altro link), che aprono il link in una nuova scheda. Nuovo filtro "Link mancanti": senza Spotify, senza YouTube, senza nessuno dei due, senza almeno uno dei due.

## 38. [v1.25, approvata e realizzata] Giochi per LYKYOU

Richiesta diretta (7 dicembre 2026): una sezione di giochini per le fan. Scelti: **Memory dei ragazzi**, **Quiz LYKN**, **Indovina la canzone dal brano**, **Che membro sei?** e **Collega la foto concept alla canzone**.

### 38.1 La sezione
- **R-GAME-1** Nuova pagina **Giochi** (`/giochi/` e `/en/giochi/`), con interruttore in Impostazioni → Sezioni come le altre (§28). Nel menu del sito sta in "Altro" (D84).
- **R-GAME-2** La pagina è un elenco di schede, una per gioco, con titolo, una riga di spiegazione e "Gioca". Ogni gioco si apre nella stessa pagina (`/giochi/#memory` ecc.), così si può condividere il link diretto.
- **R-GAME-3** Tutto gira nel browser: nessun account, nessuna classifica, niente salvato sul database. Il **record personale** (tempo migliore, punteggio migliore) resta solo sul dispositivo (memoria del browser, non un cookie); la pagina Privacy lo dice in una riga.
- **R-GAME-4** A fine partita: risultato, "Gioca ancora" e **"Condividi"** (testo tipo "Ho fatto 8/10 al Quiz LYKN di LYKN Italia" + link). Sul telefono usa la condivisione del sistema, sul PC copia il testo.
- **R-GAME-5** Tutti i giochi si usano con dita, mouse e tastiera, hanno testi alternativi sulle foto, rispettano "riduci animazioni" e sono in italiano e inglese. Si controllano su telefono, iPad e PC.
- **R-GAME-6** I giochi usano i contenuti già presenti (discografia, timeline, premi, foto) e si aggiornano a ogni pubblicazione. Un gioco senza abbastanza contenuti non compare (es. Memory con meno di 6 foto).

### 38.2 Memory dei ragazzi
- **R-GAME-7** Carte coperte a coppie, con le foto dei membri. Tre livelli: **Facile** 12 carte (6 coppie), **Medio** 16, **Difficile** 24. Si contano mosse e tempo.
- **R-GAME-8** Le foto vengono da una nuova lista del pannello **Giochi → Foto del Memory** (foto, membro, testo alternativo), così puoi scegliere foto quadrate e riconoscibili (D85). Ogni partita pesca a caso tra quelle presenti.
- **R-GAME-9** Quando una coppia è trovata compare il nome del membro sotto le due carte.

### 38.3 Quiz LYKN
- **R-GAME-10** 10 domande a scelta multipla (4 risposte), una alla volta; dopo ogni risposta si vede subito quella giusta, con una riga di spiegazione se c'è.
- **R-GAME-11** Domande di due tipi, mescolate:
  - **automatiche**, create dai contenuti: "In che anno è uscito *X*?", "Qual è il titolo thai di *X*?", "Chi canta *X* da solista?", "Quale premio hanno vinto nel *anno*?", "Cosa è successo il *data*?" (dalla timeline);
  - **scritte da te** nel pannello, lista **Giochi → Domande del quiz** (domanda, 4 risposte, quella giusta, spiegazione, in italiano e inglese), con import da Excel come le altre liste.
- **R-GAME-12** Ogni partita è diversa (domande a caso). Una "sfida del giorno" uguale per tutti si può aggiungere dopo (D86).

### 38.4 Indovina la canzone dal brano [tolto, vedi 38.9]
- **R-GAME-13** Si ascolta un pezzo di una canzone e si sceglie il titolo tra 4. 10 round, punti in base a quanto in fretta rispondi.
- **R-GAME-14** **Limite da decidere (D87)**: il sito non può ospitare l'audio delle canzoni (diritti), quindi il suono deve venire da un lettore ufficiale. Il lettore di **YouTube** si può far partire dal secondo che scegli, ma mostra il titolo del video e non può essere coperto o nascosto (regole di YouTube). Il lettore di **Spotify** non permette di scegliere il punto né di nascondere il titolo. Tre strade:
  - **A (proposta)** Lettore YouTube visibile ma **piccolo e senza immagine utile**: si usa il video del brano con l'audio (non l'MV), si parte da un secondo scelto da te a metà canzone e il titolo compare solo nella barra del lettore. Va provato su un prototipo prima di confermarlo: se il titolo è troppo visibile si passa a B.
  - **B** Senza audio: si indovina da **indizi** (copertina sfocata che si schiarisce, anno, titolo thai, artista). Dopo la risposta parte il brano per ascoltarlo.
  - **C** File audio caricati da te (5–10 secondi): sconsigliato per i diritti.
- **R-GAME-15** Nel pannello, in Discografia, un campo facoltativo **"Gioco: secondo di partenza"** e **"Gioco: link YouTube audio"**; le uscite senza link non entrano nel gioco.

### 38.5 Che membro sei?
- **R-GAME-16** Test di **8 domande** di personalità; ogni risposta dà punti a uno o più membri. Alla fine: il membro, una foto, due righe di descrizione e **una sua canzone da ascoltare** (dalla discografia), più "Condividi".
- **R-GAME-17** Domande, risposte e descrizioni finali si scrivono nel pannello, lista **Giochi → Test "Che membro sei?"**. Tono scherzoso e affettuoso: nessuna frase sul fisico o sulla vita privata dei ragazzi (D88). Preparo io una prima versione da correggere.
- **R-GAME-18** In caso di pareggio vince il membro con più risposte "forti" (2 punti); se resta pari, a caso.

### 38.6 Collega la foto concept alla canzone
- **R-GAME-19** Da una parte 4–5 **foto concept**, dall'altra i titoli delle canzoni: si collegano toccando una foto e poi un titolo (sul PC anche trascinando). Più round, punti per le coppie giuste al primo colpo.
- **R-GAME-20** Le foto concept stanno nella Discografia: nuovo campo **"Foto concept"** (una o più foto con testo alternativo) su ogni uscita. Nel gioco entrano solo le uscite che ne hanno almeno una. Le foto concept compaiono anche nella pagina dell'uscita sul sito (D89).
- **R-GAME-21** Per non rendere il gioco troppo facile, la foto concept non è la copertina: se è uguale alla copertina non viene usata.

### 38.7 Pannello
- **R-GAME-22** Nuova voce **Giochi** nel menu del pannello con: Foto del Memory, Domande del quiz, Test "Che membro sei?". Ogni lista ha selezione multipla, modifica in blocco e import da Excel (§37).
- **R-GAME-23** In alto, per ogni gioco, una riga di stato: "Memory: 14 foto ✓", "Collega: 3 uscite con foto concept (ne servono almeno 4)" ecc., così vedi cosa manca perché un gioco compaia.

### 38.8 Decisioni (approvate)
| # | Domanda | Proposta |
|---|---|---|
| D84 | Dove sta "Giochi" nel menu del sito | **In "Altro"**; se diventa molto usato si sposta tra le voci principali |
| D85 | Foto del Memory: lista apposita o le foto principali dei membri | **Lista apposita** (servono almeno 6 foto diverse, quadrate) |
| D86 | Classifica e "sfida del giorno" | **Non ora**: la classifica richiede nickname e moderazione. Solo record personale sul dispositivo |
| D87 | Indovina la canzone: da dove viene il suono | **A, con prototipo**; se il titolo si vede troppo, **B** |
| D88 | Chi scrive il test "Che membro sei?" | **Prima versione scritta da me**, poi la correggi dal pannello |
| D89 | Foto concept visibili anche nella pagina dell'uscita | **Sì**, sotto la copertina |
| D90 | Ordine di realizzazione | **Memory e Quiz**, poi **Collega foto concept** (servono le foto), poi **Che membro sei?**, infine **Indovina la canzone** |

### 38.9 Note di realizzazione
- **Indovina la canzone: tolto** su richiesta (7 dicembre 2026). La prova A (D87) mostrava il titolo del video in grande nel lettore YouTube; dopo la prova si è deciso di non tenere il gioco. Restano 4 giochi; i campi del pannello per questo gioco non ci sono.
- **Pagina**: `/giochi/` e `/en/giochi/`, voce "Giochi" in "Altro" (sul PC accanto a News) e nel footer; interruttore "Giochi" in Impostazioni → Sezioni. Una scheda per gioco con il record personale; ogni gioco si apre con `#memory`, `#quiz`, `#persona`, `#concept`.
- **Record**: in memoria del browser con la chiave `games` (aggiunta all'elenco della pagina Privacy). Memory: meno mosse, poi meno tempo, per livello. Quiz e Collega: percentuale migliore.
- **Memory**: le coppie alternano i membri; un livello si disattiva se non ci sono abbastanza foto diverse (Facile 6, Medio 8, Difficile 12).
- **Quiz**: fino a metà domande tue, il resto automatiche (anno di uscita, titolo thai, chi canta da solista, tipo di uscita, anno di una tappa della timeline, anno di un premio o nomination). Le domande automatiche usano solo titoli che compaiono una volta.
- **Che membro sei?**: le prime 8 domande in ordine. Una risposta con un solo membro vale 2 punti, con più membri 1 punto ciascuno; a pari punti vince chi ha più risposte da 2 punti, poi a caso. Il risultato usa la foto principale della pagina del membro (Biografia) e il nuovo campo **"Che membro sei?: descrizione del risultato"** della pagina; se è vuoto c'è una frase generica. La canzone consigliata è l'ultima uscita solista del membro, altrimenti l'ultima dei LYKN. Prima versione delle domande: `import/che-membro-sei.csv`, da importare in Giochi: Che membro sei? e da correggere.
- **Collega**: 3 round da 4–5 foto (meno se ci sono poche uscite). Punti = coppie giuste al primo tentativo. Sul telefono le foto sono quadrate, 3 per riga.
- **Foto concept nella pagina dell'uscita** (D89): dopo i brani, prima della descrizione (la copertina resta piccola).
- **Pannello**: Contenuti → Giochi: Memory, Giochi: Quiz, Giochi: Che membro sei?, con lo stato dei giochi in alto (R-GAME-23), selezione multipla, modifica in blocco e import da Excel.
- **Regole di Firestore**: le nuove raccolte `memory`, `quiz`, `persona` vanno aggiunte alle regole pubblicate (`npm run rules`, poi incollare `firestore.deploy.rules` in Firebase Console → Firestore → Regole → Pubblica). Finché non sono pubblicate il pannello non può salvarle e il sito mostra solo il Quiz con le domande automatiche.

## 39. [v1.26, approvata e realizzata] Protezione dai bot: limite dei messaggi, niente link, App Check

Richiesta diretta (7 dicembre 2026): "applica punti 1-2-3" dopo l'analisi dei rischi. Problema: la trappola per bot e l'attesa di 30 secondi (R-COM-5) sono controlli della pagina. Uno script che scrive direttamente nel database li salta e può riempire la moderazione o esaurire la quota gratuita di Firebase (circa 20.000 scritture e 50.000 letture al giorno). Se la quota finisce, fino al giorno dopo il sito, il pannello e la pubblicazione non leggono e non scrivono. I giochi non sono a rischio: non scrivono nel database.

### 39.1 Limite dei messaggi nel database (gratuito)
- **R-BOT-1** Ogni messaggio nuovo si salva insieme a un contatore del giorno (`throttle/<giorno>`), nella stessa operazione. Le regole di Firestore accettano un messaggio solo se il contatore viene aggiornato nello stesso istante.
- **R-BOT-2** **Al massimo un messaggio ogni 20 secondi** da tutto il sito e **al massimo 300 messaggi al giorno** (giorno UTC). Così anche un bot non può superare circa 600 scritture al giorno.
- **R-BOT-3** Se il limite blocca un messaggio, il fan vede "Stiamo ricevendo tanti messaggi: riprova tra un minuto (il tuo testo è ancora qui)". Il testo scritto resta nel modulo.
- **R-BOT-4** Il contatore non è leggibile dal pubblico. Lo legge solo l'admin.

### 39.2 Niente link nei messaggi (gratuito)
- **R-BOT-5** Le regole rifiutano nome e testo che contengono `http://`, `https://` o `www.`. Il modulo lo controlla prima dell'invio e dice "I link non sono ammessi nei messaggi".

### 39.3 Firebase App Check con reCAPTCHA v3 (gratuito)
- **R-BOT-6** Nelle pagine che usano il database (messaggi, bacheca, "Ci sarò!", pannello) il sito ottiene un "lasciapassare" da Google reCAPTCHA v3, invisibile per i fan. Con App Check **attivato** in Firebase, il database rifiuta le richieste senza lasciapassare: uno script esterno non può più né scrivere né leggere a raffica.
- **R-BOT-7** La pubblicazione automatica (GitHub Actions) e il controllo orario usano un **token di debug** di App Check salvato nei segreti di GitHub (`APPCHECK_DEBUG_TOKEN`). In locale si mette nello stesso nome in `.env`.
- **R-BOT-8** La chiave del sito reCAPTCHA (pubblica) sta nella variabile `PUBLIC_RECAPTCHA_SITE_KEY`. Finché manca, App Check è spento e tutto funziona come prima.
- **R-BOT-9** Ordine sicuro per accenderlo: (1) chiave reCAPTCHA e registrazione dell'app in App Check; (2) variabile e segreto su GitHub; (3) pubblicazione; (4) dopo qualche giorno, quando in App Check → Metriche le richieste risultano "verificate", si attiva l'applicazione (Enforce) per Firestore.
- **R-BOT-10** La pagina Privacy dice che nelle pagine con i messaggi si usa Google reCAPTCHA contro lo spam, con il link all'informativa di Google.

### 39.4 Note di realizzazione
- Regole provate con l'emulatore di Firestore (12 casi): primo messaggio accettato; secondo entro 20 secondi, messaggio senza contatore, link nel testo (anche su un'altra riga) o nel nome, giorno sbagliato, messaggio n. 301 e contatore manomesso rifiutati; il pubblico non legge il contatore, l'admin sì.
- Il giorno del contatore è quello UTC (in Italia cambia all'1 o alle 2 di notte).
- Le pagine rimaste aperte con la versione precedente del sito non riescono a inviare messaggi dopo la pubblicazione delle nuove regole: basta ricaricare.
- Con App Check spento (manca `PUBLIC_RECAPTCHA_SITE_KEY`) il sito non carica reCAPTCHA e la pagina Privacy non ne parla.

## 40. [realizzata] Note sulla pagina per Claude Code (solo in sviluppo)

Richiesta diretta (23 dicembre 2026): evidenziare una parte del sito nel browser e dire a Claude Code come correggerla.

- **R-NOTE-1** Con `npm run dev` ogni pagina mostra la barra di Agentation in basso a destra. Le note vanno al server locale `http://localhost:4747`, da cui le legge Claude Code.
- **R-NOTE-2** La barra non entra mai nella build: la aggiunge `astro.config.mjs` solo con il comando `dev`, da `src/dev/agentation.js`. `agentation`, `react` e `react-dom` sono dipendenze di sviluppo.
- **R-NOTE-3** `npm run dev` richiede Node 22.23.4 o successivo.

## 41. [approvata e realizzata] Testata senza effetti generici ("unslop all")

Nota lasciata sulla testata della home (23 dicembre 2026): "unslop all". Interpretazione: togliere ciò che la fa sembrare generata in automatico. Oggi si sommano vetro 3D, coriandoli, pioggia, fulmini, luci sfocate, particelle, due scritte a sfumatura e testi maiuscoli molto spaziati: nessun elemento prevale.

- **R-UNS-1** Resta **un solo effetto protagonista: il vetro 3D** che si rompe e si ricompone (D26). I coriandoli compaiono solo nel momento della rottura.
- **R-UNS-2** Via dalla testata pioggia, fulmini con lampo e luci sfocate che fluttuano. Resta il cielo stellato.
- **R-UNS-3** Il nome LYKN resta cromato, perché richiama il poster. Il motto passa a un colore pieno, senza sfumatura animata.
- **R-UNS-4** "Fan site italiano" e motto in minuscolo normale, senza spaziatura larga tra le lettere.
- **R-UNS-5** Il prossimo evento non sta più in una pillola: data e città in evidenza, conto alla rovescia accanto, link all'evento.
- **R-UNS-6** Il suggerimento "Tocca per ricomporre" diventa testo semplice con lo stesso comportamento.

| N. | Decisione | Esito |
|---|---|---|
| D91 | Solo la testata o tutto il sito? | **Decisa**: prima la testata, poi le altre pagine con lo stesso criterio (23 dicembre 2026) |

Note di realizzazione:
- Sostituisce, per la testata, pioggia, fulmini, luci sfocate, lampo e conto alla rovescia in pillola descritti nel §14.4 e nel §17.
- Le particelle luminose del sito compaiono solo sotto la testata. A vetro intero le luci 3D sono spente, perché si riflettevano come macchie quadrate.
- Corretto un errore precedente: con "riduci animazioni" la schermata di caricamento della home restava fino a 8 secondi.
- Il footer usa pillole social più piccole (nota "smaller").

## 42. [approvata e realizzata] Nuovo sito: "Il diario"

Richiesta diretta (23 dicembre 2026): rifare completamente il sito, carino da vedere, chiaro, che faccia venire voglia di tornare spesso a guardare gli eventi, con un logo nuovo. Tutte le 8 proposte dell'intervista sono state accettate.
Bozze: [design/v3/home.html](design/v3/home.html) (home), [design/v3/loghi.html](design/v3/loghi.html) (loghi). Sostituisce la grafica dei §14, §17, §26, §33, §34 e §41.

### 42.1 Cosa resta
- **R-DIA-1** Indirizzi, contenuti, database, regole, italiano/inglese, sezioni accese e spente, disclaimer da fan site e SEO non cambiano. Il pannello admin cambia solo logo e colori.
- **R-DIA-2** I pulsanti non si spostano mai. Nessuna newsletter. Si dice "fanpage".

### 42.2 Aspetto
- **R-DIA-3** Colori dagli occhi della mascotte: fondo cielo `#D3EDFF`, schede bianche, giallo sole `#FFCE2E` per ciò che conta, blu `#17305C` solo per testi e contorni. Concerto rosa `#FFD5D8`, evento ufficiale azzurro `#D9EBFF`, evento della fanpage verde `#CDF1DD`. Contrasto AA.
- **R-DIA-4** Caratteri: **Mali** per i titoli e **Mitr** per i testi, entrambi thai e latini, con licenza aperta e ospitati dal sito.
- **R-DIA-5** Niente vetro, sfumature, neon, particelle o testi maiuscoli spaziati. Three.js esce dal sito.
- **R-DIA-6** Solo tema chiaro. Va verificato su Samsung Internet con la modalità scura attiva (§35).

### 42.3 Home
- **R-DIA-7** Un grande **biglietto** mostra l'evento di oggi, o il prossimo, e nel talloncino quello successivo.
- **R-DIA-8** La mascotte si affaccia dal biglietto e cambia ogni giorno: sveglia con un evento, bocca aperta per un concerto, addormentata se non c'è nulla.
- **R-DIA-9** Poi, in ordine: i prossimi 7 giorni, il calendario del mese con i pallini dei membri, "Segui il calendario", le photocard con la prossima data di ogni membro, l'invito a LYKYOU.

### 42.4 Motivi per tornare
- **R-DIA-10** "Novità dall'ultima visita": una stella sugli eventi aggiunti dopo l'ultima visita. La data resta solo nel browser e va citata nella pagina Privacy.
- **R-DIA-11** "Segui il calendario": un file `.ics` rigenerato a ogni pubblicazione, a cui ci si abbona da iPhone, Mac e Google Calendar. Google può impiegare diverse ore a mostrare le novità.

### 42.5 Animazioni
- **R-DIA-12** Solo dove hanno un significato: il talloncino si strappa quando salvi un evento, la mascotte sbatte gli occhi e segue il puntatore, gli eventi si "attaccano" al calendario. Con "riduci animazioni" tutto è fermo.
- **R-DIA-13** transitions.dev per testi e pannelli; LYKYOU disegnato per la 404 (§45) e per le pagine vuote (§47), al posto di Hairline; da beUI e Bencho solo le idee. Nessun React nel sito pubblicato.

### 42.6 Altre pagine
- **R-DIA-14** Stesso stile: Eventi come biglietti, membri come photocard, LYKYOU come foglietti del diario, Musica, Giochi, News, Fanpage, Privacy e 404 con schede bianche sul cielo. Mappa dei fan ricolorata in chiaro.

### 42.7 Realizzazione (23 dicembre 2026)
- Home: `src/lib/home.js` prepara biglietto, settimana e prossime date sia nella build sia nel browser, perché "oggi" lo decide l'orologio di chi guarda. Un evento con orario resta "di oggi" fino a 3 ore dopo l'inizio.
- "Novità": `src/scripts/visita.js`. La data di inserimento dell'evento è quella registrata da Firestore. Alla prima visita non c'è nessuna stella.
- Calendario da seguire: `/calendario.ics` e `/en/calendario.ics`, con gli eventi degli ultimi 60 giorni e tutti i futuri.
- Con la sezione LYKN spenta le photocard in home restano, con la sagoma della mascotte, e portano agli eventi del membro.
- Pagina 404: vale anche in sviluppo per la radice e per gli indirizzi senza "/" finale (`astro.config.mjs`).

| N. | Decisione | Esito |
|---|---|---|
| D92 | Quale logo? | **Decisa**: C, Stella e cuore, poi ricolorato in verde, bianco e rosso su richiesta |
| D93 | La bozza della home va bene? | **Decisa**: sì |
| D94 | Pubblicazione | **Decisa**: tutto insieme alla fine, dopo il controllo in locale |

---

## 43. [approvata il 24 dicembre 2026 · realizzata] Import eventi che aggiorna quelli già presenti, e visite con GoatCounter

Richiesta diretta (24 dicembre 2026): se l'import trova un evento nello stesso giorno, con le stesse persone e un titolo simile (o ancora "da annunciare"), chiede se sovrascrivere le informazioni. In più, attivare GoatCounter. Sostituisce D42 e R-IMP-8 per gli eventi.

### 43.1 Quando l'import riconosce un evento
- **R-AGG-1** Una riga del file corrisponde a un evento del pannello se **giorno** e **persone** sono uguali e in più vale una di queste:
  - il titolo è **uguale o simile**: non contano maiuscole, accenti, punteggiatura e ordine delle parole (es. "Seoul Society Clinic" e "Seoul Society Clinic – Grand Opening");
  - il vecchio titolo è un **segnaposto**: contiene "da annunciare", "da definire", "TBA", "TBD" o "to be announced" (es. "Evento da annunciare – Lego e Tui").
- **R-AGG-2** Il giorno è quello nel fuso dell'evento. "LYKN" e i cinque membri elencati uno per uno sono la stessa cosa. Se il vecchio evento non ha persone indicate, bastano giorno e titolo.
- **R-AGG-3** Con lo stesso titolo nello stesso giorno (oggi saltato): se il file non porta niente di nuovo la riga resta "Già presente", altrimenti si propone l'aggiornamento anche se le persone sono cambiate.
- **R-AGG-4** Un titolo vero non viene mai sostituito da un segnaposto: la riga è segnalata e di partenza saltata.

### 43.2 La domanda
- **R-AGG-5** Nella tabella di controllo la riga ha l'esito **"Da confermare"** e mostra il confronto, solo per i campi che cambiano: valore di adesso → valore del file.
- **R-AGG-6** Per ogni riga si sceglie: **Sovrascrivi**, **Aggiungi come nuovo** o **Salta**. Sopra la tabella, "Sovrascrivi tutti" e "Salta tutti". Se gli eventi possibili sono più di uno, si sceglie quale. Un evento può essere sovrascritto da una riga sola.
- **R-AGG-7** "Importa" resta spento finché c'è una riga senza scelta. Prima di salvare, il pannello riassume: "3 nuovi, 2 sovrascritti, 1 saltato".

### 43.3 Cosa succede sovrascrivendo
- **R-AGG-8** Le celle **vuote** del file non cancellano niente: restano le informazioni di prima. Lo stesso vale per l'orario: se il file non lo ha, resta quello già scritto. Anche lo stato, se la cella è vuota, non cambia.
- **R-AGG-9** L'evento resta lo stesso: commenti, indirizzo della pagina e posto nel calendario di chi lo segue non si perdono. L'indirizzo può quindi contenere ancora il vecchio nome.
- **R-AGG-10** Quando un segnaposto diventa un evento vero, dall'import o modificandolo a mano, chi torna sul sito lo vede con la **stella delle novità** (§42 R-DIA-10).

### 43.4 GoatCounter [realizzata]
- **R-GOAT-1** Con il codice del sito creato dalla fanpage si attiva il conteggio in `site.config.mjs`. Il codice è pubblico, non è una password. Nessun cookie; le visite dal computer locale e al pannello non si contano.
- **R-GOAT-2** La card "Visite al sito" della dashboard mostra i numeri. Se manca l'opzione pubblica in GoatCounter spiega come attivarla.
- **R-GOAT-3** La pagina Privacy, in italiano e inglese, nomina GoatCounter.

### 43.5 Controlli
- **R-AGG-11** Le prove si fanno solo con dati di esempio, mai sul database vero: titolo simile, segnaposto, persone diverse, celle vuote, due eventi possibili, file con righe doppie.

| N. | Decisione | Scelta approvata |
|---|---|---|
| D95 | Celle vuote nel file: tengono o cancellano le informazioni di prima? | **Tengono** |
| D96 | L'indirizzo della pagina cambia con il nuovo titolo? | **No**, così link e commenti restano validi |
| D97 | Stella delle novità quando un "da annunciare" diventa un evento vero? | **Sì** |
| D98 | Vale solo per gli Eventi o anche per le altre liste importate? | **Solo Eventi** |
| D99 | Codice del sito su GoatCounter | **Decisa**: `lyknitalia`, creato dalla fanpage il 24 dicembre 2026 |

---

## 44. [approvata il 24 dicembre 2026 · realizzata] Tabelle del pannello con intestazioni, ordinamento e filtri

Richiesta diretta (nota del 24 dicembre 2026): "Mi serve che le tabelle siano strutturate, con header e sort. Negli header, abilita anche i filtri. Gli header sono fissi quando scrollo". Le liste del pannello sono tabelle e la barra dei filtri di R-ADM-4 sta nelle intestazioni.

### 44.1 Dove
- **R-TAB-1** Diventano tabelle tutte le liste a righe: Eventi (vista Lista), Discografia, News, Biografia, Timeline, Premi, Cinema, Photocard e i tre Giochi. **Video** e **Messaggi** restano a card, con la barra dei filtri di oggi.
- **R-TAB-2** Le colonne. La prima è sempre la casella di selezione, con "Seleziona tutti" nell'intestazione; l'ultima ha i pulsanti della riga.

| Sezione | Colonne |
|---|---|
| Eventi | Data e ora · Titolo · Persone · Luogo · Tipologia · Stato · Inglese |
| Discografia | Uscita · Titolo · Artista · Tipologia · Link mancanti · Inglese |
| News | Data · Titolo · Inglese |
| Biografia | Ordine · Nome · Tipo |
| Timeline | Data · Titolo · Persone |
| Premi | Anno · Premio · Categoria · Esito · Persone |
| Cinema | Uscita · Titolo · Tipo · Membri · Inglese |
| Photocard | Anno · Titolo · Luogo · Tipo |
| Memory | Foto · Membro |
| Quiz e Che membro sei? | Domanda · Risposte · Inglese |

### 44.2 Ordinamento
- **R-TAB-3** Un clic sul nome della colonna ordina dalla A alla Z o dal più vecchio, un altro clic inverte. Una freccia mostra colonna e verso. All'apertura l'ordine è quello di oggi.
- **R-TAB-4** Il pannello ricorda l'ordine scelto in ogni sezione. Le righe senza valore vanno sempre in fondo. L'ordine riguarda solo il pannello, non il sito.

### 44.3 Filtri nelle intestazioni
- **R-TAB-5** Accanto al nome della colonna c'è l'icona del filtro. Apre un piccolo riquadro con il campo adatto: ricerca per i testi, scelta multipla per persone, tipologia e stato, intervallo **dal / al** per le date, "Manca / C'è" per l'inglese e per i link.
- **R-TAB-6** I risultati cambiano subito. L'icona di un filtro attivo è gialla, e sopra la tabella restano il conteggio ("12 di 41"), un'etichetta per ogni filtro attivo con la × per toglierlo e "Azzera filtri".
- **R-TAB-7** Su computer la barra dei filtri di oggi sparisce da queste sezioni. I filtri di prima ci sono tutti. Nella vista Calendario degli Eventi, che non ha intestazioni, i filtri si aprono dal pulsante "Filtri".

### 44.4 Intestazioni fisse
- **R-TAB-8** Scorrendo la pagina la riga delle intestazioni resta visibile subito sotto il menu del pannello. Mentre un filtro è aperto la barra "Pubblicazione" si nasconde, così non copre i suoi pulsanti.
- **R-TAB-9** Su computer la tabella può usare tutta la larghezza del menu (1160 px invece di 1000), senza scorrimento laterale. I testi lunghi vanno a capo.

### 44.5 iPad e telefono
- **R-TAB-10** Su iPad (sotto i 1180 px) restano le colonne principali; le altre informazioni vanno in piccolo sotto il titolo. Il pulsante "Filtri" apre ordine e filtri di tutte le colonne, comprese quelle nascoste.
- **R-TAB-11** Su telefono una tabella non è leggibile: ogni riga diventa una scheda compatta. Al posto delle intestazioni resta fissa una barra con "Seleziona tutti", **Ordina** e **Filtri**, che apre gli stessi filtri a tutto schermo.

### 44.6 Accessibilità e controlli
- **R-TAB-12** È una vera tabella, con ordinamento e filtri annunciati dagli screen reader e usabili da tastiera (Esc chiude il riquadro e torna sull'icona).
- **R-TAB-13** Selezione, modifica in blocco, eliminazione, import e scorciatoie della dashboard ("solo senza inglese") continuano a funzionare. Le prove si fanno con i dati di esempio, a 375, 768, 1024 e 1440 px.

| N. | Decisione | Scelta approvata |
|---|---|---|
| D100 | Video e Messaggi restano a card? | **Sì**: lì servono anteprima e testo intero |
| D101 | Su telefono schede compatte o tabella che scorre di lato? | **Schede**, con Ordina e Filtri fissi in alto |
| D102 | Il pannello ricorda anche i filtri dopo la chiusura? | **No**, solo l'ordine: un filtro dimenticato farebbe sembrare spariti degli eventi |
| D103 | Gli eventi passati nella lista | **Restano**, si tolgono con il filtro della data |

## 45. [approvata il 24 dicembre 2026 · realizzata] LYKYOU cancellato a metà nella pagina 404

Prende il posto della figura con la lente (aggiorna R-DIA-13: Hairline restava solo per le pagine vuote; con §47 non si usa più).

- **R-MAS-1** La pagina 404 mostra un foglio da disegno attaccato con il nastro giallo. LYKYOU ha la testa ad acquerello e il resto solo a matita; una gamba è già quasi cancellata, con la gomma di William (la "W" sulla fascetta) e i trucioli accanto.
- **R-MAS-2** I tratti di LYKYOU restano quelli della mascotte: occhio giallo con la stella, occhio azzurro con il cuore, bocca metà sorriso e metà zigzag, collare a punte, scritta LYKN.
- **R-MAS-3** L'immagine è ferma e ha lo sfondo trasparente. È larga 320 px su computer e iPad, 270 px su telefono. Testi, pulsanti e card non cambiano.
- **R-MAS-4** È un solo file WebP di circa 60 KB, con lo spazio già riservato: niente si sposta mentre carica. La pagina 404 non carica più lo script delle figure.
- **R-MAS-5** È decorativa e gli screen reader la saltano, perché la frase dice già tutto.
- **R-MAS-6** Il codice che la disegna si conserva in `design/404/`, così si può rifare o cambiare.

| N. | Decisione | Scelta approvata |
|---|---|---|
| D104 | Scena | **Cancellato a metà** (scelta il 24 dicembre 2026) |
| D105 | Ferma o animata? | **Ferma** |
| D106 | Il foglio con il nastro dietro a LYKYOU | **Sì**: la matita si legge meglio che direttamente sul cielo |

## 46. [approvata il 24 dicembre 2026 · realizzata] LYKYOU come logo

Richiesta diretta (24 dicembre 2026): la mascotte LYKYOU per il logo della piattaforma, più quella con la bandiera italiana nell'header. Sostituisce il logo C (D92) e aggiorna R-LOGO-1, 3, 4, 5, 6 e 8. Stessa mano della pagina 404 (§45).

- **R-LYK-1** **Logo della piattaforma**: la testa di LYKYOU in verde, bianco e rosso, a matita e acquerello, con collare e contorno blu e un bordo bianco da adesivo. Gli occhi restano giallo con la stella e azzurro con il cuore. Si usa ovunque: header del sito e del pannello, icona della scheda, icona sul telefono, schermata di caricamento, immagine per i social e dati per Google.
- **R-LYK-2** **Versione naturale**: la stessa testa con i colori della mascotte. Sul sito non si usa; resta pronta in `design/logo-lykyou/`.
- **R-LYK-3** Ci sono due tagli: uno dettagliato per le misure grandi e uno con linee più spesse per quelle piccole (header, scheda, telefono).
- **R-LYK-4** Misure e posizione nell'header non cambiano: 50 px su computer e iPad, 44 px su telefono. Il testo alternativo resta vuoto (R-LOGO-7).
- **R-LYK-5** File in `public/`: `logo-italia.webp` (circa 10 KB), `logo.webp` (circa 18 KB), `favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`, `logo-512.png`, `og-default.png`. `logo.svg` si toglie, perché il disegno a mano non è un vettoriale; il vecchio logo resta in `design/logo-c.svg`.
- **R-LYK-6** Il codice dei disegni si conserva in `design/logo-lykyou/`.

| N. | Decisione | Scelta approvata |
|---|---|---|
| D107 | Dove va la versione con la bandiera? | **Ovunque** (richiesta diretta del 24 dicembre 2026: "voglio quella italiana anche nel logo") |
| D108 | Il lupo bianco della home cambia stile? | **Non ora**: ha le sue pose, si può rifare a parte. Rifatto con §47 |

## 47. [approvata e realizzata il 24 dicembre 2026] Stile doodle su tutto il sito

Richiesta diretta (24 dicembre 2026): "mi piace questo nuovo stile doodle, applicalo a tutto il sito". È la mano della 404 (§45) e del logo (§46): matita e acquerello. Sorgenti in `design/doodle/`.

### 47.1 Cosa resta
- **R-DOO-1** Restano colori, caratteri (Mali e Mitr), testi, struttura delle pagine, posizione dei pulsanti e comportamenti. Cambiano disegni, contorni e campiture.
- **R-DOO-2** Lo sfondo resta il cielo in tinta unita, senza trama: con la trama i testi si leggono peggio.

### 47.2 Contorni e colore
- **R-DOO-3** Contorni a matita al posto delle linee perfette: blu e decisi per biglietti, pulsanti e campi; più chiari e sottili per le schede bianche. Il segno del focus da tastiera resta ben visibile.
- **R-DOO-4** Leggera grana di acquerello solo sulle superfici colorate: biglietto, "Segui il calendario", eventi e date. I testi mantengono il contrasto AA.
- **R-DOO-5** Le linee di strappo dei biglietti diventano tratteggiate.

### 47.3 Disegni
- **R-DOO-6** **Home**: LYKYOU si affaccia dal biglietto nelle tre pose di oggi (sveglio, canta, dorme). Batte ancora le ciglia, segue il puntatore e muove le orecchie al clic; con "riduci animazioni" è fermo.
- **R-DOO-7** **Membri senza foto**: LYKYOU nel colore di ognuno, su una macchia di acquerello. Se c'è una foto, si vede la foto.
- **R-DOO-8** Un disegno dove aiuta a capire: calendario per "Segui il calendario", busta per "Scrivi ai LYKN", una figura per ogni gioco, LYKYOU a matita per le pagine vuote. Quest'ultimo sostituisce la figura Hairline, che nella pagina Eventi non è mai stata collegata.
- **R-DOO-9** Icone del menu e dei pulsanti, stelle e retro delle carte del Memory ridisegnati a mano, con la stessa misura e lo stesso posto.

### 47.4 Dove
- **R-DOO-10** Tutte le pagine pubbliche, in italiano e in inglese, comprese quelle delle sezioni spente. Dal 24 dicembre 2026 anche il pannello (R-DOO-16).

### 47.5 Tecnica e controlli
- **R-DOO-11** Le cornici sono piccole immagini che si adattano a ogni misura; se non si caricano, la pagina resta leggibile. I disegni in fondo alla pagina si caricano solo quando servono. Obiettivo: circa 150 KB in più alla prima apertura della home.
- **R-DOO-12** Prove a 320, 375, 768, 1024 e 1440 px, con tastiera, "riduci animazioni" e controllo del contrasto.

| N. | Decisione | Proposta |
|---|---|---|
| D109 | LYKYOU della home | **Con i suoi colori**; la bandiera resta nel logo |
| D110 | Pannello admin | Prima "non cambia"; poi, su richiesta, **doodle anche lì** (R-DOO-16) |
| D111 | Lupetti colorati per i membri senza foto | **Sì** |
| D112 | Pubblicazione | **Tutto insieme**, dopo il controllo in locale |

Realizzazione: `src/styles/doodle.css` è caricato dalle pagine pubbliche e dal pannello. In home i disegni e le cornici pesano circa 156 KB su computer, compresi i cinque lupetti più in basso.

Note da Agentation (24 dicembre 2026):
- **R-DOO-13** Colori dei membri: Nut rosso, Hong verde, Tui giallo, William blu, Lego rosa. Valgono per lupetti, pallini del calendario e foglietti della bacheca. Un colore scelto nel pannello ha la precedenza; "Oro" nel pannello ora si chiama "Giallo" e c'è anche "Rosa".
- **R-DOO-14** Al clic su LYKYOU si muovono solo le orecchie, la testa resta ferma.
- **R-DOO-15** La grana schiarisce soltanto: le ombre sembravano macchie nere.
- **R-DOO-16** Pannello: contorni e icone a matita su pulsanti, campi, schede, tabelle, finestre e barre. Righe delle tabelle e testi restano su fondo pulito, senza grana. Posizioni e comandi non cambiano.
- **R-DOO-17** Scelta della lingua: un pulsante con la bandierina disegnata a mano e la sigla apre un menu con Italiano ed English.
- **R-DOO-18** Nella pagina di un evento "Altre date" diventa "Prossime date" (in inglese "Upcoming dates").
- **R-DOO-19** Sui singoli eventi non si possono più scrivere né leggere commenti (sostituisce la parte sugli eventi di R-LY-16, R-SEZ-8 e S3). Il pulsante "Dettagli e commenti" diventa "Dettagli". Bacheca e news restano come sono; i commenti già scritti restano nel pannello. Anche le regole del database li rifiutano, dopo averle ripubblicate in Firebase.
- **R-DOO-20** Tabelle: a matita anche le righe interne, le colonne e l'intestazione, nel pannello, nell'import e in Photocard. Su telefono restano le schede con il contorno a matita. Corretto anche un difetto del telefono: toccando una scheda ricomparivano le colonne nascoste e i pulsanti si spostavano sotto il dito.
- **R-DOO-21** Le orecchie di LYKYOU si piegano invece di ruotare: la loro base resta ferma, quindi non si muove nessun pezzo di testa.
- **R-DOO-22** Nel pannello la scelta Lista/Calendario ha solo le icone, con il nome al passaggio del mouse e per gli screen reader.
- **R-DOO-23** Il biglietto della home è fatto di due pezzi ritagliati: quando si strappa, ognuno porta con sé i suoi quarti di cerchio e il bordo perforato; nessuna cornice compare o resta sospesa. Se LYKYOU è appoggiato sul talloncino (iPad), si muove insieme a lui.

---

## 48. [approvata il 24 dicembre 2026 · realizzata] Modificare direttamente nelle celle

Richiesta diretta: "tabelle > devo poter fare edit inline".

### 48.1 Come funziona
- **R-INL-1** Nelle tabelle del pannello (§44) un clic su una cella la rende modificabile lì, senza aprire la finestra. Passandoci sopra, la cella si colora e compare una piccola matita. Con la tastiera: Tab per raggiungerla, Invio per aprirla.
- **R-INL-2** Il campo si apre in un riquadro appoggiato sulla cella, come quello dei filtri: righe e pulsanti non si spostano. Contiene il campo giusto (testo, elenco, caselle delle persone, data con ora e fuso) e i pulsanti **Salva** e **Annulla**.
- **R-INL-3** Invio salva, Esc annulla. Se si clicca fuori senza aver cambiato niente il riquadro si chiude; se c'è una modifica resta aperto, così non si perde e non si salva per sbaglio.
- **R-INL-4** Si modifica una cella alla volta. La matita in fondo alla riga apre sempre la finestra con tutti i campi.

### 48.2 Che cosa si modifica

| Sezione | Celle modificabili |
|---|---|
| Eventi | Data, ora e fuso · Titolo · Persone · Luogo (locale e città) · Tipologia · Stato · Inglese (titolo) |
| Discografia | Uscita · Titolo (anche thai) · Artista · Tipologia · Link (Spotify, YouTube, altro) |
| News | Data · Titolo · Inglese (titolo) |
| Biografia | Ordine · Nome e ruolo · Tipo |
| Timeline | Data e precisione · Titolo · Persone |
| Premi | Anno · Premio · Categoria · Esito · Persone |
| Cinema | Uscita · Titolo · Tipo · Inglese (titolo) |
| Photocard | Anno · Titolo · Luogo (città e paese) · Tipo |
| Memory | Descrizione della foto · Membro |
| Quiz e Che membro sei? | Domanda · Inglese (domanda) |

- **R-INL-5** Restano nella finestra i campi con più parti: membri del cast con personaggio ed episodi, risposte dei giochi, foto, testi lunghi, SEO, e l'inglese della Discografia, che è una descrizione.

### 48.3 Salvataggio
- **R-INL-6** Salva scrive solo i campi di quella cella, con gli stessi controlli della finestra (obbligatori, indirizzi, anno). Un errore compare nel riquadro e il testo scritto non si perde.
- **R-INL-7** Dopo il salvataggio compare "Salvato: Stato di "Fan meeting"" con **Annulla modifica**, che rimette il valore di prima. Resta fino alla modifica successiva o al cambio di sezione.
- **R-INL-8** L'indirizzo della pagina non cambia con il titolo (D96). Un "da annunciare" che diventa un evento vero torna tra le novità, come dalla finestra (R-AGG-10). Le modifiche vanno online con la pubblicazione.
- **R-INL-9** Se con il nuovo valore la riga non rientra più nei filtri o cambia posto, la tabella si aggiorna e il messaggio lo dice, così non sembra sparita.

### 48.4 iPad e telefono
- **R-INL-10** Su iPad si tocca la cella; le informazioni in piccolo sotto il titolo si modificano dalla finestra. Su telefono restano le schede e la matita: toccarle per scorrere aprirebbe modifiche per sbaglio.

### 48.5 Controlli
- **R-INL-11** Prove con i dati di esempio in ogni sezione, a 768, 1024 e 1440 px, con mouse e tastiera, compresi errore di salvataggio, annullamento e fusi orari. A 375 px si controlla che le schede non cambino.

| N. | Decisione | Scelta approvata |
|---|---|---|
| D113 | Un clic o doppio clic per aprire la cella? | **Un clic**: funziona anche su iPad |
| D114 | Chiedere conferma dopo Salva, come nella finestra? | **No**: Salva è già la conferma, e c'è "Annulla modifica" |
| D115 | Modifica nelle celle anche su telefono? | **No**, lì resta la matita |
| D116 | Cambiare font per lo stile doodle? | **No**: restano Mali per i titoli e Mitr per i testi (confrontati con Playpen Sans, Shantell Sans, Itim e Patrick Hand) |

---

## 49. Il ticket ricordo di ogni evento (dicembre 2026) – APPROVATO E REALIZZATO

Ogni fan può creare e scaricare il proprio ticket di un evento, con il suo nome. Anteprima: `design/ticket/anteprima-ticket.png`.

### 49.1 Dove
- **R-TCK-1** Nella pagina di ogni evento, anche passato, c'è il pulsante "Crea il tuo ticket". Non c'è per gli eventi annullati. C'è anche nel biglietto della home, per l'evento mostrato in quel momento.
- **R-TCK-2** Il pulsante apre una finestra con l'anteprima del ticket, che cambia mentre si sceglie.

### 49.2 Cosa si sceglie
- **R-TCK-3** Nome o nickname: obbligatorio, massimo 24 caratteri. Se è lungo si rimpicciolisce; solo una parola lunghissima va su due righe, per restare leggibile.
- **R-TCK-4** Colore del ticket: giallo (già scelto), azzurro, rosso, verde, rosa, viola. Ogni colore ha il nome, anche per gli screen reader.
- **R-TCK-5** LYKYOU sopra il ticket, a destra sopra il talloncino: No, Dorme (già scelto), Sorriso chiuso (sveglio, bocca chiusa), Sorriso aperto (sveglio, bocca aperta).

### 49.3 Cosa c'è sul ticket
- **R-TCK-6** Tipo di evento, nome, data, orario, luogo e città, membri presenti, nome della persona, logo LYKN Italia. I dati mancanti non lasciano spazi vuoti.
- **R-TCK-7** Data e orario sono sempre quelli thailandesi, con scritto "ora thailandese", qualunque fuso sia scelto nel sito. Senza orario: "orario da definire".
- **R-TCK-8** La dicitura "Non vale come biglietto d'ingresso per l'evento" sta dentro il ticket, in basso a sinistra, e anche sotto, a destra. Sotto a sinistra ci sono i credits: "Creato da fan per fan su samote-lykn.github.io/lykn-italia".
- **R-TCK-13** I semicerchi sono ritagli veri: il bordo del ticket si interrompe e segue la curva.
- **R-TCK-14** La posa di LYKYOU si sceglie da quattro disegnini (nessuno, dorme, sorriso chiuso, sorriso aperto), ognuno sopra un pezzetto di ticket del colore scelto, con il nome sotto. Non sono pulsanti, così si distinguono da "Scarica PNG" e "Scarica PDF".
- **R-TCK-9** Il ticket è in italiano o in inglese, secondo la lingua della pagina: testi, data, orario e dicitura. Nomi in thailandese leggibili.

### 49.4 Download
- **R-TCK-10** Due pulsanti: "Scarica PNG" (alta qualità, larghezza 2400 px) e "Scarica PDF" (una pagina grande come il ticket).
- **R-TCK-11** Il ticket nasce nel browser: il nome non viene inviato né salvato da nessuna parte. Nessun servizio esterno, costo zero.
- **R-TCK-12** Funziona su telefono, iPad e computer, anche da tastiera. Se la creazione non riesce, un messaggio lo dice e si può riprovare.

### 49.5 Decisioni

| N. | Domanda | Proposta |
|---|---|---|
| D117 | Dove mettere il pulsante? | Pagina dell'evento e **biglietto della home** (richiesta dell'utente). Non nelle schede dell'elenco, che hanno già tre pulsanti |
| D118 | Ticket anche per gli eventi passati? | **Sì**, come ricordo |
| D119 | Scritta "Non vale come biglietto d'ingresso per l'evento"? | **Sì**, dentro il ticket e sotto (richiesta dell'utente) |
| D120 | Ricordare il nome per il ticket successivo? | **No**, non si salva niente |

Codice: `src/components/TicketMaker.astro` (finestra), `src/lib/ticket.js` (testi, uguali per home e pagina evento), `src/scripts/ticket.js` (scelte e download), `src/scripts/ticket-draw.js` (disegno), `src/lib/pdf.js` (PDF senza librerie).

---

## 50. LYKYOU in 3D nella home – APPROVATO E REALIZZATO il 24 dicembre 2026

Richiesta diretta (24 dicembre 2026): mettere nel sito la mascotte in 3D, da toccare e far muovere. Modello e movimenti sono già stati visti nella pagina di prova (`lykyou-3d/prova-sito/lykyou-interattivo.html`, fuori dal progetto del sito).

### 50.1 Dove
- **R-3D-1** Solo nella home, italiana e inglese, in un blocco tutto suo subito dopo "I prossimi 7 giorni" e prima del mese. Biglietto e prossimi 7 giorni restano in cima.
- **R-3D-2** Il LYKYOU disegnato che si affaccia dal biglietto resta com'è.
- **R-3D-3** Il blocco ha il titolo "Gioca con LYKYOU" ("Play with LYKYOU"), LYKYOU con la sua ombra direttamente sul cielo, senza riquadro, una riga di istruzioni e cinque pulsanti: Saluta, Salta, Gratta, Gira, Balla (Wave, Jump, Scratch, Spin, Dance).
- **R-3D-4** Nel pannello, in Impostazioni → Sezioni, un interruttore "LYKYOU in 3D". Spento, il blocco sparisce dopo la pubblicazione e il modello non si scarica.

### 50.2 Cosa fa

| Gesto | Risposta |
|---|---|
| Muovere il mouse, o toccare lo schermo su LYKYOU | Lo segue con occhi e testa |
| Grattare la testa | Chiude gli occhi, arrossisce; ogni tanto esce un cuore, a caso. Un tocco solo non ne fa uscire |
| Prendere la coda | Si muove tutta in blocco; lasciata, torna oscillando. Da sola scodinzola |
| Toccare la pancia | Salta |
| Toccare una zampa | Saluta |
| Toccare il naso | Gli prude il naso: fa due smorfie con tutta la bocca, da una parte e dall'altra, poi inspira e starnutisce ("Etciù!", "Achoo!" in inglese) con un leggero salto all'indietro. Scuote la testa e torna avanti camminando |
| Trascinare lo sfondo accanto a lui | Gira su se stesso |
| Premere Gira | Gira su se stesso sempre più veloce, finché gli viene il capogiro |
| Premere Balla | Un balletto di circa 7 secondi: passi di lato, zampe in alto, una giravolta e la posa finale, con le note intorno. Toccarlo lo interrompe |
| Lasciarlo girato, anche solo un po' di spalle, senza toccarlo per 3 secondi | Se ne accorge: saltello, zampe in alto e "!". Poi torna camminando verso chi guarda e saluta |
| Farlo saltare più di 4 volte (con meno di 12 secondi tra un salto e l'altro) | Sbuffa ("Uff…", "Phew…"), si siede e per 20 secondi rifiuta tocchi e pulsanti scuotendo la testa. Poi si rialza e tutto torna come prima |
| Farlo girare troppo e in fretta | Barcolla, cade con un tonfo, resta stordito con stelline e occhi a spirale, poi si rialza da solo |

- **R-3D-5** Nessun suono. Sui telefoni che lo permettono, una vibrazione breve quando cade.
- **R-3D-6** Non si salva e non si invia niente: nessun punteggio, nessun conteggio dei tocchi.

### 50.3 Telefono, tastiera, accessibilità
- **R-3D-7** Col dito, accanto a LYKYOU: su e giù scorre la pagina, di lato lo fa girare. La pagina resta ferma solo se si parte da LYKYOU. Ai lati resta sempre spazio libero, così non si rimane bloccati.
- **R-3D-8** I cinque pulsanti funzionano anche da tastiera e non si spostano mai, neanche mentre LYKYOU si carica, salta o cade. Con le frecce sinistra e destra lo si fa girare.
- **R-3D-9** Gli screen reader leggono una descrizione breve di LYKYOU e i nomi dei pulsanti; cuori, stelle e nuvolette non vengono letti.
- **R-3D-10** Con "riduci animazioni" si vede l'immagine ferma e il pulsante "Fallo muovere". Chi lo preme ha movimenti ridotti: niente caduta né scossa dell'inquadratura, solo le stelline, anche con Gira. Balla diventa un dondolio e, se è di spalle, si rigira piano senza camminare. Lo starnuto resta sul posto, senza salto.

### 50.4 Peso e velocità
- **R-3D-11** All'apertura della home si carica solo un'immagine ferma di LYKYOU (obiettivo: sotto 40 KB). Il 3D pesa circa 1 MB (850 KB il modello, 156 KB il codice) e si scarica solo quando il blocco sta per entrare nello schermo. Quando è pronto prende il posto dell'immagine nella stessa posa, senza salti.
- **R-3D-12** Con il risparmio dati attivo o una rete molto lenta non si scarica da solo: resta l'immagine con il pulsante "Fallo muovere".
- **R-3D-13** Se il dispositivo non regge il 3D o il download non riesce, resta l'immagine ferma, senza messaggi d'errore. In quel caso i cinque pulsanti e le istruzioni non ci sono, ma il loro spazio resta.
- **R-3D-14** Si ferma quando esce dallo schermo o si cambia scheda, per non consumare batteria. Se il dispositivo fatica, si abbassa da sola la definizione.
- **R-3D-15** Tutto sta nel sito: nessun servizio esterno, costo zero. Il modello viene pubblicato già compresso, perché non è detto che GitHub Pages comprima quel tipo di file.

### 50.5 Controlli prima della pubblicazione
- **R-3D-16** Prove a 320, 375, 768, 1024 e 1440 px, con mouse, tocco e tastiera, in italiano e in inglese, con "riduci animazioni", senza 3D e con rete lenta. Obiettivo: movimento fluido, almeno 30 immagini al secondo su un telefono medio.
- **R-3D-17** Prima della pubblicazione, prova su un telefono Samsung vero: fluidità, scorrimento, vibrazione.

### 50.6 Fuori da questa versione
- Altre pagine, vestiti o accessori, suoni, LYKYOU che cambia umore con gli eventi del giorno.

### 50.7 Decisioni

| N. | Domanda | Proposta |
|---|---|---|
| D121 | Dove sta nella home? | Prima tra "Segui il calendario" e i membri; poi, su richiesta, **subito dopo "I prossimi 7 giorni"**, perché era troppo in basso |
| D122 | Resta anche il LYKYOU del biglietto? | **Sì**: cambia posa con gli eventi e pesa pochissimo |
| D123 | Si carica da solo o al tocco? | **Da solo**, poco prima di vederlo; al tocco con risparmio dati, rete lenta o "riduci animazioni" |
| D124 | Suoni? | **No** |
| D125 | Vibrazione quando cade? | **Sì**, breve, solo sui telefoni che la permettono |
| D126 | Interruttore nel pannello? | **Sì**, acceso già dalla prima pubblicazione |
| D127 | Come si scrive il nome: LYKNYOU o LYKYOU? | **LYKYOU ovunque** (menu, bacheca, giochi, pannello), su richiesta. Sostituisce D36, D37 e D65. I messaggi già scritti dai fan non si toccano |
| D128 | Serve un comando in più per girare LYKYOU? | **No**: provate e tolte una barra, una freccia curva e le frecce ai piedi. Restano il trascinamento dello sfondo, il pulsante Gira e le frecce della tastiera |

Realizzazione:
- Codice: `src/components/Lykyou3d.astro` (blocco e stili), `src/scripts/lykyou3d.js` (decide quando caricare), `src/scripts/lykyou/` (`scena.js` modello ed effetti, `motore.js` movimenti, `stile.js` acquerello). Modello e immagine ferma in `src/assets/lykyou/`. Libreria three.js 0.188.0 (licenza MIT).
- Interruttore: `HOME_BLOCKS` in `src/lib/sections.js`, chiave `lykyou3d`. Non servono nuove regole di Firestore.
- Su computer e iPad il testo sta a sinistra e LYKYOU a destra; sotto i 760 px è tutto in colonna.
- Peso misurato: immagine ferma 39 KB, codice circa 150 KB compresso, modello 848 KB.
- Le istruzioni per le frecce compaiono sotto i pulsanti quando si arriva lì con la tastiera.
- `design/lykyou-3d/` contiene i due script: `lykyou.py` crea la scena in Blender, `esporta.py` la esporta. Il file `.blend` (13 MB) resta fuori, per non appesantire il progetto pubblico.
- Da fare: prova su un telefono Samsung vero (R-3D-17).

---

## 51. Il mondo di LYKYOU – APPROVATO il 24 dicembre 2026, tappe 1, 2 e 3 REALIZZATE (la 3 in prova)

Richiesta diretta (24 dicembre 2026): "un mondo fantasy dove far pascolare LYKYOU": correre tra i fiori alzando il polline, fare il tè e rovesciarlo in giro, rincorrere farfalle, ululare alla luna con una cioccolata calda, giocare a pallone, tirare sassi nell'acqua, giocare con l'aquilone, avere paura dei tuoni e nascondersi sotto le coperte. Vive in una baita in mezzo a un'infinita distesa verde.

Già scelto: una **pagina del sito**; LYKYOU **vive da solo e chi guarda interagisce**; **ora vera più pulsanti** per notte e temporale; si costruisce **a tappe**, partendo da prato, baita e tre giochi.

### 51.1 Dove
- **R-MON-1** Nuova pagina "Il mondo di LYKYOU" (`/mondo/`) e "LYKYOU's World" (`/en/mondo/`). Il mondo occupa tutto lo schermo sotto il menu.
- **R-MON-2** Ci si arriva dalla pagina Giochi, da "Altro" nel menu e dal blocco "Gioca con LYKYOU" della home, con un piccolo pulsante giallo con la sola icona "entra" (freccia che va dentro una porta), in basso a destra di LYKYOU, sul bordo del riquadro (richiesta del 24 dicembre); il nome "Entra nel suo mondo" lo leggono gli screen reader e compare fermandosi con il mouse. Compare solo se la sezione è accesa; per il resto il blocco resta com'è.
- **R-MON-3** Nel pannello, in Impostazioni → Sezioni, un interruttore "Il mondo di LYKYOU". Resta spento finché la prima tappa non è approvata: la si prova in locale.

### 51.2 Il mondo
- **R-MON-4** Un prato verde con colline morbide, erba e fiori mossi dal vento, alberi sparsi e montagne lontane. Non ha bordi: camminando, il prato continua sempre.
- **R-MON-5** La baita di legno sta al centro: tetto rosso, camino che fuma, finestre, un portico con il tavolino. Accanto, un laghetto con i sassi sulla riva.
- **R-MON-6** Stesso stile del modello di LYKYOU: acquerello, contorno a matita, colori chiari. Anche la notte è blu e morbida, mai nera, e le scritte e i pulsanti restano chiari come nel resto del sito.
- **R-MON-7** Tocco fantasy leggero: lucciole di notte, qualche isoletta che galleggia lontano, fiori che si illuminano al suo passaggio dopo il tramonto.
- **R-MON-8** La luce segue l'ora di chi guarda: alba, giorno, tramonto, notte.

### 51.3 Come si gioca
- **R-MON-9** LYKYOU vive da solo: gironzola, annusa i fiori, guarda le farfalle, si siede, torna verso la baita. Da solo non si allontana troppo; se lo si porta lontano, dopo un po' torna a casa.
- **R-MON-10** Si tocca il prato e ci va, di corsa se è lontano. Si tocca un oggetto e lo usa. Si tocca LYKYOU e reagisce come nella home (testa, naso, pancia, coda).
- **R-MON-11** L'inquadratura lo segue. Trascinando si gira intorno a lui; con due dita o la rotella ci si avvicina o allontana.
- **R-MON-12** Un pulsante giallo "Gioca", in basso a destra, apre un menu con disegno e nome (richiesta del 24 dicembre 2026: la fila sempre visibile copriva troppo spazio). Il menu si chiude dopo la scelta, toccando fuori o con Esc, e fa le stesse cose senza cercare gli oggetti, anche da tastiera. I pulsanti non si spostano mai. "A casa" riporta alla baita.

| Cosa | Cosa succede | Tappa |
|---|---|---|
| **Fiori** | Corre nel prato: l'erba si piega, i petali volano e si alzano nuvolette di polline giallo. Se ne respira troppo, starnutisce | 1 |
| **Farfalle** | Le rincorre saltellando e non le prende mai. Se si ferma, una gli si posa sul naso e lui incrocia gli occhi | 1 |
| **Pallone** | Si trascina e si lancia; lui lo rincorre e lo calcia indietro. Il pallone rimbalza e rotola giù dalle colline | 1 |
| **Tè** | Al tavolino versa il tè, inciampa e lo rovescia in giro. Restano macchie sul prato che si asciugano; lui fa finta di niente | 2 |
| **Sassi** | Li tira nel laghetto: rimbalzano, fanno cerchi e schizzi. Uno su tanti gli torna addosso come spruzzo | 2 |
| **Luna** | Di notte si siede con la cioccolata calda, i marshmallow e il vapore, poi ulula: "Auuu!" | 2 |
| **Aquilone** | Corre tenendo il filo e l'aquilone sale. Con vento forte lo solleva per un attimo da terra | 3 |
| **Temporale** | Arrivano nuvole, pioggia e tuoni. Orecchie basse, scappa in baita e si infila sotto le coperte, da cui spuntano solo gli occhi. Si può accarezzare la coperta per calmarlo; poi torna il sereno, con l'arcobaleno | 3 |

- **R-MON-13** Due pulsanti cambiano il cielo: "Giorno/Notte" (tappa 1) e "Temporale" (tappa 3). Il temporale arriva anche da solo, raramente. Per tornare all'ora vera basta un tocco.
- **R-MON-14** Nella tappa 3 si vede l'interno della baita: letto con coperte a quadri, camino acceso, foto dei LYKN alla parete.
- **R-MON-15** Niente punteggi, vite o fame: non si perde e non si trascura mai LYKYOU.

### 51.4 Suoni
- **R-MON-16** Il sito finora non ha suoni. Qui sì, ma **spenti all'inizio**, con un pulsante per accenderli: vento, uccellini e grilli, ululato, pallone, acqua, tuono attutito. Sono generati dal browser: nessun file da scaricare e nessun diritto da chiedere. Niente musica dei LYKN.

### 51.5 Accessibilità
- **R-MON-17** I lampi del temporale sono schiarite lente del cielo, mai flash. Con "riduci animazioni" non ci sono lampi, scosse o movimenti bruschi dell'inquadratura.
- **R-MON-18** Tutti i pulsanti funzionano da tastiera; una frase breve dice agli screen reader cosa sta facendo LYKYOU.

### 51.6 Peso e velocità
- **R-MON-19** Il mondo si scarica solo aprendo la pagina. Obiettivo: **meno di 2 MB in tutto**, compreso il LYKYOU che chi viene dalla home ha già scaricato. Prato, alberi e baita nascono dal codice, senza grandi file.
- **R-MON-20** Obiettivo: almeno 30 immagini al secondo su un telefono medio. Se il telefono fatica, si riducono da soli erba, fiori e definizione. A distanza LYKYOU usa un modello più leggero (quello attuale ha 97.000 triangoli).
- **R-MON-21** Con risparmio dati o rete lenta parte solo su richiesta. Senza 3D si vede un'immagine del mondo con una frase che lo spiega.
- **R-MON-22** Tutto sta nel sito, a costo zero. Non si salva e non si invia niente.

### 51.7 Tappe
1. **Prato, baita e tre giochi**: mondo, cielo con l'ora vera, Giorno/Notte, LYKYOU che vive da solo, fiori, farfalle, pallone, suoni di base. Si prova in locale e sul Samsung, **poi si decide se continuare**.
2. **Tè, sassi e luna**.
3. **Aquilone, temporale e interno della baita**.

Ogni tappa si prova a 320, 375, 768, 1024 e 1440 px, con mouse, tocco e tastiera, in italiano e in inglese. Si pubblica solo su richiesta.

### 51.8 Fuori da questa versione
- Altri personaggi, vestiti, più giocatori insieme, stagioni, livelli, salvataggi, LYKYOU guidato con joystick.

### 51.9 Decisioni

| N. | Domanda | Proposta |
|---|---|---|
| D129 | Nome della pagina? | **"Il mondo di LYKYOU"** / "LYKYOU's World" |
| D130 | Suoni? | **Sì, spenti all'inizio**: tuoni e ululato perdono molto senza |
| D131 | Quanto fantasy? | **Leggero**: lucciole, isolette lontane, fiori luminosi. Niente draghi o castelli |
| D132 | Foto dei LYKN nella baita? | **Sì**, dalle foto già presenti nel sito |
| D133 | Quando si pubblica? | **Dopo la tappa 1**, se la prova sul Samsung va bene; le altre tappe si aggiungono |

Rischio principale: la fluidità sul telefono, perché LYKYOU, erba e ombre insieme pesano molto più del blocco della home. Per questo la tappa 1 comincia da una prova di velocità, prima di rifinire i dettagli.

### 51.10 Realizzazione della tappa 1
- **Pagina**: `src/views/World.astro`, avvio in `src/scripts/mondo.js` (scarica il 3D solo qui). Nel menu la voce è "Mondo" ("World" in inglese), perché con tutte le sezioni accese il nome intero non ci sta.
- **Interruttore**: chiave `world` in `src/lib/sections.js`. A differenza delle altre sezioni parte spenta: online la pagina, i link e la scheda nei Giochi compaiono solo dopo averla accesa nel pannello e aver pubblicato. In locale si vede sempre.
- **Codice** in `src/scripts/mondo/`: `mondo.js` (inquadratura, dita, ritmo), `terreno.js` (prato, fiori, lago, alberi), `cielo.js` (ora vera, luce, montagne), `casa.js` (baita, tavolino, isolette), `giochi.js` (pallone, farfalle, polline, lucciole), `vita.js` (cosa fa LYKYOU), `suoni.js`, `pittura.js` (acquerello).
- **LYKYOU** è lo stesso della home: `lykyou/motore.js` ha una modalità "mondo". Usa 24.000 triangoli invece di 97.000 (`lykyou-leggero.dat`, 121 KB, creato da `design/lykyou-3d/alleggerisci.mjs`).
- **Peso misurato**: circa 1,2 MB compressi, di cui 850 KB già scaricati da chi viene dalla home.
- **Velocità misurata**: 60 immagini al secondo sul Mac, anche con il processore rallentato di 6 volte. La scheda grafica di un telefono non si può simulare.
- **Il tavolino con la teiera** c'è già; il tè si prepara dalla tappa 2.
- **Prova sul Samsung vero** (R-MON-20): fatta il 24 dicembre 2026, va fluido. Si può continuare con le tappe 2 e 3.

### 51.11 Realizzazione della tappa 2 (24 dicembre 2026)
- **Tè**: LYKYOU va al tavolino, versa, parte con la tazzina piena perdendo gocce, inciampa ("Ops!") e la fa volare. Le macchie sul prato si asciugano in circa 26 secondi (al massimo 8 insieme), poi lui fischietta e fa finta di niente. La tazzina torna al tavolino da sola.
- **Sassi**: si china, tira e il sasso rimbalza con cerchi e spruzzi. A volte l'acqua gli torna addosso ("Brrr!") e si scrolla. Toccando il laghetto tira proprio lì.
- **Luna**: il pulsante fa scendere la notte, se non c'è già. LYKYOU si siede con la cioccolata calda e i marshmallow, beve, ulula due volte ("Auuuu!") e qualcuno risponde da lontano.
- **Da solo**: di giorno a volte prepara il tè o tira sassi, di notte guarda la luna.
- **Inquadratura**: se il gioco è scelto da chi visita, la vista si gira verso la scena; se LYKYOU lo fa da solo, resta ferma.
- **Menu "Gioca"**: i giochi (otto dalla tappa 3), quattro per riga, sopra il pulsante; con il telefono in orizzontale si apre di lato su una riga. Il pulsante non si sposta: aperto diventa "Chiudi". Giorno/Notte e Suoni restano in alto.
- **Codice**: `src/scripts/mondo/oggetti.js` (teiera, tazze, sasso, macchie); braccia, muso e palpebre comandabili in `lykyou/motore.js`.
- **Misure**: 60 immagini al secondo sul Mac; 30 minuti di vita simulata e 160 giochi interrotti a metà senza errori.
- **Prova sul Samsung vero**: fatta il 24 dicembre 2026, va fluido.

### 51.12 Realizzazione della tappa 3 (24 dicembre 2026)
- **Aquilone**: ottavo gioco del menu. LYKYOU corre e l'aquilone sale; una raffica ("Uooo!") lo solleva per circa 4 secondi, poi atterra piano. Con "riduci animazioni" la raffica non c'è.
- **Temporale**: pulsante in alto, che durante la pioggia diventa "Sereno". LYKYOU fa un salto di paura ("Aiuto!") e in circa un secondo è già sotto le coperte, senza la corsa fino alla baita (richiesta del 24 dicembre). Resta tutto coperto per l'intero temporale, senza occhi che spuntano. Trema appena, a piccoli brividi con una pausa in mezzo, e smette con la prima carezza; con "riduci animazioni" non trema (richieste del 24 dicembre, valgono al posto di quanto scritto sopra). È sdraiato scomposto, di traverso, con la testa dove stanno i piedi: sotto la coperta si riconosce la forma della testa con le orecchie. Quando si calma sbuca da lì. Si calma accarezzando la coperta (4-6 carezze); poi tornano il sereno e l'arcobaleno.
- **Se nessuno lo calma** il temporale finisce da solo dopo un minuto. Scegliere un gioco lo fa finire subito. Da solo arriva ogni 5-10 minuti, solo se LYKYOU non sta giocando.
- **Lampi**: il cielo si schiarisce in circa mezzo secondo e torna normale in due, al massimo ogni 7 secondi. Con "riduci animazioni" non ci sono.
- **Interno della baita**: letto con coperta a quadri, camino, finestra che mostra il tempo di fuori, sei quadretti. "A casa" fa entrare LYKYOU, che si siede davanti al camino; il pulsante diventa "Esci" e dopo circa mezzo minuto esce da solo.
- **Quadretti**: la foto è quella della pagina del membro oppure la prima del memory. Se manca, o se il server della foto non ne permette l'uso nel 3D, resta un disegno con nome e cuore nel colore del membro.
- **Pulsanti del cielo**: tre (Giorno/Notte, Temporale, Suoni). Sul telefono in verticale stanno in colonna a destra.
- **Codice** in `src/scripts/mondo/`: `stanza.js` (interno e coperta), `tempo.js` (temporale), `aquilone.js`.
- **Misure**: 60 immagini al secondo sul Mac; circa 1,4 MB compressi; 28 minuti di vita simulata e 390 azioni interrotte a caso senza blocchi.
- **Da fare**: prova della tappa 3 sul Samsung vero.

## 52. LYKYOU balla le coreografie dei LYKN (24 dicembre 2026) - APPROVATA E COSTRUITA

Richiesta: LYKYOU impara le coreografie dei LYKN dalle "Dance practice" ufficiali. Si comincia da ฉ่ำ (CHARM), solo il ritornello.

### 52.1 Cosa si vede
- **R-BAL-1** LYKYOU balla il ritornello di Charm: 32 battiti a 112 al minuto (17 secondi, da 1:49,5 a 2:06,6), più un salto e la posa finale. In tutto circa 19 secondi. La seconda metà non ripete la prima. È una versione adattata al suo corpo: zampe corte e testa grande.
- **R-BAL-2** I passi, letti dal video da 1:49,5:

| Battiti | I LYKN | LYKYOU |
|---|---|---|
| 0-5 | Una mano accanto al viso; l'altra passa bassa davanti ai fianchi, si apre di lato e sale. Tre volte | Uguale: una zampa alla guancia, l'altra attraversa la pancia, si apre e sale, con passo largo e fianchi. Tre volte |
| 6 | Ginocchio su, le braccia passano davanti al petto | Alza una zampa, le braccia si incrociano davanti |
| 6,5-7,5 | Una mano al viso con il gomito piegato, l'altra tesa di lato, poi su tutte e due | Uguale |
| 8-9,5 | Mani sulla pancia, piedi che si aprono e si chiudono | Zampe sulla pancia, fianchi a destra e a sinistra |
| 10-13,5 (da 1:55) | Braccia in alto, si spostano di lato passo dopo passo | Cammina: quattro passi a destra e quattro a sinistra, girandosi verso dove va, con le zampe che vanno su e giù a turno |
| 14-15,5 | Si girano di lato | Si gira a sinistra fino a mettersi di profilo, le zampe si alternano davanti tra petto e pancia, muove il bacino e fa l'occhiolino |
| 16-19,5 (da 1:58) | Calcio di lato con un braccio sopra la testa, poi giù a piedi incrociati, molleggiando da una parte all'altra | Uguale, con la zampa vicino all'orecchio |
| 19,5-23,5 | Una mano alla testa, si girano, saltello a braccia alte, poi braccia conserte su e giù | Uguale |
| 24-28 | Spalancano le braccia, poi mani sulla testa e fianchi | Uguale: zampe sulla testa, fianchi a destra e a sinistra |
| 28-32 | Giù le mani e cambiano posto camminando | Cammina a destra e torna, una zampa gira in alto |

- **R-BAL-11** (chiesto da Marta) I fianchi si muovono separati dalla testa. Nei passi laterali il piede si stacca da terra e la gamba si inclina e si allunga per arrivarci.
- **R-BAL-12** (chiesto da Marta) Le braccia si piegano al gomito, passano davanti al corpo e vanno su e giù. Non entrano mai nella pancia o nella testa. Dove il passo lo chiede il gomito è più segnato (da 1:58,7 a 2:00,8, avambracci in giù), con il braccio di spessore pari dalla spalla alla zampa: tra braccio e corpo si deve vedere il vuoto, mai un triangolo di pelle. Mentre balla le braccia sono cicciotte, di un grigio caldo uniforme e senza il tratteggio del pelo (allungandosi, i disegni si stirerebbero); finito il ballo tornano come nel modello.
- **R-BAL-13** (chiesto da Marta) Da 1:55 LYKYOU cammina davvero a destra e a sinistra, non balla sul posto. Resta sempre dentro l'inquadratura.

### 52.2 Dove
- **R-BAL-3** Nella home il pulsante "Balla" fa il ritornello di Charm al posto del balletto di oggi, senza musica.
- **R-BAL-4** Nel mondo, il menu "Gioca" ha una nuova voce "Balla", con la musica (52.3). Quando le canzoni saranno più di una, si potrà scegliere.

### 52.3 Musica
- **R-BAL-5** La canzone non viene copiata nel sito: suona dal video ufficiale su YouTube, in una fascia fuori dalla scena, sempre visibile (almeno 200 x 200, come chiede YouTube). LYKYOU segue il tempo del video, anche se si ferma o si riparte.
- **R-BAL-6** Il video si carica solo dopo il consenso, come gli altri video del sito (R-PRIV-2). Senza consenso o senza rete LYKYOU balla lo stesso, in silenzio.
- **R-BAL-7** Accanto al video ci sono il titolo della canzone e il link alla dance practice originale.

- **R-BAL-14** (chiesto da Marta) Mentre suona, il video sta fuori dalla scena di gioco, in una fascia sua: sotto con lo schermo in verticale (telefono, iPad), di lato in orizzontale (computer). La scena si restringe solo per la durata del ballo. "Gioca" e i pulsanti del cielo non si spostano mai. Sul telefono il video è 200 x 200, il minimo ammesso da YouTube, e l'inquadratura si avvicina perché LYKYOU resti grande come prima. Nasconderlo del tutto non si può: le regole di YouTube vogliono il video visibile finché suona.

### 52.4 Regole
- **R-BAL-8** Con "riduci animazioni" i movimenti sono piccoli e senza salti. Ogni altro gioco interrompe il ballo. Per gli screen reader c'è una frase breve.
- **R-BAL-9** Ogni coreografia è un elenco di pose con i tempi, separato dal resto: per aggiungerne un'altra si scrive un nuovo elenco.
- **R-BAL-10** Costo zero, almeno 30 immagini al secondo su un telefono medio, prova sul Samsung vero prima di pubblicare.

### 52.5 Decisioni proposte
| N. | Domanda | Proposta |
|---|---|---|
| D134 | Quanto è lunga? | **Solo il ritornello** (deciso il 24 dicembre) |
| D135 | Da dove viene la musica? | **Dal video ufficiale di YouTube**, nel mondo; in home senza musica |
| D136 | Il balletto di oggi in home? | **Lo sostituisce Charm** |
| D137 | E le altre 13 canzoni? | **Una alla volta**, dopo che Charm ti piace |

### 52.6 Come è fatto
- `src/scripts/lykyou/balli/charm.js` (le pose), `balli/ballo.js` (le legge), `src/scripts/mondo/musica.js` (video e orologio). Il motore riceve l'orologio del video: `balla(orologio)`; senza, tiene il tempo da solo.
- Ogni braccio ha cinque ossa in fila (17-21 e 22-26), usate solo nel ballo: la coreografia dice dove va la zampa e da che parte punta il gomito, il motore piega il braccio.
- Il menu "Gioca" ha 9 voci, in 3 colonne. Mentre si sceglie se mettere la musica LYKYOU si sposta nello spazio libero; quando il video parte, `data-musica` restringe la scena e apre la fascia.
- Se YouTube non risponde entro 9 secondi, dà errore o manca la rete, il riquadro si chiude e LYKYOU balla in silenzio. Se il telefono blocca la partenza automatica, compare "Tocca play sul video per cominciare".
- Chiudere il riquadro, toccare LYKYOU, scegliere un altro gioco o far arrivare il temporale ferma ballo e musica.
- I suoni del mondo tacciono finché c'è la musica.
- **Coreografia corretta da Marta** passo per passo il 24 dicembre 2026, in una pagina di lavoro locale fuori dal sito (`~/Desktop/tools/coreo-lykyou`), e riportata in `charm.js`: 69 passi, di cui uno aggiunto da Marta. La stessa pagina serve per le prossime canzoni.
- **Provato sul Samsung vero** il 24 dicembre 2026: tutto bene.

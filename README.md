# LYKN Italia: fan site non ufficiale

Le specifiche approvate sono in [SPECIFICHE.md](SPECIFICHE.md) (v1.2: SEO, stile "Shattered Storm", regole da fan site).

Sito statico generato con **Astro** a partire dai dati di **Firebase Firestore**, pubblicato gratis su **GitHub Pages** da **GitHub Actions**. Il login admin usa Firebase Auth; le statistiche usano GoatCounter o Cloudflare.

```
Admin ──salva──► Firestore ──► GitHub Actions (Astro, ogni ora o "Pubblica ora") ──► GitHub Pages ──► Google, social, fan
```

## Provare il sito sul computer

Serve Node.js 22.23.4 o più recente (con nvm: `nvm install 22`).

```bash
npm install
npm run dev
```

Apri http://localhost:4321. Finché Firebase non è configurato, il sito usa i **dati di esempio** (modalità demo).

---

## Sezioni

| Sezione | Indirizzo |
|---|---|
| Home | `/` |
| Date live, una pagina per concerto | `/eventi/`, `/eventi/2026-12-16-milano-circolo-arci/` |
| Video | `/video/` |
| Discografia, una pagina per uscita | `/musica/`, `/musica/primo-ep/` |
| News | `/news/`, `/news/<titolo>/` |
| Biografia, una pagina per membro | `/bio/`, `/bio/giulia/` |
| Bacheca dei fan | `/fan/` |
| La fanpage e canali ufficiali | `/contatti/` |
| Privacy | `/privacy/` |
| Pannello admin (non indicizzato) | `/admin/` |

Generati in automatico: `sitemap.xml`, `robots.txt`, pagina 404, `build.json` (serve alla pubblicazione oraria).

## SEO già inclusa
- Pagine HTML complete, leggibili da Google anche senza JavaScript.
- Titolo e descrizione unici per ogni pagina, URL canonico; campi "Titolo SEO" e "Descrizione SEO" facoltativi nel pannello.
- Anteprime social (Open Graph e Twitter Card) con l'immagine della pagina o la copertina del sito.
- Dati strutturati schema.org: `MusicGroup`, `MusicEvent` (i concerti possono comparire nei risultati "eventi" di Google), `MusicAlbum` / `MusicRecording`, `BlogPosting`, `Person`, `BreadcrumbList`.
- Indirizzi fissi: lo slug di una pagina non cambia se modifichi il titolo.

---

## Setup (circa 30 minuti)

### 1. Firebase
1. https://console.firebase.google.com → **Aggiungi progetto** (piano Spark, gratuito, senza carta).
2. **Firestore Database → Crea database** → modalità produzione → region `eur3` (Europa).
3. **Authentication → Email/Password → Abilita**. Poi **Users → Aggiungi utente** con la tua email e password admin; copia l'**UID**.
4. **Authentication → Settings → User actions**: togli **"Enable create (sign-up)"**, così nessun altro può creare account.
5. **Impostazioni progetto → Le tue app → Web `</>`** → copia l'oggetto `firebaseConfig`.
6. Copia [.env.example](.env.example) in un nuovo file `.env` (non va mai pubblicato: è già escluso da git) e compila `PUBLIC_FIREBASE_…` con i valori di `firebaseConfig` e `ADMIN_UID` con il tuo UID. In [site.config.mjs](site.config.mjs) controlla `bandName`, `siteUrl`, `base` e `githubRepo`.
7. Lancia `npm run rules`: crea `firestore.deploy.rules` con il tuo UID al posto di `INSERISCI_UID_ADMIN`. Poi **Firestore → Regole** → incolla il contenuto di `firestore.deploy.rules` → **Pubblica** (oppure `firebase deploy --only firestore`).
   Poi crea l'indice dei messaggi della bacheca (serve a caricarli 50 alla volta): **Firestore → Indici → Composito → Aggiungi**, raccolta `comments`, campi `target` crescente, `approved` crescente, `createdAt` decrescente. In alternativa `firebase deploy --only firestore` usa [firestore.indexes.json](firestore.indexes.json). Se manca, la console del browser mostra un link che crea l'indice con un clic.
8. **Authentication → Settings → Domini autorizzati**: aggiungi il dominio del sito (es. `lyknitalia.it` o `UTENTE.github.io`).

La `apiKey` di Firebase non è segreta (finisce comunque nel codice del browser): a proteggere i dati sono le regole del punto 7. Per la pubblicazione su GitHub, metti le sei variabili `PUBLIC_FIREBASE_…` in **Settings → Secrets and variables → Actions → Variables**; `ADMIN_UID` serve solo sul computer.

### 2. GitHub (repository pubblico)
1. Crea un repository **pubblico** su GitHub (es. `lykn-italia`) e carica questa cartella:
   ```bash
   git init && git add . && git commit -m "Sito band" && git branch -M main
   git remote add origin https://github.com/UTENTE/lykn-italia.git && git push -u origin main
   ```
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Il workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) parte da solo e pubblica il sito in circa 2 minuti.

Senza dominio personalizzato imposta in `site.config.mjs`: `siteUrl: "https://UTENTE.github.io"` e `base: "/lykn-italia/"`.

### 3. Dominio personalizzato (consigliato per la SEO)
1. Compra il dominio (es. `lyknitalia.it`, circa 10 €/anno) da un registrar qualsiasi.
2. Nei DNS del dominio aggiungi i 4 record `A` di GitHub Pages (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) e un `CNAME` `www` → `UTENTE.github.io`.
3. GitHub: **Settings → Pages → Custom domain** → `lyknitalia.it` → **Enforce HTTPS**.
4. In `site.config.mjs`: `siteUrl: "https://lyknitalia.it"`, `base: "/"`, poi `git push`.

### 4. Google Search Console
1. https://search.google.com/search-console → **Aggiungi proprietà → Dominio** → verifica con il record TXT nei DNS.
2. **Sitemap** → invia `https://lyknitalia.it/sitemap.xml`.
3. Controlla una pagina evento con il **Rich Results Test** di Google: deve riconoscere "Evento".
4. Facoltativo: crea la scheda **Google Business Profile** e metti il link al sito in tutti i profili social e su Spotify for Artists.

### 5. Statistiche (gratis, senza cookie)
- **GoatCounter**: account su https://www.goatcounter.com, poi in `site.config.mjs` → `analytics: { provider: "goatcounter", id: "lyknitalia" }`.
  Per vedere le visite nella **Dashboard** del pannello: su GoatCounter apri **Settings** → spunta **"Allow adding visitor counts on your website"** → **Save**. Rende pubblici solo i numeri delle visite (nessun dato personale) e non servono chiavi segrete. Il pannello mostra il totale e, se GoatCounter li fornisce, gli ultimi 7 e 30 giorni, con il link alla statistica completa.
- **Cloudflare Web Analytics**: copia il token → `analytics: { provider: "cloudflare", id: "TOKEN" }`.

---

## Uso quotidiano: il pannello `/admin/`
- **Menu**: in alto c'è il nome della sezione in cui sei; il pulsante ☰ apre il menu a tutto schermo (Dashboard · Contenuti · Fan · Sito, poi "Vai al sito" ed "Esci"). Si chiude con ×, Esc o scegliendo una voce. Accanto a "Messaggi" c'è il numero di quelli da approvare. Ricaricando la pagina resti nella sezione in cui eri.
- **Pulsanti a icona**: passa il mouse su un pulsante per leggerne il nome. **Ogni azione chiede conferma** (✓ conferma, × annulla).
- **Dashboard**: si apre dopo il login. In alto le cose "Da fare" (eventi del mese mancanti, messaggi da approvare, modifiche non ancora online), sotto la panoramica (prossimo evento, visite, messaggi della settimana, contenuti senza inglese).
- **Filtri**: ogni lista ha i suoi filtri, con il conteggio ("12 di 40") e il pulsante per azzerarli. Su telefono si aprono con il pulsante a imbuto.
- **Modifica**: "Modifica" e "+" aprono un riquadro a destra (a tutto schermo su telefono e iPad verticale), con Salva e Annulla sempre in fondo.
- **Eventi**: vista a **lista** o a **calendario** (il pannello ricorda l'ultima). Nel calendario clicchi un evento per modificarlo o un giorno vuoto per crearne uno in quella data; su telefono tocchi un giorno e sotto compare la sua lista. Scegli tipologia, persone presenti e paese; i biglietti vanno solo ai rivenditori ufficiali.
- **Eventi, orari e fusi**: scrivi l'ora come te la passano e scegli il fuso (Bangkok o Roma, oppure un altro). Sotto il campo vedi subito la conversione. Sul sito ognuno sceglie in che fuso vedere gli orari ("🕑 Orari in").
- **Eventi da Excel**: in Eventi → pulsante "Importa da Excel" scarichi il modello, lo compili e lo ricarichi (anche trascinandolo). Prima di salvare vedi il controllo di ogni riga; se un evento c'è già (stesso giorno, stesse persone, titolo simile o ancora "da annunciare") scegli se sovrascriverlo, aggiungerlo come nuovo o saltarlo, e le celle vuote non cancellano niente.
- **Video**: card con anteprima, piattaforma e "Persone presenti" (si vedono anche sul sito sotto il titolo).
- **Discografia, News, Biografia**: liste compatte. Ogni elemento ha campi facoltativi per immagine, testo alternativo e SEO. In Biografia, per ogni membro scegli il colore della carta e i suoi profili **X, Instagram e TikTok**.
- **Messaggi**: card con nome → destinatario, paese, dove e quando. Approva, nascondi (resta salvato ma sparisce dal sito) o elimina. I messaggi approvati compaiono **subito** sul sito e il paese conta nella cartina dei fan. Se i numeri della cartina sembrano sbagliati usa il pulsante "Ricalcola".
- **Imp. messaggi**: l'elenco della tendina "A" di LYKNYOU Messages (LYKN e i membri). Puoi aggiungere, rinominare, riordinare, cambiare colore o nascondere: vale subito, senza pubblicare. Il pannello crea l'elenco di partenza al primo accesso.
- **Impostazioni**: slogan, email e social della fanpage, e i **canali ufficiali** della band. Tutti i social si cambiano dal pannello e vanno online con "Pubblica"; gli indirizzi in `site.config.mjs` servono solo come partenza.
- **Inglese**: il sito è in italiano e inglese (`/en/`). Ogni contenuto ha campi facoltativi con la bandierina 🇬🇧: se li lasci vuoti, la pagina inglese mostra il testo italiano con la nota "Available in Italian only". I testi fissi del sito stanno in `src/lib/i18n.js`.

**Quando vanno online le modifiche?** I messaggi approvati subito. Tutto il resto **entro un'ora**: ogni ora GitHub controlla se hai salvato qualcosa e, solo in quel caso, rigenera il sito. Per pubblicare subito premi **Pubblica ora** nel pannello: si apre GitHub, premi **Run workflow** e in circa 2 minuti il sito è aggiornato.

**Immagini**: si inseriscono come URL (Firebase Storage oggi è a pagamento). Mettile in `public/img/` del repository (comprimile prima, es. con squoosh.app) e usa `/img/nome.jpg`, oppure usa Cloudinary (piano gratuito).

## Limiti gratuiti
- Firestore: 50.000 letture e 20.000 scritture al giorno. Con le pagine statiche il sito legge Firestore solo per i commenti.
- GitHub Actions: illimitato con repository pubblico. GitHub Pages: 100 GB di traffico al mese.
- GoatCounter: circa 100.000 visite al mese.

## Struttura dei file
```
site.config.mjs          ← l'unico file da configurare
SPECIFICHE.md            specifiche approvate
src/pages/               una pagina per ogni sezione (+ sitemap, robots, build.json)
src/components/          blocchi riutilizzati: evento, video, uscita, commenti…
src/layouts/Layout.astro <head> con SEO, menu e footer
src/lib/data.js          lettura dei dati da Firestore durante la build
src/lib/seo.js           dati strutturati schema.org
src/lib/demo.js          dati di esempio
src/scripts/site.js      commenti, "Ci sarò!", player su consenso, menu
src/scripts/admin.js     pannello admin (sezioni e campi in SECTIONS)
src/styles/global.css    stile chiaro "Il diario" (colori in :root)
src/scripts/home.js          home nel browser: biglietto, mascotte, settimana
src/lib/home.js              biglietto, settimana e prossime date della home (build e browser)
src/scripts/visita.js        stelle sugli eventi aggiunti dopo l'ultima visita
src/scripts/effetti.js       cambio di testo e "riduci animazioni"
src/vendor/                  codice di altri, con le licenze
design/                  tavola del concept e le 3 varianti del vetro
firestore.rules          sicurezza del database
firestore.indexes.json   indice per il mosaico dei messaggi
.github/workflows/       pubblicazione automatica
scripts/needs-build.mjs  controlla se ci sono novità da pubblicare
```

# LYKN Italia: unofficial fan site

The approved specifications are in [SPECIFICHE.md](SPECIFICHE.md) (in Italian). Code, comments, file names and commits are in English; only the texts people read are in Italian and English. In this file the names in **bold** are the labels you see on screen, so the panel ones are in Italian.

A static site built with **Astro** from the data in **Firebase Firestore**, published for free on **GitHub Pages** by **GitHub Actions**. The admin login uses Firebase Auth; statistics use GoatCounter or Cloudflare.

```
Admin ──saves──► Firestore ──► GitHub Actions (Astro, every hour or "Pubblica ora") ──► GitHub Pages ──► Google, social, fans
```

## Try the site on your computer

You need Node.js 22.23.4 or later (with nvm: `nvm install 22`).

```bash
npm install
npm run dev
```

Open http://localhost:4321. Until Firebase is set up, the site uses the **sample data** (demo mode).

---

## Sections

| Section | Address |
|---|---|
| Home | `/` |
| Live dates, one page per concert | `/events/`, `/events/2026-12-16-milano-circolo-arci/` |
| Videos | `/video/` |
| Discography, one page per release | `/music/`, `/music/primo-ep/` |
| News | `/news/`, `/news/<title>/` |
| Biography, one page per member | `/bio/`, `/bio/giulia/` |
| Fan wall | `/fan/` |
| The fan page and official channels | `/contacts/` |
| Games | `/games/` |
| LYKYOU's world | `/world/` |
| Privacy | `/privacy/` |
| Admin panel (not indexed) | `/admin/` |

Every page also exists in English under `/en/`. The old Italian addresses (`/eventi/`, `/musica/`, `/giochi/`, `/mondo/`, `/contatti/`, `calendario.ics`) still work: `src/lib/old-addresses.js` writes a page that sends people to the new one.

Generated automatically: `sitemap.xml`, `robots.txt`, the 404 page, `build.json` (used by the hourly publication).

## SEO already included
- Complete HTML pages, readable by Google without JavaScript.
- A unique title and description for each page, canonical URL; optional **Titolo SEO** and **Descrizione SEO** fields in the panel.
- Social previews (Open Graph and Twitter Card) with the page's image or the site cover.
- schema.org structured data: `MusicGroup`, `MusicEvent` (concerts can show up in Google's event results), `MusicAlbum` / `MusicRecording`, `BlogPosting`, `Person`, `BreadcrumbList`.
- Fixed addresses: a page's slug does not change when you edit its title.

---

## Setup (about 30 minutes)

### 1. Firebase
1. https://console.firebase.google.com → **Add project** (Spark plan, free, no card).
2. **Firestore Database → Create database** → production mode → region `eur3` (Europe).
3. **Authentication → Email/Password → Enable**. Then **Users → Add user** with your admin email and password; copy the **UID**.
4. **Authentication → Settings → User actions**: untick **"Enable create (sign-up)"**, so nobody else can create accounts.
5. **Project settings → Your apps → Web `</>`** → copy the `firebaseConfig` object.
6. Copy [.env.example](.env.example) to a new `.env` file (never publish it: git already ignores it) and fill `PUBLIC_FIREBASE_…` with the `firebaseConfig` values and `ADMIN_UID` with your UID. In [site.config.mjs](site.config.mjs) check `bandName`, `siteUrl`, `base` and `githubRepo`.
7. Run `npm run rules`: it writes `firestore.deploy.rules` with your UID in place of `INSERT_ADMIN_UID`. Then **Firestore → Rules** → paste the content of `firestore.deploy.rules` → **Publish** (or `firebase deploy --only firestore`).
   Then create the index for the wall messages (it loads them 50 at a time): **Firestore → Indexes → Composite → Add**, collection `comments`, fields `target` ascending, `approved` ascending, `createdAt` descending. Alternatively `firebase deploy --only firestore` uses [firestore.indexes.json](firestore.indexes.json). If it is missing, the browser console shows a link that creates the index in one click.
8. **Authentication → Settings → Authorized domains**: add the site's domain (e.g. `lyknitalia.it` or `USER.github.io`).

The Firebase `apiKey` is not secret (it ends up in the browser code anyway): the rules of step 7 protect the data. To publish on GitHub, put the six `PUBLIC_FIREBASE_…` variables in **Settings → Secrets and variables → Actions → Variables**; `ADMIN_UID` is only needed on your computer.

### 2. GitHub (public repository)
1. Create a **public** repository on GitHub (e.g. `lykn-italia`) and upload this folder:
   ```bash
   git init && git add . && git commit -m "Band site" && git branch -M main
   git remote add origin https://github.com/USER/lykn-italia.git && git push -u origin main
   ```
2. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) starts by itself and publishes the site in about 2 minutes.

Without a custom domain set in `site.config.mjs`: `siteUrl: "https://USER.github.io"` and `base: "/lykn-italia/"`.

### 3. Custom domain (recommended for SEO)
1. Buy the domain (e.g. `lyknitalia.it`, about €10 a year) from any registrar.
2. In the domain's DNS add the 4 GitHub Pages `A` records (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a `www` `CNAME` → `USER.github.io`.
3. GitHub: **Settings → Pages → Custom domain** → `lyknitalia.it` → **Enforce HTTPS**.
4. In `site.config.mjs`: `siteUrl: "https://lyknitalia.it"`, `base: "/"`, then `git push`.

### 4. Google Search Console
1. https://search.google.com/search-console → **Add property → Domain** → verify it with the TXT record in the DNS.
2. **Sitemaps** → submit `https://lyknitalia.it/sitemap.xml`.
3. Check an event page with Google's **Rich Results Test**: it must recognise "Event".
4. Optional: create a **Google Business Profile** and link the site from every social profile and from Spotify for Artists.

### 5. Statistics (free, no cookies)
- **GoatCounter**: account on https://www.goatcounter.com, then in `site.config.mjs` → `analytics: { provider: "goatcounter", id: "lyknitalia" }`.
  To see the visits in the panel's **Dashboard**: in GoatCounter open **Settings** → tick **"Allow adding visitor counts on your website"** → **Save**. It makes public only the visit counts (no personal data) and needs no secret keys. The panel shows the total and, if GoatCounter provides them, the last 7 and 30 days, with a link to the full statistics.
- **Cloudflare Web Analytics**: copy the token → `analytics: { provider: "cloudflare", id: "TOKEN" }`.

---

## Daily use: the `/admin/` panel
- **Menu**: the top bar shows the section you are in; the ☰ button opens the full-screen menu (Dashboard · Contenuti · Fan · Sito, then **Vai al sito** and **Esci**). Close it with ×, Esc or by picking an item. Next to **Messaggi** is the number waiting for approval. Reloading keeps you in the same section.
- **Icon buttons**: hover a button to read its name. **Every action asks for confirmation** (✓ confirms, × cancels).
- **Dashboard**: opens after login. At the top the **Da fare** list (events missing this month, messages to approve, changes not online yet), below it the overview (next event, visits, messages of the week, content without English).
- **Filters**: each list has its own, with the count ("12 di 40") and a button to clear them. On a phone the funnel button opens them.
- **Editing**: **Modifica** and **+** open a panel on the right (full screen on phones and portrait iPads), with **Salva** and **Annulla** always at the bottom.
- **Eventi**: **list** or **calendar** view (the panel remembers the last one). In the calendar click an event to edit it or an empty day to create one on that date; on a phone tap a day and its list appears below. Pick type, people taking part and country; tickets only link to official sellers.
- **Event times and time zones**: write the time as you got it and pick the zone (Bangkok, Rome or another). The conversion shows right below the field. On the site everyone picks the zone they want to see ("🕑 Orari in").
- **Events from Excel**: in Eventi the **Importa da Excel** button lets you download the template, fill it in and upload it (dragging works too). Before saving you see each row checked; if an event is already there (same day, same people, similar title or still to be announced) choose whether to overwrite it, add it as new or skip it. Empty cells never delete anything.
- **Video**: cards with preview, platform and **Persone presenti** (also shown on the site under the title).
- **Discografia, News, Biografia**: compact lists. Each item has optional fields for image, alternative text and SEO. In Biografia pick each member's card colour and their **X, Instagram and TikTok** profiles.
- **Messaggi**: cards with name → recipient, country, where and when. Approve, hide (kept, but gone from the site) or delete. Approved messages appear on the site **at once** and their country counts in the fan map. If the map's numbers look wrong use the **Ricalcola** button.
- **Imp. messaggi**: the list in the "A" menu of LYKYOU Messages (LYKN and the members). You can add, rename, reorder, recolour or hide: it applies at once, without publishing. The panel creates the starting list on first access.
- **Impostazioni**: motto, email and social profiles of the fan page, and the band's **official channels**. All of them change from the panel and go online with **Pubblica**; the addresses in `site.config.mjs` are only a starting point.
- **English**: the site is in Italian and English (`/en/`). Each content has optional fields with the 🇬🇧 flag: if you leave them empty, the English page shows the Italian text with the note "Available in Italian only". The site's fixed texts are in `src/lib/i18n.js`.

**When do changes go online?** Approved messages at once. Everything else **within an hour**: every hour GitHub checks whether you saved something and only then rebuilds the site. To publish at once press **Pubblica ora** in the panel: GitHub opens, press **Run workflow** and the site is updated in about 2 minutes.

**Images** are given as URLs (Firebase Storage is paid today). Put them in the repository's `public/img/` (compress them first, e.g. with squoosh.app) and use `/img/name.jpg`, or use Cloudinary (free plan).

## Free limits
- Firestore: 50,000 reads and 20,000 writes a day. With static pages the site reads Firestore only for comments.
- GitHub Actions: unlimited with a public repository. GitHub Pages: 100 GB of traffic a month.
- GoatCounter: about 100,000 visits a month.

## File structure
```
site.config.mjs              ← the only file to configure
SPECIFICHE.md                approved specifications (in Italian)
src/pages/                   one page per section (+ sitemap, robots, build.json)
src/components/              reusable blocks: event, video, release, comments…
src/layouts/Layout.astro     <head> with SEO, menu and footer
src/lib/data.js              reads the data from Firestore during the build
src/lib/seo.js               schema.org structured data
src/lib/demo.js              sample data
src/lib/home.js              ticket, week and next dates of the home (build and browser)
src/lib/old-addresses.js     sends the old Italian addresses to the new ones
src/scripts/site.js          comments, "Ci sarò!", players on consent, menu
src/scripts/admin.js         admin panel (sections and fields in SECTIONS)
src/scripts/home.js          home in the browser: ticket, mascot, week
src/scripts/visit.js         stars on the events added since the last visit
src/scripts/effects.js       text swap and "reduce motion"
src/scripts/world.js, world/ LYKYOU's 3D world
src/styles/global.css        light "diary" style (colours in :root)
src/vendor/                  other people's code, with the licences
design/                      concept boards and the sources of the drawings
firestore.rules              database security
firestore.indexes.json       index for the message wall
.github/workflows/           automatic publication
scripts/needs-build.mjs      checks whether there is anything new to publish
```

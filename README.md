<p align="center">
  <img src="docs/assets/hero.webp" alt="GoonerGraphics Studio: three generated flyers, a Matchday card in the gold kit, a Preview card in the home red kit and a Spotlight card in the navy kit, fanned out beside the GOONERGRAPHICS STUDIO wordmark." width="900">
</p>

<h1 align="center">GoonerGraphics Studio</h1>

<p align="center"><strong>One-click matchday flyers for r/Gunners.</strong></p>

<p align="center">Pick a fixture, pick a player, hit <strong>Generate flyer</strong>. Out comes a 1080×1350 graphic for Reddit and socials, a print-ready A4 PDF, and a permanent link in the community archive. Live fixtures and stats come from API-Football. Player photos come from Wikimedia Commons, with the credit printed on the flyer. The whole thing renders on the server with Satori.</p>

<p align="center"><a href="#quick-start"><strong>Run it →</strong> quick start</a> · <a href="#the-three-templates"><strong>See it →</strong> the templates</a> · <a href="#architecture"><strong>How it works →</strong> architecture</a> · <a href="#api"><strong>API →</strong> reference</a></p>

<p align="center">
  <img src="docs/assets/flyer-preview.webp" alt="Preview flyer in the home red kit: Matchday 18, ARS v OPP, a player panel on the left with the name DEMO PLAYER, and on the right four stat tiles, form bars and a head-to-head donut." width="32%">
  <img src="docs/assets/flyer-spotlight.webp" alt="Spotlight flyer in the navy kit: Season so far, four headline numbers, a by-competition table and a twelve-row stat sheet beside the player panel." width="32%">
  <img src="docs/assets/flyer-matchday.webp" alt="Matchday flyer in the gold kit: ARS v OPP header with crests, last five meetings, form chips and a rivalry donut, predicted line-ups for both teams and three big numbers." width="32%">
</p>

> [!NOTE]
> **About the pictures in this README.** Every image here was rendered by this repo's own `/api/generate` route or screenshotted from the running Studio. The numbers and names on them are **demo data typed into the editor**, not real stats. The flyers say so in their footer and carry the `SAMPLE DATA` stamp. The player panel shows its empty "add a player photo" state because the build sandbox couldn't reach Wikimedia. With an API-Football key connected, the same templates fill with live data.

## Contents

**Start here:** [What it is](#what-it-is) · [Quick start](#quick-start) · [The Studio, in pictures](#the-studio-in-pictures)

**Using it:** [The three templates](#the-three-templates) · [Kits](#kits) · [Player photos & the Media Vault](#player-photos--the-media-vault) · [Export](#export) · [Community archive](#community-archive)

**Under the hood:** [Data & the API-Football quota](#data--the-api-football-quota) · [Architecture](#architecture) · [API](#api) · [Security](#security) · [Design system](#design-system) · [Project layout](#project-layout)

**Running it:** [Supabase setup](#supabase-setup) · [Environment variables](#environment-variables) · [Deploy](#deploy) · [What's verified](#whats-verified) · [Credits & licences](#credits--licences)

## What it is

GoonerGraphics Studio is a Next.js app that turns a fixture and a player into a finished, branded flyer:

- **Three templates:** *Preview* for the build-up, *Spotlight* for one player's season, and *Matchday* for the game itself.
- **Live data, cached hard.** Fixtures, squad, player season stats, head-to-head, form and line-ups come from API-Football. They're cached for 24 hours in Supabase, so the free plan's 100 requests a day goes a long way.
- **Real photos, properly credited.** Search Wikimedia Commons, limited to CC BY, CC BY-SA, CC0 and public domain. Cut the player out in the browser. Save the cutout to a shared **Media Vault** so nobody has to clip that player again. The photographer and licence go into the flyer footer automatically.
- **Everything is editable before export:**
  - match header and player
  - stat tiles, form bars and donut
  - competitions table and stat sheet
  - line-ups and "by the numbers"

  The preview re-renders about half a second after you stop typing.
- **Three ways out:** a PNG for Reddit and socials, an A4 PDF for print, or a copy to the clipboard.
- **Community archive.** Saved flyers are re-rendered on the server and stored. They're listed at `/archive`, filterable by opponent, season and player. Each one gets a share page with Open Graph tags.

| 3 | 3 | 1080×1350 |
|---|---|---|
| Templates: Preview, Spotlight, Matchday. | Kits: home red, navy, gold. | The 4:5 frame Reddit and Instagram feeds show uncropped, plus an A4 PDF for print. |

**No keys? It still runs.** Without API-Football or Supabase, the Studio loads placeholders stamped **SAMPLE DATA**. You can try every template and the whole editor. It never invents real stats to fill a gap. If a data block fails, that block keeps its placeholder and the Studio shows a warning saying why.

## Quick start

```bash
git clone https://github.com/viklahan/goonergraphics
cd goonergraphics
npm install
cp .env.example .env.local   # add your keys (see below), or leave blank to try it on sample data
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with Turbopack |
| `npm run build` | Production build (type check included) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

Requires Node 20.9 or newer.

## The Studio, in pictures

<p align="center"><img src="docs/assets/studio-matchday.webp" alt="The Studio with the Matchday template: the rendered flyer on the left, and on the right the editor rail open on Line-ups, rivalry and numbers, with the two XIs as comma-separated names, the donut label and win/draw/loss counts, and the export buttons pinned at the bottom."></p>

**The workbench.** The live flyer is on the left and the editor rail on the right. Each editor section maps to one block on the flyer. Line-ups take one name per player, comma-separated or one per line. They print as last names in wrapped rows, so eleven names never look congested. The export bar stays pinned at the bottom.

<p align="center"><img src="docs/assets/studio-spotlight.webp" alt="The Studio with the Spotlight template in the home kit: Season so far, the by-competition table and the twelve-row full sheet, with the editor open on Competitions and stat sheet showing the same rows as plain text lines."></p>

**Spotlight editing.** The competitions table and the twelve-row stat sheet edit as plain text, one row per line, so you can paste straight from a spreadsheet. The **Advanced · edit as JSON** section exposes the whole flyer for power users.

## The three templates

| Template | For | What's on it |
|---|---|---|
| **Preview** | The days before a game | <ul><li>Match header: crests, kicker, competition, venue, kick-off in UK time</li><li>Player panel: name, number, position</li><li>Four stat tiles and three form bars</li><li>Head-to-head donut with a one-line headline</li></ul> |
| **Spotlight** | One player's season | <ul><li>Player only, on a single card</li><li>Four headline numbers</li><li>By-competition table: apps · goals · assists · rating</li><li>Twelve-row full sheet across **all competitions**</li></ul> |
| **Matchday** | Game day | <ul><li>A big `ARS v OPP` header</li><li>Last five meetings with result chips</li><li>Last-five form for both sides</li><li>Rivalry record as a **small donut** (last 20 meetings by default, label editable): Arsenal wins · draws · opponent wins</li><li>Line-ups for **both teams**</li><li>Three "by the numbers" facts</li></ul> |

With live data connected, the assembler fills each block from API-Football. Each block fails on its own. If head-to-head errors, the rest of the flyer still fills, and the Studio tells you which block kept its placeholder.

- **Spotlight stats** count Arsenal appearances only. Stat blocks for other clubs are skipped. Pass accuracy is weighted by passes attempted, not averaged across competitions.
- **Matchday line-ups** start from each side's **last starting XI**, titled "Last starting XIs". Once you've edited the names, rename the title to "Predicted line-ups".

## Kits

<p align="center"><img src="docs/assets/kits.webp" alt="The same Preview flyer rendered three times: home red, navy and gold kits." width="900"></p>

Three palettes share the same layout:

- **Home:** deep claret through to Arsenal red.
- **Navy:** built on `#063672`.
- **Gold:** the `#9C824A` family.

Every block re-tints with the kit: bars, donut, chips, rules and footer.

## Player photos & the Media Vault

The **Photo** section has three sources:

1. **Vault.** Cutouts the community has already made for this player. One click and they're on the flyer.
2. **Wikimedia.** Search Commons, bitmaps only, filtered to CC BY, CC BY-SA, CC0 and public domain. Then:
   - **Cut out player.** `@imgly/background-removal` runs in your browser, so the photo never leaves your machine to be clipped. The cutout sits anchored to the bottom of the panel.
   - **Use full photo.** The image fills the panel as a cover shot.
   - **Save cutout to vault.** The PNG goes to Supabase Storage, with author, licence and source URL stored next to it.
3. **Upload.** Your own photo, cut out or full-frame, with your own credit line.

Offset and scale sliders frame the player. The credit line prints in the flyer footer next to the data source.

## Export

| Button | Output |
|---|---|
| **Download for Reddit / socials** | PNG, 1080 × 1350 |
| **Printable flyer** | A4 PDF made with jsPDF: navy page, 10 mm margins, flyer centred at 4:5 |
| **Copy image** | PNG to the clipboard, ready to paste into Reddit or Discord |
| **Save to community archive** | Re-rendered on the server, stored in Supabase, with a shareable link. Needs Supabase. Switched off for sample data. |

## Community archive

`/archive` lists every saved flyer, newest first. Filter by **opponent**, **season** and **player**. Each card has PNG download and copy-link buttons.

`/flyer/<id>` is the share page. It shows the full flyer with PNG and A4 PDF downloads. Its Open Graph and Twitter card tags make the link unfurl with the image.

The server re-renders saved flyers from their validated JSON. The archive only ever stores images this app drew, never an image a browser uploaded.

## Data & the API-Football quota

The free API-Football plan allows **100 requests a day**. Every upstream call goes through one cache helper (`src/lib/cache.ts`):

- **Memory first, then the `api_cache` table in Supabase.** Entries stay fresh for 24 hours. Line-ups are kept for 7 days.
- **In-flight de-duplication.** Ten people opening the Studio at once make one upstream call, not ten.
- **Stale on failure.** If API-Football errors or you've hit the cap, the last good copy is served.

What a cold cache costs, per day:

| Action | Distinct API calls |
|---|---|
| Open the Studio | 2 (next 5 fixtures, squad) |
| Preview or Spotlight for a player | +1 per player (season stats) |
| Matchday | +5 per opponent (head-to-head, form ×2, last XI ×2) |

A normal matchday, with a few players spotlighted, costs roughly 8 to 12 requests on the first load. After that it costs **zero** for everyone until the cache turns over. That leaves plenty of the 100 a day free.

> [!IMPORTANT]
> **Free-plan season coverage.** API-Football's free tier only covers some seasons. If the current season isn't on your plan, the API returns an error with HTTP 200. The Studio shows that error as a warning. The affected block keeps its placeholder rather than showing made-up numbers.

## Architecture

```mermaid
flowchart LR
  subgraph browser["Browser"]
    studio["Studio editor"]
    bg["Background removal<br/>(@imgly, in-browser)"]
    pdf["jsPDF A4 export"]
  end
  subgraph next["Next.js App Router"]
    data["/api/fixtures/next<br/>/api/squad<br/>/api/flyer-data"]
    gen["/api/generate<br/>Satori → PNG"]
    photos["/api/photos/search"]
    vault["/api/vault"]
    flyers["/api/flyers"]
    pages["/archive · /flyer/[id]"]
  end
  cache[("Supabase Postgres<br/>api_cache · player_assets · flyers")]
  storage[("Supabase Storage<br/>player-media · flyers")]
  af["API-Football v3"]
  wm["Wikimedia Commons"]

  studio --> data --> cache
  data -.24h miss.-> af
  studio --> gen
  studio --> photos -.-> wm
  studio --> bg --> vault --> storage
  studio --> flyers --> gen
  flyers --> storage
  flyers --> cache
  pages --> cache
  studio --> pdf
```

| Part | What it is |
|---|---|
| **Studio** (`src/components/Studio.tsx`) | A client component. It holds the flyer as one typed `FlyerData` object. 450 ms after your last edit it posts that object to `/api/generate`, and it shows the render time under the preview. |
| **Assembler** (`src/lib/assemble.ts`) | Turns `template + fixtureId + playerId` into `FlyerData`. Each block is wrapped separately and reports its problems into `warnings`. |
| **Renderer** (`src/flyer/`) | Satori through `next/og`. `kit.tsx` holds the design system: backdrop, glass cards, donut, segmented bars, chips and footer. `templates.tsx` holds the three layouts. Remote images are fetched on the server through an allowlist and inlined before render. |
| **Cache** (`src/lib/cache.ts`) | Memory, then the Supabase `api_cache` table, then upstream. Concurrent calls are de-duplicated and stale data is served when upstream fails. |
| **Supabase** | Postgres holds the cache, vault metadata and archive. Storage holds cutouts and archived PNGs. Row level security is on everywhere, with public read only on `player_assets` and `flyers`. Every write goes through the service role on the server. |

Stack:
- **App:** Next.js 16 (App Router, Cache Components), React 19, TypeScript
- **UI:** Tailwind 4, Lucide
- **Data and validation:** Supabase, zod
- **Rendering and export:** Satori (`next/og`), jsPDF, @imgly/background-removal

## API

| Route | Method | What it does |
|---|---|---|
| `/api/status` | GET | Which integrations are configured: `{ apiFootball, supabase }`. |
| `/api/fixtures/next` | GET | Next 5 Arsenal fixtures. Cache first, refreshed after 24 h. Returns sample fixtures when there's no key. |
| `/api/squad` | GET | Current squad. |
| `/api/flyer-data` | GET | `?template=&fixtureId=&playerId=` → `{ flyer, warnings }`. |
| `/api/generate` | POST | `FlyerData` JSON → `image/png`. Validated with zod. Limit: 40 renders a minute per IP. |
| `/api/photos/search` | GET | `?q=` → Commons images with author, licence and source. Limit: 30 a minute per IP. |
| `/api/vault` | GET · POST | GET with `?player=` lists cutouts. POST (multipart) uploads one: PNG only, checked by magic bytes, 5 MB max, 10 a minute per IP. |
| `/api/flyers` | GET · POST | GET lists the archive, filtered by `?opponent=&season=&player=`. POST saves a flyer: re-rendered on the server, sample data refused, 6 a minute per IP. |
| `/api/flyers/[id]` | GET | One archived flyer. |

## Security

- **The service-role key never reaches the browser.** `src/lib/env.ts` and `src/lib/supabase.ts` are `server-only` imports.
- **SSRF allowlist.** The renderer only fetches images from these sources:
  - `upload.wikimedia.org`
  - the API-Football media hosts
  - your own Supabase host
  - `data:` URLs

  Fetched images are capped at 6 MB and must be PNG, JPEG or WebP.
- **Validated input.** Every flyer payload goes through a zod schema with a length limit on every field.
- **Server-made images only.** The archive re-renders from JSON, and inline `data:` photos are stripped from the stored JSON.
- **Per-IP rate limits** on rendering, search, uploads and saves.
- **Security headers:** `X-Content-Type-Options: nosniff`, `Referrer-Policy` and `X-Frame-Options: SAMEORIGIN`.

## Design system

The look follows the original GoonerGraphics Studio artifact: dark glass cards over a floodlit gradient, a red top bar, gold labels and condensed display type.

| Role | Typeface | Used for |
|---|---|---|
| Display | **Anton** | Big numbers, names, `ARS v OPP` |
| Headings | **Oswald** 500/600/700 | Labels, kickers, table rows |
| UI | **Inter** 400/600 | Studio interface |
| Data | **JetBrains Mono** 400/700 | Stat values, credits, meta |

| Swatch | Hex | Role |
|---|---|---|
| Arsenal red | `#DB0007` | Top bar, primary actions, home kit |
| Navy | `#063672` | Navy kit, PDF page |
| Gold | `#9C824A` / `#C9A96A` | Labels, rules, gold kit |
| Off-white | `#F4F4F6` | Display type |
| Ground | `#080C18` | Studio background |

## Project layout

```
src/app/                 pages (Studio, /archive, /flyer/[id]) and API routes
src/components/          Studio, PhotoPicker, FlyerActions
src/flyer/               Satori kit, templates, font loading, render
src/lib/                 API-Football client, cache, assembler, Supabase, Commons, schema, archive
supabase/migrations/     SQL: tables, RLS policies, storage buckets
assets/fonts/            static TTFs for the renderer
docs/assets/             README images
```

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and run it. It creates:
   - **Tables:** `api_cache`, `player_assets` and `flyers`, with row level security on.
   - **Storage buckets:** public `flyers` (PNG, 10 MB) and `player-media` (PNG, 5 MB).
3. In **Project Settings → API**, copy the **Project URL** and the **service_role** key into `.env.local`.

## Environment variables

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | For the vault, archive and shared cache | `https://<project>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Same | Server-only. Never commit it. |
| `API_FOOTBALL_KEY` | For live data | From dashboard.api-football.com, or RapidAPI |
| `API_FOOTBALL_PROVIDER` | No | `apisports` (default) or `rapidapi` |
| `ARSENAL_TEAM_ID` | No | `42` |
| `NEXT_PUBLIC_APP_URL` | In production | Used for share links, metadata and the Wikimedia User-Agent |

`.env.example` lists all of them. Every other `.env*` file is git-ignored.

## Deploy

Vercel works out of the box. Import the repo, add the environment variables and deploy. `outputFileTracingIncludes` in `next.config.ts` bundles the renderer's fonts into the `/api/generate` and `/api/flyers` functions.

## What's verified

| ✓ Checked | How |
|---|---|
| Build, lint and type check pass | `npm run build` and `npm run lint` on Next.js 16.5.3 |
| All three templates and all three kits render | `POST /api/generate`, about 0.4 to 1.3 s per render |
| Editing in the Studio re-renders the preview live | Headless Chrome: change a field, the preview updates |
| Advanced JSON apply updates every editor field | Headless Chrome |
| PNG download is 1080 × 1350 | Headless Chrome download |
| A4 PDF is one A4 page | Headless Chrome download, MediaBox 595.28 × 841.89 pt |
| A transparent cutout composites at the foot of the panel | Rendered with a test PNG |

| ⧗ Not yet checked live | Why |
|---|---|
| API-Football live data | Needs your key |
| Supabase vault, archive and shared cache | Needs your project |
| Wikimedia search and in-browser cut-out | The build sandbox couldn't reach Wikimedia |

## Credits & licences

- **Fonts:** Anton, Oswald, Inter and JetBrains Mono, all under the [SIL Open Font License 1.1](https://openfontlicense.org). Static instances are bundled in `assets/fonts/` and `src/app/fonts/`.
- **Player photos:** Wikimedia Commons contributors, under the licence shown with each image. The credit is printed on every flyer that uses one and stored with every vault cutout.
- **Match data:** [API-Football](https://www.api-football.com).

No licence has been chosen for the code yet.

---

<sub>Unofficial fan project for r/Gunners. Not affiliated with or endorsed by Arsenal FC. Club names and crests belong to their owners.</sub>

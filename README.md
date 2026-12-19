# GoonerGraphics Studio

Pick a fixture and a player, hit **Generate flyer**, and get a 1080×1350 matchday graphic for r/Gunners, plus a printable A4 PDF. Every saved flyer lands in a community archive anyone can browse, filter and share.

Built with Next.js (App Router), TypeScript, Supabase, API-Football and Satori.

## What it does

| Piece | How |
| --- | --- |
| **Templates** | `Preview` (player + stats HUD + head-to-head donut), `Spotlight` (one card, every season stat across all competitions), `Matchday` (form, last meetings, rivalry donut, line-ups for both teams, "by the numbers"). Three kits: home red, navy, gold. |
| **Data** | API-Football v3. Every call is cached for 24h in Supabase (`api_cache`) and in memory, so a normal day costs well under 5 of the free plan's 100 requests. Stale data is served if the upstream call fails. |
| **Photos** | Search Wikimedia Commons (CC BY, CC BY-SA, CC0 and public domain only), cut the player out in the browser with `@imgly/background-removal`, then save the cutout to the **Media Vault** (Supabase Storage) so nobody has to clip that player again. Attribution is stored and printed on the flyer. |
| **Render** | Satori via `next/og` at `POST /api/generate`. PNG for socials, jsPDF for the A4 print version, copy-to-clipboard. |
| **Archive** | `/archive` with opponent, season and player filters, PNG download and copy-link. Each flyer has a share page at `/flyer/<id>` with Open Graph tags. |

Without any keys the app still runs on clearly marked **SAMPLE DATA** placeholders so you can try the editor.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in the keys below
npm run dev
```

### 1. Supabase

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste `supabase/migrations/0001_init.sql` and run it. That creates the `api_cache`, `player_assets` and `flyers` tables (row level security on, public read only) and the public `flyers` and `player-media` storage buckets. With the Supabase CLI you can run `supabase db push` instead.
3. From **Project Settings → API**, copy the project URL into `NEXT_PUBLIC_SUPABASE_URL` and the `service_role` key into `SUPABASE_SERVICE_ROLE_KEY`.

The service-role key is only ever read on the server (`src/lib/env.ts` is `server-only`). All writes go through the API routes; the browser never talks to Supabase directly.

### 2. API-Football

Get a key from dashboard.api-football.com (`API_FOOTBALL_PROVIDER=apisports`) or RapidAPI (`API_FOOTBALL_PROVIDER=rapidapi`) and put it in `API_FOOTBALL_KEY`. Arsenal is team `42`.

Heads up: the free plan only covers some seasons. If the current season isn't on your plan, the API answers with an error, the Studio shows it as a warning, and the affected block keeps its placeholder instead of inventing numbers.

### 3. Deploy

Vercel works out of the box. Set the same env vars there and set `NEXT_PUBLIC_APP_URL` to the production URL (it's used for share links, metadata and the Wikimedia User-Agent).

## Seeding the Media Vault

1. Studio → pick a player → **Photo → Wikimedia**, search, pick a shot.
2. **Cut out player**. The background-removal model downloads on first use and runs entirely in the browser.
3. **Save cutout to vault**. Next time anyone picks that player, the cutout is one click away under **Vault**.

You can also upload your own photo under **Upload** and either cut it out or use it full-frame. Add a credit line so it prints on the flyer.

## API

| Route | Method | Notes |
| --- | --- | --- |
| `/api/status` | GET | Which integrations are configured. |
| `/api/fixtures/next` | GET | Next 5 Arsenal fixtures, cache first, refreshed after 24h. |
| `/api/squad` | GET | Current squad. |
| `/api/flyer-data` | GET | `template`, `fixtureId`, `playerId` → assembled flyer JSON plus warnings. |
| `/api/generate` | POST | Flyer JSON → PNG. Validated with zod, rate limited. |
| `/api/photos/search` | GET | `q` → Commons images with licence and author. |
| `/api/vault` | GET / POST | List or upload player cutouts (PNG, max 5 MB). |
| `/api/flyers` | GET / POST | List the archive, or save a flyer. The server re-renders the PNG itself, so only server-made images are stored. |
| `/api/flyers/[id]` | GET | One archived flyer. |

## Project layout

```
src/app            pages (Studio, /archive, /flyer/[id]) and API routes
src/components     Studio editor, PhotoPicker, FlyerActions
src/flyer          Satori templates, design kit, font loading, render
src/lib            API-Football client, cache, Supabase, Commons, schema, archive
supabase/          SQL migration
assets/fonts       static TTFs used by the renderer
```

## Credits and licences

- Fonts: Anton, Oswald, Inter and JetBrains Mono, all under the SIL Open Font License 1.1. Static instances are bundled in `assets/fonts` and `src/app/fonts`.
- Player photos come from Wikimedia Commons contributors under the licence shown with each image. The credit line is printed on every flyer that uses one.
- Match data from API-Football.

Unofficial fan project. Not affiliated with or endorsed by Arsenal FC. Club names and crests belong to their owners.

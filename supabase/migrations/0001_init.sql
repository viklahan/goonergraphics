-- GoonerGraphics schema. Run in the Supabase SQL editor or with `supabase db push`.
-- All writes go through the Next.js server with the service-role key; the public can only read.

-- 1. API-Football response cache (keeps usage to a handful of calls per day)
create table if not exists public.api_cache (
  key         text primary key,
  payload     jsonb not null,
  fetched_at  timestamptz not null default now()
);

-- 2. Media Vault: transparent player cutouts with Creative Commons attribution
create table if not exists public.player_assets (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  player_name    text not null,
  player_slug    text not null,
  api_player_id  integer,
  storage_path   text not null unique,
  public_url     text not null,
  attribution    text not null default '',
  license        text not null default '',
  source_url     text
);
create index if not exists player_assets_slug_idx on public.player_assets (player_slug);

-- 3. Community matchday archive
create table if not exists public.flyers (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  template     text not null check (template in ('preview','spotlight','matchday')),
  title        text not null,
  opponent     text not null default '',
  season       text not null default '',
  player_name  text not null default '',
  competition  text not null default '',
  image_path   text not null,
  image_url    text not null,
  data         jsonb not null
);
create index if not exists flyers_created_idx on public.flyers (created_at desc);
create index if not exists flyers_filters_idx on public.flyers (opponent, season, player_name);

-- Row level security: public read for vault + archive, no public writes, cache is server-only.
alter table public.api_cache     enable row level security;
alter table public.player_assets enable row level security;
alter table public.flyers        enable row level security;

drop policy if exists "public read assets" on public.player_assets;
create policy "public read assets" on public.player_assets for select using (true);
drop policy if exists "public read flyers" on public.flyers;
create policy "public read flyers" on public.flyers for select using (true);

-- Storage buckets (public read; uploads only via the service role)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('flyers',       'flyers',       true, 10485760, array['image/png']),
  ('player-media', 'player-media', true,  5242880, array['image/png'])
on conflict (id) do nothing;

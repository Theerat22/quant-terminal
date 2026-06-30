-- Quant Terminal — Supabase schema
-- Run in the Supabase SQL editor. Assumes auth.users (built-in).

-- 1) Per-user saved dashboard layouts (the drag/drop grid state)
create table if not exists public.dashboard_layouts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null default 'My Dashboard',
  -- react-grid-layout state + which widget lives in each cell
  layout      jsonb not null default '[]'::jsonb,
  widgets     jsonb not null default '[]'::jsonb,
  is_default  boolean not null default true,
  updated_at  timestamptz not null default now()
);

-- 2) Per-user watchlist symbols
create table if not exists public.watchlist_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  symbol     text not null,
  sort_order int  not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, symbol)
);

-- 3) Optional: encrypted-at-rest Webull credentials per user.
--    Prefer a single shared server key in env for a personal app; use this
--    table only if you support multiple end-users with their own brokerage keys.
create table if not exists public.broker_credentials (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  account_id     text,
  -- store ciphertext only; encrypt/decrypt server-side with a KMS / pgsodium
  app_key_enc    text,
  app_secret_enc text,
  token_enc      text,
  updated_at     timestamptz not null default now()
);

-- Row Level Security
alter table public.dashboard_layouts  enable row level security;
alter table public.watchlist_items    enable row level security;
alter table public.broker_credentials enable row level security;

create policy "own layouts"  on public.dashboard_layouts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own watchlist" on public.watchlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own creds"     on public.broker_credentials
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists idx_layouts_user   on public.dashboard_layouts (user_id);
create index if not exists idx_watchlist_user on public.watchlist_items (user_id, sort_order);

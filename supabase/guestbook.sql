-- Guestbook table for the portfolio. Run once in Supabase: SQL Editor → New query → Run.

create table if not exists public.guestbook (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 40),
  message     text not null default '' check (char_length(message) <= 120),
  -- Sanitised signature: { "w": int, "h": int, "p": [path d...], "c": [[cx, cy, r]...] }
  signature   jsonb,
  -- SHA-256 of visitor IP + salt, used only for rate limiting. Never the raw IP.
  ip_hash     text not null,
  -- Set to false in the Table Editor to hide an entry from the site.
  approved    boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists guestbook_created_at_idx on public.guestbook (created_at desc);
create index if not exists guestbook_ip_hash_idx on public.guestbook (ip_hash, created_at desc);

-- Lock the table down: no policies means the public anon key can neither read
-- nor write. Only the site's server (service-role key) talks to it, through
-- /api/guestbook, which validates every entry.
alter table public.guestbook enable row level security;

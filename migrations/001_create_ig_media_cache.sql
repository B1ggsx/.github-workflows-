-- Migration: Create ig_media_cache table for Instagram media caching
-- Safe to run multiple times (IF NOT EXISTS guards)

create table if not exists public.ig_media_cache (
  id text primary key,
  media_type text,
  media_url text,
  thumbnail_url text,
  permalink text,
  caption text,
  timestamp timestamptz
);

-- Helpful index for time-ordered queries
create index if not exists idx_ig_media_cache_timestamp on public.ig_media_cache (timestamp desc);

-- Optional: index for media_type filtering
create index if not exists idx_ig_media_cache_media_type on public.ig_media_cache (media_type);

-- Optional: RLS (adjust as needed); disable by default for service role access
alter table public.ig_media_cache disable row level security;
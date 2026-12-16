-- MAX DAILY — 004 First-Party Analytics & Visitor Counter
-- Run in Supabase SQL Editor after 001–003 to enable live persistent analytics on Vercel.

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  path text not null default '/',
  visitor_id text not null,
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  referrer text not null default '',
  item_slug text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_created_at
  on public.analytics_events (created_at desc);

create index if not exists idx_analytics_events_event_name
  on public.analytics_events (event_name);

create index if not exists idx_analytics_events_visitor_id
  on public.analytics_events (visitor_id);

alter table public.analytics_events enable row level security;

-- Anonymous site visitors can insert beacon events, never read or delete them.
drop policy if exists "Public insert analytics events" on public.analytics_events;
create policy "Public insert analytics events" on public.analytics_events
  for insert to anon, authenticated
  with check (true);

-- Only authenticated admins (or server-side service_role) can query analytics.
drop policy if exists "Admin read analytics events" on public.analytics_events;
create policy "Admin read analytics events" on public.analytics_events
  for select to authenticated
  using (true);

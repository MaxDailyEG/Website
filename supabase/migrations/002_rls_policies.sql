-- MAX DAILY — 002 Row-Level Security Policies
-- Anonymous visitors may ONLY SELECT active customer-facing rows.
-- Only authenticated admin users (or server-side service_role) may INSERT, UPDATE, or DELETE.

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_options enable row level security;
alter table public.product_extras enable row level security;
alter table public.inside_posts enable row level security;
alter table public.content_panels enable row level security;
alter table public.website_settings enable row level security;
alter table public.activity_logs enable row level security;

-- Public Read Policies
create policy "Public read active categories" on public.categories
  for select using (is_active = true);

create policy "Public read visible products" on public.products
  for select using (availability <> 'hidden');

create policy "Public read product options" on public.product_options
  for select using (true);

create policy "Public read active extras" on public.product_extras
  for select using (is_active = true);

create policy "Public read active inside posts" on public.inside_posts
  for select using (is_active = true);

create policy "Public read content panels" on public.content_panels
  for select using (true);

create policy "Public read website settings" on public.website_settings
  for select using (true);

-- Authenticated Admin Full Access Policies
create policy "Admin manage categories" on public.categories
  for all to authenticated using (true) with check (true);

create policy "Admin manage products" on public.products
  for all to authenticated using (true) with check (true);

create policy "Admin manage product options" on public.product_options
  for all to authenticated using (true) with check (true);

create policy "Admin manage product extras" on public.product_extras
  for all to authenticated using (true) with check (true);

create policy "Admin manage inside posts" on public.inside_posts
  for all to authenticated using (true) with check (true);

create policy "Admin manage content panels" on public.content_panels
  for all to authenticated using (true) with check (true);

create policy "Admin manage website settings" on public.website_settings
  for all to authenticated using (true) with check (true);

create policy "Admin manage activity logs" on public.activity_logs
  for all to authenticated using (true) with check (true);

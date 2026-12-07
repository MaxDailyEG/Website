-- MAX DAILY — 001 Initial PostgreSQL Schema
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.categories (
  id text primary key,
  name text not null,
  name_ar text,
  slug text not null unique,
  menu_type text not null check (menu_type in ('breakfast', 'drinks')),
  description text not null default '',
  image_url text not null default '',
  icon_slug text not null default 'cat-hot-drinks',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_menu_sort on public.categories(menu_type, sort_order);

create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create table if not exists public.products (
  id text primary key,
  category_id text not null references public.categories(id) on delete restrict,
  name text not null,
  name_ar text,
  slug text not null unique,
  description text not null default '',
  subtitle_note text,
  price numeric(10, 2) not null check (price >= 0),
  secondary_price numeric(10, 2) check (secondary_price is null or secondary_price >= 0),
  price_label text,
  currency text not null default 'EGP',
  image_url text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  ingredients jsonb not null default '[]'::jsonb,
  allergens jsonb not null default '[]'::jsonb,
  availability text not null default 'available' check (availability in ('available', 'sold_out', 'hidden')),
  is_featured boolean not null default false,
  badge text,
  sort_order integer not null default 0,
  requires_verification boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category_sort on public.products(category_id, sort_order);
create index if not exists idx_products_slug on public.products(slug);

create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create table if not exists public.product_options (
  id text primary key,
  product_id text not null references public.products(id) on delete cascade,
  name text not null,
  option_type text not null check (option_type in ('size', 'temperature', 'flavor', 'chocolate', 'milk', 'note')),
  price_adjustment numeric(10, 2),
  explicit_price numeric(10, 2),
  is_required boolean not null default false,
  sort_order integer not null default 0
);

create index if not exists idx_product_options_product on public.product_options(product_id, sort_order);

create table if not exists public.product_extras (
  id text primary key,
  name text not null,
  category_group text not null default 'topping',
  applicable_to text not null default 'drinks' check (applicable_to in ('breakfast', 'drinks')),
  price numeric(10, 2) check (price is null or price >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.inside_posts (
  id text primary key,
  title text not null,
  tag text not null default 'News',
  caption text not null default '',
  image_url text not null,
  published_at text not null default '',
  cta_label text,
  cta_href text,
  is_pinned boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inside_posts_sort on public.inside_posts(is_pinned desc, sort_order asc);

create trigger trg_inside_posts_updated_at
before update on public.inside_posts
for each row execute function public.set_updated_at();

create table if not exists public.content_panels (
  id text primary key check (id in ('brand_story', 'coffee_experience')),
  eyebrow text not null default '',
  title text not null,
  quote text not null default '',
  body text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  image_url text not null default '',
  cta_label text not null default '',
  cta_href text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id text primary key,
  action text not null,
  entity_type text not null,
  entity_name text not null,
  created_at timestamptz not null default now()
);

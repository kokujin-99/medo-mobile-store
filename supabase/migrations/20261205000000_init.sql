-- MeDo Mobile Store — initial schema.
-- Security model:
--   * RLS is enabled on every table.
--   * anon/authenticated may only SELECT published catalogue data (categories, published products
--     and their images, active branches, site settings). Nothing else is readable or writable.
--   * All writes go through the Nuxt server using the service-role key after the admin session is
--     verified server-side. The service-role key never reaches the browser.

create extension if not exists pg_trgm with schema extensions;

-- ---------------------------------------------------------------- helpers
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- categories
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{1,48}$'),
  name_en     text not null check (char_length(name_en) between 1 and 80),
  name_ar     text not null check (char_length(name_ar) between 1 and 80),
  icon        text not null default 'phone' check (icon in ('phone','apple','keypad','head','plug','cable','watch','tablet','case','chip')),
  group_key   text not null default 'acc' check (group_key in ('phones','acc')),
  sort        int  not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger categories_touch before update on public.categories for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- products
create table public.products (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]{1,96}$'),
  sku             text unique check (sku is null or sku ~ '^[A-Za-z0-9-]{1,32}$'),
  category_id     uuid not null references public.categories(id) on delete restrict,
  brand           text not null default '' check (char_length(brand) <= 60),
  name_en         text not null check (char_length(name_en) between 1 and 160),
  name_ar         text not null check (char_length(name_ar) between 1 and 160),
  description_en  text not null default '' check (char_length(description_en) <= 4000),
  description_ar  text not null default '' check (char_length(description_ar) <= 4000),
  specs           text not null default '' check (char_length(specs) <= 200),
  storage         text not null default '' check (char_length(storage) <= 40),
  condition       text not null default 'new' check (condition in ('new','used','refurbished')),
  price           numeric(12,2) check (price is null or price >= 0),
  compare_at      numeric(12,2) check (compare_at is null or compare_at >= 0),
  price_verified  boolean not null default false,
  stock_status    text not null default 'ask' check (stock_status in ('in_stock','low','out','ask')),
  featured        boolean not null default false,
  published       boolean not null default true,
  sort            int not null default 0,
  views           bigint not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index products_category_idx on public.products (category_id) where published;
create index products_featured_idx on public.products (featured) where published;
create index products_brand_idx on public.products (brand);
create index products_search_idx on public.products using gin ((name_en || ' ' || name_ar || ' ' || brand || ' ' || specs) extensions.gin_trgm_ops);
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  -- either a storage object path inside the product-images bucket, or a bundled asset ("/img/x.webp")
  path        text not null check (path ~ '^(/img/[a-z0-9-]{1,48}\.webp|[a-f0-9-]{36}/[a-f0-9-]{36}\.webp)$'),
  width       int  not null default 800 check (width between 1 and 8000),
  height      int  not null default 800 check (height between 1 and 8000),
  position    int  not null default 0,
  created_at  timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, position);

-- ---------------------------------------------------------------- branches
create table public.branches (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{1,48}$'),
  name_en     text not null check (char_length(name_en) between 1 and 80),
  name_ar     text not null check (char_length(name_ar) between 1 and 80),
  address_en  text not null default '' check (char_length(address_en) <= 200),
  address_ar  text not null default '' check (char_length(address_ar) <= 200),
  hours_en    text not null default '' check (char_length(hours_en) <= 120),
  hours_ar    text not null default '' check (char_length(hours_ar) <= 120),
  phone       text not null check (phone ~ '^[0-9]{11,15}$'),
  map_query   text not null default '' check (char_length(map_query) <= 120),
  active      boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger branches_touch before update on public.branches for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- settings (single row)
create table public.site_settings (
  id              int primary key default 1 check (id = 1),
  store_name      text not null default 'MeDo Mobile Store' check (char_length(store_name) <= 80),
  whatsapp        text not null check (whatsapp ~ '^[0-9]{11,15}$'),
  email           text check (email is null or email ~ '^[^@\s]{1,64}@[^@\s]{1,190}$'),
  city_en         text not null default '6th of October City, Egypt',
  city_ar         text not null default 'مدينة 6 أكتوبر، مصر',
  announcement_en text not null default '' check (char_length(announcement_en) <= 160),
  announcement_ar text not null default '' check (char_length(announcement_ar) <= 160),
  facebook        text check (facebook is null or facebook ~ '^https://(www\.|m\.)?facebook\.com/'),
  instagram       text check (instagram is null or instagram ~ '^https://(www\.)?instagram\.com/'),
  tiktok          text check (tiktok is null or tiktok ~ '^https://(www\.)?tiktok\.com/'),
  updated_at      timestamptz not null default now()
);
create trigger settings_touch before update on public.site_settings for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- inquiries (leads)
create table public.inquiries (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('product','repair','general')),
  method      text check (method in ('ask','visit','delivery','store','pickup')),
  status      text not null default 'new' check (status in ('new','contacted','closed','spam')),
  branch_id   uuid references public.branches(id) on delete set null,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null default '' check (char_length(name) <= 120),
  phone       text not null default '' check (char_length(phone) <= 20),
  details     jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 4096),
  locale      text not null default 'en' check (locale in ('en','ar')),
  admin_note  text not null default '' check (char_length(admin_note) <= 1000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index inquiries_status_idx on public.inquiries (status, created_at desc);
create trigger inquiries_touch before update on public.inquiries for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- admins + audit
create table public.admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  role        text not null default 'editor' check (role in ('owner','editor')),
  created_at  timestamptz not null default now()
);

create table public.audit_log (
  id          bigint generated always as identity primary key,
  actor       uuid references auth.users(id) on delete set null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  meta        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

-- ---------------------------------------------------------------- keep-alive heartbeat
-- Written by the scheduled /api/cron/keepalive job so the free-tier project registers activity.
create table public.keepalive (
  id         int primary key default 1 check (id = 1),
  pinged_at  timestamptz not null default now(),
  pings      bigint not null default 0
);
insert into public.keepalive (id) values (1);

-- ---------------------------------------------------------------- view counter (rate-safe, published only)
create or replace function public.bump_product_view(p_slug text) returns void
language sql security definer set search_path = '' as $$
  update public.products set views = views + 1 where slug = p_slug and published;
$$;
revoke all on function public.bump_product_view(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- RLS
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.branches       enable row level security;
alter table public.site_settings  enable row level security;
alter table public.inquiries      enable row level security;
alter table public.admins         enable row level security;
alter table public.audit_log      enable row level security;
alter table public.keepalive      enable row level security;

-- defence in depth: the public roles never write, whatever policies exist
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
revoke all on public.inquiries, public.admins, public.audit_log, public.keepalive from anon, authenticated;
grant select on public.categories, public.products, public.product_images, public.branches, public.site_settings to anon, authenticated;
grant all on all tables in schema public to service_role;
grant execute on function public.bump_product_view(text) to service_role;

create policy "public read categories" on public.categories for select to anon, authenticated using (true);
create policy "public read products"   on public.products   for select to anon, authenticated using (published);
create policy "public read images"     on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.published));
create policy "public read branches"   on public.branches   for select to anon, authenticated using (active);
create policy "public read settings"   on public.site_settings for select to anon, authenticated using (true);
-- inquiries, admins, audit_log, keepalive: no policies => no access for anon/authenticated.

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 3145728, array['image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
-- No storage.objects policies for anon/authenticated: only the service role (server) can write.

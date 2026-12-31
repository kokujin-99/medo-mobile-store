-- LEGACY / DO NOT RUN AGAINST THE CONNECTED PRODUCTION PROJECT
-- This starter schema predates the live database and does not match its UUID/category_id/published/product_images model.
-- The live project already has populated tables, RLS policies, storage, and admin roles. Use reviewed migrations only.

-- MeDo Mobile Store: run this entire script in Supabase SQL Editor.
-- Admin access is restricted to medomobilestore@gmail.com.
create extension if not exists pgcrypto;

create table if not exists public.products (
 id text primary key check (id ~ '^[a-z0-9-]{1,32}$'), category text not null, name_en text not null, name_ar text not null, brand text not null default '', specs text not null default '', price numeric(12,2), stock integer check (stock is null or stock >= 0), featured boolean not null default false, active boolean not null default true, image_url text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.branches (
 id text primary key check (id ~ '^[a-z0-9-]{1,32}$'), name_en text not null, name_ar text not null, phone text not null check (phone ~ '^[0-9]{11,15}$'), address text, map_query text, sort_order integer not null default 0, active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.offers (
 id text primary key check (id ~ '^[a-z0-9-]{1,32}$'), title_en text not null, title_ar text not null, description_en text not null default '', description_ar text not null default '', discount_text text not null default '', starts_at date, ends_at date, active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

alter table public.products enable row level security;
alter table public.branches enable row level security;
alter table public.offers enable row level security;
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select to anon, authenticated using (active = true);
drop policy if exists "Admin manages products" on public.products;
create policy "Admin manages products" on public.products for all to authenticated using ((auth.jwt() ->> 'email') = 'medomobilestore@gmail.com') with check ((auth.jwt() ->> 'email') = 'medomobilestore@gmail.com');
drop policy if exists "Public can read active branches" on public.branches;
create policy "Public can read active branches" on public.branches for select to anon, authenticated using (active = true);
drop policy if exists "Admin manages branches" on public.branches;
create policy "Admin manages branches" on public.branches for all to authenticated using ((auth.jwt() ->> 'email') = 'medomobilestore@gmail.com') with check ((auth.jwt() ->> 'email') = 'medomobilestore@gmail.com');
drop policy if exists "Public can read active offers" on public.offers;
create policy "Public can read active offers" on public.offers for select to anon, authenticated using (active = true);
drop policy if exists "Admin manages offers" on public.offers;
create policy "Admin manages offers" on public.offers for all to authenticated using ((auth.jwt() ->> 'email') = 'medomobilestore@gmail.com') with check ((auth.jwt() ->> 'email') = 'medomobilestore@gmail.com');

insert into public.branches (id,name_en,name_ar,phone,address,map_query,sort_order,active) values
('wadi','Wadi El Molouk Center','وادي الملوك سنتر','201153115581',null,'29.9420328,30.9186162',1,true),
('zahra','Zahra October','زهرة أكتوبر','201114427333',null,'29.8864255,30.906723',2,true)
on conflict (id) do nothing;

-- Seed the current catalogue. Prices remain unconfirmed (NULL).
insert into public.products (id,category,name_en,name_ar,brand,specs,featured,price,active) values
('chg-03','chargers','20W USB-C Power Adapter with Lightning Cable','شاحن 20W USB-C مع كابل لايتنج','Other','20W · USB-C to Lightning',false,null,true),
('chg-04','chargers','USB-C Power Adapter with Lightning Cable','شاحن USB-C مع كابل لايتنج','Other','USB-C to Lightning',false,null,true),
('chg-05','chargers','Momax ONEPLUG 30W GaN Mini USB-C Charger','شاحن Momax ONEPLUG صغير 30W GaN منفذ USB-C','Momax','30W GaN · USB-C',false,null,true),
('chg-06','chargers','SENDEM OC91 Quick Charger PD 45W','شاحن سريع SENDEM OC91 بقدرة PD 45W','SENDEM','PD 45W · dual output',false,null,true),
('chg-07','chargers','Dual Port Car Charger Set SZ08T (Pink)','طقم شاحن سيارة بمنفذين SZ08T (وردي)','Other','2.4A · 12W · cable included',false,null,true),
('chg-08','chargers','Dual Port Car Charger Set SZ08V (Blue)','طقم شاحن سيارة بمنفذين SZ08V (أزرق)','Other','2.4A · 12W · cable included',false,null,true),
('chg-10','chargers','SENDEM D16 Dual Port (A+C) Car Charger PD 30W','شاحن سيارة SENDEM D16 (USB-A + USB-C) بقدرة PD 30W','SENDEM','PD 30W · USB-A + USB-C',true,null,true),
('chg-11','chargers','SENDEM D18 Car Fast Charger PD 30W','شاحن سيارة سريع SENDEM D18 بقدرة PD 30W','SENDEM','PD 30W',false,null,true),
('chg-12','chargers','XO Small PD Car Charger 30W','شاحن سيارة XO صغير بقدرة PD 30W','XO','PD 30W',false,null,true),
('chg-13','chargers','SENDEM Car Charger 3.4A','شاحن سيارة SENDEM 3.4A','SENDEM','3.4A · dual USB',false,null,true),
('chg-14','chargers','XO Home Quick Charger 20W','شاحن حائط سريع XO بقدرة 20W','XO','20W',false,null,true),
('chg-15','chargers','ORV Smart Charger ORV-CH17 (2 USB)','شاحن ORV Smart (ORV-CH17) بمنفذين USB','ORV','2.4A · 2 USB',false,null,true),
('chg-16','chargers','Sky Dolphin DC01V USB Fast Charger Travel Kit','طقم شاحن Sky Dolphin DC01V سريع 2.4A','Sky Dolphin','2.4A · USB to Micro cable',false,null,true),
('chg-17','chargers','XOOXI USB Smart Charger Kit 2.1A','طقم شاحن XOOXI USB Smart بقدرة 2.1A','XOOXI','2.1A · cable included',false,null,true),
('chg-20','chargers','FC FC-S6 Eco Charger with Cable','شاحن FC-S6 Eco مع كابل','FC','cable included',false,null,true),
('chg-21','chargers','SENDEM 18W Fast Charger Kit (QC 3.0)','طقم شاحن SENDEM سريع 18W (QC 3.0)','SENDEM','18W · QC 3.0 · cable included',false,null,true),
('chg-22','chargers','SENDEM Quick Charger 3.4A','شاحن SENDEM سريع 3.4A','SENDEM','3.4A',false,null,true),
('chg-23','chargers','SENDEM 18W Fast Charger Kit (QC 3.0) – Style 2','طقم شاحن SENDEM سريع 18W (QC 3.0) – طراز 2','SENDEM','18W · QC 3.0 · cable included',false,null,true),
('chg-24','chargers','SENDEM PD 20W Super Charger Kit','طقم شاحن SENDEM سوبر PD 20W','SENDEM','PD 20W · cable included',false,null,true),
('chg-25','chargers','FC 25W Smart Charger (Type-C to Type-C)','شاحن FC ذكي 25W (Type-C إلى Type-C)','FC','25W · cable 1 m',false,null,true),
('chg-26','chargers','Samsung 25W PD Adapter with USB-C Cable','شاحن سامسونج 25W PD مع كابل USB-C','Samsung','25W PD · USB-C cable',true,null,true),
('chg-27','chargers','Samsung Travel Adapter with USB-C Cable','شاحن سفر سامسونج مع كابل USB-C','Samsung','USB-C · cable included',false,null,true),
('chg-28','chargers','Infinix 20W GaN Fast Charger','شاحن إنفينكس GaN سريع 20W','Infinix','20W GaN',false,null,true),
('chg-29','chargers','Xiaomi 120W Power Adapter Suit','شاحن شاومي 120W مع كابل','Xiaomi','120W · cable included',false,null,true),
('chg-30','chargers','Samsung 25W PD Adapter (USB-C)','شاحن سامسونج 25W PD (USB-C)','Samsung','25W PD',false,null,true),
('chg-31','chargers','Samsung 25W Power Adapter (White)','شاحن سامسونج 25W (أبيض)','Samsung','25W',false,null,true),
('chg-32','chargers','Samsung 25W PD Adapter (Black)','شاحن سامسونج 25W PD (أسود)','Samsung','25W PD · USB-C',false,null,true),
('chg-33','chargers','FC 25W Smart Charger (White)','شاحن FC ذكي 25W (أبيض)','FC','25W · cable 1 m',false,null,true),
('cab-35','accessories','Infinix 60W Braided Fast Charging Cable','كابل إنفينكس 60W مجدول','Infinix','60W · braided',false,null,true),
('chg-36','chargers','Infinix 20W GaN Fast Charger Set','طقم شاحن إنفينكس GaN سريع 20W','Infinix','20W GaN · cable included',true,null,true),
('chg-37','chargers','Samsung 45W Travel Adapter with USB-C Cable','شاحن سفر سامسونج 45W مع كابل USB-C','Samsung','45W · 5A USB-C cable',false,null,true),
('cab-38','accessories','SENDEM 120W Fast Charging Cable 1 m (Purple)','كابل SENDEM سريع 120W طول 1 متر (بنفسجي)','SENDEM','120W · 1 m',false,null,true),
('cab-39','accessories','SENDEM Sharp 2-in-1 120W Cable (Grey)','كابل SENDEM Sharp 2 في 1 بقدرة 120W (رمادي)','SENDEM','120W · 2-in-1',false,null,true),
('cab-40','accessories','SENDEM Sharp 2-in-1 120W Cable (Black)','كابل SENDEM Sharp 2 في 1 بقدرة 120W (أسود)','SENDEM','120W · 2-in-1',false,null,true),
('cab-41','accessories','SENDEM 120W Fast Charging Cable 1 m (Grey)','كابل SENDEM سريع 120W طول 1 متر (رمادي)','SENDEM','120W · 1 m',false,null,true),
('cab-42','accessories','SENDEM Ice Crystal Series 120W Cable (Blue)','كابل SENDEM Ice Crystal بقدرة 120W (أزرق)','SENDEM','120W',false,null,true),
('cab-43','accessories','SENDEM Ice Crystal Series 120W Cable (White)','كابل SENDEM Ice Crystal بقدرة 120W (أبيض)','SENDEM','120W',false,null,true),
('cab-44','accessories','SENDEM T18 120W Fast Charging Cable 1 m (Blue)','كابل SENDEM T18 سريع 120W طول 1 متر (أزرق)','SENDEM','120W · 1 m · Type-C',false,null,true),
('cab-45','accessories','SENDEM 120W Fast Charging Cable 1 m (White)','كابل SENDEM سريع 120W طول 1 متر (أبيض)','SENDEM','120W · 1 m',false,null,true),
('cab-46','accessories','Charging Data Cable 2.4A S58T (Type-C)','كابل شحن وداتا 2.4A موديل S58T (Type-C)','Other','2.4A · Type-C',false,null,true),
('cab-47','accessories','Charging Data Cable 2.4A S58T (Type-C, Black)','كابل شحن وداتا 2.4A موديل S58T (Type-C، أسود)','Other','2.4A · Type-C',false,null,true),
('cab-48','accessories','Charging Data Cable 2.4A S58L (Lightning)','كابل شحن وداتا 2.4A موديل S58L (لايتنج)','Other','2.4A · Lightning',false,null,true),
('cab-49','accessories','Charging Data Cable 2.4A S58V (Micro USB)','كابل شحن وداتا 2.4A موديل S58V (Micro USB)','Other','2.4A · Micro USB',false,null,true),
('cab-51','accessories','SENDEM M53 Weave Data Cable PD 30W','كابل SENDEM M53 Weave بقدرة PD 30W','SENDEM','PD 30W · 3A',false,null,true),
('cab-52','accessories','SENDEM TD-1M PD 30W Fast Data Cable (Type-C to Lightning)','كابل SENDEM TD-1M سريع PD 30W (Type-C إلى لايتنج)','SENDEM','PD 30W · 1 m',false,null,true),
('cab-53','accessories','SENDEM TB-1M 60W Fast Data Cable (Type-C to Type-C)','كابل SENDEM TB-1M سريع 60W (Type-C إلى Type-C)','SENDEM','60W · 1 m',false,null,true),
('cab-54','accessories','FC FC-N1 6A Nylon Cable (USB to Type-C)','كابل FC-N1 نايلون 6A (USB إلى Type-C)','FC','6A · 1 m',true,null,true),
('cab-55','accessories','FC FC-N1 60W Cable (Type-C to Type-C)','كابل FC-N1 60W (Type-C إلى Type-C)','FC','60W · 1 m',false,null,true),
('cab-56','accessories','FC FC-N1 27W Cable (Type-C to iPhone)','كابل FC-N1 27W (Type-C إلى آيفون)','FC','27W · 1 m',false,null,true),
('cab-57','accessories','FC FC-N1 6A Cable (USB to Micro)','كابل FC-N1 6A (USB إلى Micro)','FC','6A · 1 m',false,null,true)
on conflict (id) do nothing;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "Admin uploads product images" on storage.objects;
create policy "Admin uploads product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'medomobilestore@gmail.com');
drop policy if exists "Admin updates product images" on storage.objects;
create policy "Admin updates product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'medomobilestore@gmail.com') with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'medomobilestore@gmail.com');
drop policy if exists "Admin deletes product images" on storage.objects;
create policy "Admin deletes product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'medomobilestore@gmail.com');

-- Auth: create/invite the admin user medomobilestore@gmail.com in Authentication > Users.
-- Then open /admin.html and sign in with that user's password.

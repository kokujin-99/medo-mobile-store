-- MeDo store admin authorization policies.
-- Admin access is tied to auth.uid() in public.admins; browser clients never use service_role.
-- Public SELECT policies already exist on the storefront-readable tables and are intentionally preserved.
do $$
declare t text;
begin
  foreach t in array array['products','categories','product_images','branches','site_settings','homepage_hero','inquiries'] loop
    execute format('drop policy if exists %I on public.%I', 'MeDo admins manage ' || t, t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in (''owner'',''editor'')))',
      'MeDo admin insert ' || t, t
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in (''owner'',''editor''))) with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in (''owner'',''editor'')))',
      'MeDo admin update ' || t, t
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in (''owner'',''editor'')))',
      'MeDo admin delete ' || t, t
    );
  end loop;
end $$;
drop policy if exists "Admin manages hero" on public.homepage_hero;
create policy "MeDo admin read inquiries" on public.inquiries for select to authenticated
using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in ('owner','editor')));
drop policy if exists "MeDo admins manage store images" on storage.objects;
create policy "MeDo admins manage store images" on storage.objects for all to authenticated
using (bucket_id in ('product-images','homepage-images') and exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in ('owner','editor')))
with check (bucket_id in ('product-images','homepage-images') and exists (select 1 from public.admins a where a.user_id = (select auth.uid()) and a.role in ('owner','editor')));

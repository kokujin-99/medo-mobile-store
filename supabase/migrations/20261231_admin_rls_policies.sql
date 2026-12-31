-- MeDo admin access policies
-- Admin privileges are bound to the authenticated user's UUID in public.admins.
-- No service-role key is used by the browser.
do $$
declare t text;
begin
  foreach t in array array['products','categories','product_images','branches','site_settings','homepage_hero','inquiries'] loop
    execute format('drop policy if exists "MeDo admins manage %I" on public.%I', t, t);
    execute format(
      'create policy "MeDo admins manage %I" on public.%I for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role in (''owner'',''editor''))) with check (exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role in (''owner'',''editor'')))',
      t, t
    );
  end loop;
end $$;

-- Replace the legacy email-only homepage upload rule with the UUID allowlist.
drop policy if exists "Admin uploads homepage images" on storage.objects;
create policy "MeDo admins manage store images"
on storage.objects for all to authenticated
using (
  bucket_id in ('product-images','homepage-images')
  and exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role in ('owner','editor'))
)
with check (
  bucket_id in ('product-images','homepage-images')
  and exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role in ('owner','editor'))
);

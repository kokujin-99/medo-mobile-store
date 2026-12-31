-- Allow authenticated MeDo admins to view the complete catalogue and branch list.
-- Public read policies remain restricted to published products, visible images and active branches.
-- This migration intentionally does not widen anonymous access.

drop policy if exists "MeDo admin read products" on public.products;
create policy "MeDo admin read products"
on public.products
for select
to authenticated
using (
  exists (
    select 1
    from public.admins a
    where a.user_id = (select auth.uid())
      and a.role in ('owner', 'editor')
  )
);

drop policy if exists "MeDo admin read product_images" on public.product_images;
create policy "MeDo admin read product_images"
on public.product_images
for select
to authenticated
using (
  exists (
    select 1
    from public.admins a
    where a.user_id = (select auth.uid())
      and a.role in ('owner', 'editor')
  )
);

drop policy if exists "MeDo admin read branches" on public.branches;
create policy "MeDo admin read branches"
on public.branches
for select
to authenticated
using (
  exists (
    select 1
    from public.admins a
    where a.user_id = (select auth.uid())
      and a.role in ('owner', 'editor')
  )
);

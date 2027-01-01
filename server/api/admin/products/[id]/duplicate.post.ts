export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const db = useServiceDb();
  const { data: src, error } = await db.from("products").select("*").eq("id", id).maybeSingle();
  if (error) dbFail(error, "Duplicate");
  if (!src) throw createError({ statusCode: 404, statusMessage: "Not found" });
  const { id: _i, created_at: _c, updated_at: _u, views: _v, sku: _s, ...rest } = src;
  const slug = `${src.slug}`.slice(0, 84) + "-copy-" + Math.random().toString(36).slice(2, 6);
  const { data, error: e2 } = await db.from("products").insert({ ...rest, slug, published: false, featured: false }).select("id,slug").single();
  if (e2) dbFail(e2, "Duplicate");
  await audit(event, me.id, "duplicate", "product", data.id, { from: id });
  return data;
});

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const db = useServiceDb();
  const { data: imgs } = await db.from("product_images").select("path").eq("product_id", id);
  const { data, error } = await db.from("products").delete().eq("id", id).select("slug").maybeSingle();
  if (error) dbFail(error, "Delete product");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  const stored = (imgs || []).map((i) => i.path).filter((p) => !p.startsWith("/"));
  if (stored.length) await db.storage.from("product-images").remove(stored);
  await audit(event, me.id, "delete", "product", id, { slug: data.slug });
  return { ok: true };
});

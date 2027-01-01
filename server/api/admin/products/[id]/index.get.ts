export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const id = idParam(event);
  const { data, error } = await useServiceDb().from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
  if (error) dbFail(error, "Product");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  return normalizeProduct(data);
});

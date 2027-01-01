export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const input = await patchBody(event, productPatch);
  if (!Object.keys(input).length) throw createError({ statusCode: 422, statusMessage: "Nothing to update" });
  const { data, error } = await useServiceDb().from("products").update(input).eq("id", id).select("id,slug").maybeSingle();
  if (error) dbFail(error, "Update product");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  await audit(event, me.id, "update", "product", id, { fields: Object.keys(input) });
  return data;
});

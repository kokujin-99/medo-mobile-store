export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const input = await body(event, productInput);
  const { data, error } = await useServiceDb().from("products").insert(input).select("id,slug").single();
  if (error) dbFail(error, "Create product");
  await audit(event, me.id, "create", "product", data.id, { slug: data.slug });
  setResponseStatus(event, 201);
  return data;
});

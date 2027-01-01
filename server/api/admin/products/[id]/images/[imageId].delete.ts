export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const imageId = idParam(event, "imageId");
  const db = useServiceDb();
  const { data, error } = await db.from("product_images").delete().eq("id", imageId).eq("product_id", id).select("path").maybeSingle();
  if (error) dbFail(error, "Delete image");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  if (!data.path.startsWith("/")) await db.storage.from("product-images").remove([data.path]);
  await audit(event, me.id, "delete", "product_image", id, { image: imageId });
  return { ok: true };
});

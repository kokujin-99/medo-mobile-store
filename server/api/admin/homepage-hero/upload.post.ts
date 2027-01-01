export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event, "owner");
  const parts = (await readMultipartFormData(event)) || [];
  const file = parts.find((part) => part.name === "file" && part.data?.length);
  if (!file?.data) throw createError({ statusCode: 422, statusMessage: "Choose an image first" });
  const image = await processUpload(file.data);
  const path = newImagePath("homepage");
  const db = useServiceDb();
  const { error } = await db.storage.from("product-images").upload(path, image.data, {
    contentType: "image/webp", cacheControl: "31536000", upsert: false,
  });
  if (error) dbFail(error, "Homepage image upload");
  await audit(event, me.id, "upload", "homepage_hero_image", path, { width: image.width, height: image.height });
  return { path, width: image.width, height: image.height };
});

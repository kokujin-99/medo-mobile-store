/**
 * Multipart upload (field "files", up to 8 files). Each file is decoded and re-encoded server-side
 * (see processUpload) and stored under <productId>/<uuid>.webp in the public product-images bucket.
 */
export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const db = useServiceDb();
  const { data: prod, error: pe } = await db.from("products").select("id").eq("id", id).maybeSingle();
  if (pe) dbFail(pe, "Upload");
  if (!prod) throw createError({ statusCode: 404, statusMessage: "Not found" });

  const parts = (await readMultipartFormData(event)) || [];
  const files = parts.filter((p) => p.name === "files" && p.data?.length);
  if (!files.length) throw createError({ statusCode: 422, statusMessage: "No files" });
  if (files.length > 8) throw createError({ statusCode: 422, statusMessage: "Max 8 files per upload" });

  const { count } = await db.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", id);
  if ((count || 0) + files.length > 12) throw createError({ statusCode: 422, statusMessage: "Max 12 images per product" });

  const created = [];
  let pos = count || 0;
  for (const f of files) {
    const img = await processUpload(f.data);
    const path = newImagePath(id);
    const { error: se } = await db.storage.from("product-images").upload(path, img.data, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
    if (se) {
      console.error("[upload]", se.message);
      throw createError({ statusCode: 502, statusMessage: "Storage upload failed" });
    }
    const { data, error } = await db.from("product_images").insert({ product_id: id, path, width: img.width, height: img.height, position: pos++ }).select("id,path,width,height,position").single();
    if (error) {
      await db.storage.from("product-images").remove([path]);
      dbFail(error, "Upload");
    }
    created.push(data);
  }
  await db.from("products").update({ updated_at: new Date().toISOString() }).eq("id", id);
  await audit(event, me.id, "upload", "product_image", id, { count: created.length });
  return created;
});

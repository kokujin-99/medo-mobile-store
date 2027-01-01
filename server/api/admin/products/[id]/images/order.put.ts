import { z } from "zod";

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const id = idParam(event);
  const { ids } = await body(event, z.object({ ids: z.array(z.uuid()).max(12) }));
  const db = useServiceDb();
  const { data: cur, error } = await db.from("product_images").select("id").eq("product_id", id);
  if (error) dbFail(error, "Reorder");
  const own = new Set(cur.map((x) => x.id));
  if (ids.length !== own.size || !ids.every((x) => own.has(x))) throw createError({ statusCode: 422, statusMessage: "Image list mismatch" });
  await Promise.all(ids.map((imgId, position) => db.from("product_images").update({ position }).eq("id", imgId).eq("product_id", id)));
  await audit(event, me.id, "reorder", "product_image", id);
  return { ok: true };
});

import { z } from "zod";
const schema = z.object({
  config: z.object({
    title_en: z.string().max(140),
    title_ar: z.string().max(140),
    lead_en: z.string().max(400),
    lead_ar: z.string().max(400),
    core: z.string().max(2000),
    floating: z.array(z.string().max(2000)).length(3),
  }).strict(),
  publish: z.boolean().default(false),
});
export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event, "owner");
  const input = await body(event, schema);
  const db = useServiceDb();
  const { error } = await db.from("homepage_hero").upsert({ id: "draft", config: input.config, updated_at: new Date().toISOString() });
  if (error) dbFail(error, "Homepage hero draft");
  if (input.publish) {
    const { error: publishError } = await db.from("homepage_hero").upsert({ id: "published", config: input.config, updated_at: new Date().toISOString() });
    if (publishError) dbFail(publishError, "Homepage hero publish");
  }
  await audit(event, me.id, input.publish ? "publish" : "update", "homepage_hero", input.publish ? "published" : "draft", {});
  return { ok: true, published: input.publish };
});

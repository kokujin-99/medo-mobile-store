export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const { data, error } = await useServiceDb().from("homepage_hero").select("config,updated_at").eq("id", "draft").maybeSingle();
  if (error) dbFail(error, "Homepage hero");
  if (data) return data;
  const { data: published, error: publishedError } = await useServiceDb().from("homepage_hero").select("config,updated_at").eq("id", "published").maybeSingle();
  if (publishedError) dbFail(publishedError, "Homepage hero");
  return published || { config: {} };
});

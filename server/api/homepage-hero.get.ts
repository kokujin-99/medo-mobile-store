export default defineEventHandler(async (event) => {
  const db = usePublicDb();
  const { data, error } = await db.from("homepage_hero").select("config,updated_at").eq("id", "published").maybeSingle();
  if (error) dbFail(error, "Homepage");
  publicCache(event, 60);
  return data?.config || {};
});

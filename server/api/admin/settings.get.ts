export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const { data, error } = await useServiceDb().from("site_settings").select("*").eq("id", 1).single();
  if (error) dbFail(error, "Settings");
  return data;
});

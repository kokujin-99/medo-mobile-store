export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event, "owner");
  const input = await body(event, settingsInput);
  const { data, error } = await useServiceDb().from("site_settings").upsert({ id: 1, ...input }).select("*").single();
  if (error) dbFail(error, "Settings");
  await audit(event, me.id, "update", "settings", "1", { fields: Object.keys(input) });
  return data;
});

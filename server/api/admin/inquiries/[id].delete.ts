export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event, "owner");
  const id = idParam(event);
  const { data, error } = await useServiceDb().from("inquiries").delete().eq("id", id).select("id").maybeSingle();
  if (error) dbFail(error, "Inquiry");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  await audit(event, me.id, "delete", "inquiry", id);
  return { ok: true };
});

export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event, "owner");
  const id = idParam(event);
  if (id === me.id) throw createError({ statusCode: 422, statusMessage: "You cannot remove yourself" });
  const db = useServiceDb();
  const { error } = await db.auth.admin.deleteUser(id); // cascades to admins
  if (error) throw createError({ statusCode: 422, statusMessage: error.message });
  await audit(event, me.id, "delete", "admin", id);
  return { ok: true };
});

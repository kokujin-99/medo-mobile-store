export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event, "owner");
  const { email, password, role } = await body(event, userInput);
  const db = useServiceDb();
  const { data, error } = await db.auth.admin.createUser({ email: email.toLowerCase(), password, email_confirm: true });
  if (error || !data.user) throw createError({ statusCode: 422, statusMessage: error?.message || "Could not create user" });
  const { error: ae } = await db.from("admins").insert({ user_id: data.user.id, role });
  if (ae) {
    await db.auth.admin.deleteUser(data.user.id);
    dbFail(ae, "Create admin");
  }
  await audit(event, me.id, "create", "admin", data.user.id, { role });
  setResponseStatus(event, 201);
  return { id: data.user.id, email: data.user.email, role };
});

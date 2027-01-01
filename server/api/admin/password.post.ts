export default defineEventHandler(async (event) => {
  const me = await requireAdmin(event);
  const { current, next } = await body(event, passwordInput);
  const auth = useAuthClient();
  const { error } = await auth.auth.signInWithPassword({ email: me.email, password: current });
  await auth.auth.signOut({ scope: "local" }).catch(() => {});
  if (error) throw createError({ statusCode: 401, statusMessage: "Current password is incorrect" });
  const { error: ue } = await useServiceDb().auth.admin.updateUserById(me.id, { password: next });
  if (ue) throw createError({ statusCode: 422, statusMessage: ue.message });
  await audit(event, me.id, "password.change", "user", me.id);
  return { ok: true };
});

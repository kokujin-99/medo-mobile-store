export default defineEventHandler(async (event) => {
  await requireAdmin(event, "owner");
  const db = useServiceDb();
  const { data, error } = await db.from("admins").select("user_id,role,created_at").order("created_at");
  if (error) dbFail(error, "Users");
  const { data: users } = await db.auth.admin.listUsers({ perPage: 200 });
  const byId = new Map((users?.users || []).map((u) => [u.id, u]));
  return data.map((a) => ({ id: a.user_id, role: a.role, created_at: a.created_at, email: byId.get(a.user_id)?.email || "", last_sign_in_at: byId.get(a.user_id)?.last_sign_in_at || null }));
});

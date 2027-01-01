export default defineEventHandler(async (event) => {
  await requireAdmin(event, "owner");
  const db = useServiceDb();
  const { data, error } = await db.from("audit_log").select("id,actor,action,entity,entity_id,meta,created_at").order("created_at", { ascending: false }).limit(100);
  if (error) dbFail(error, "Audit");
  const { data: users } = await db.auth.admin.listUsers({ perPage: 200 });
  const emails = new Map((users?.users || []).map((u) => [u.id, u.email]));
  return data.map((r) => ({ ...r, actor_email: r.actor ? emails.get(r.actor) || "unknown" : "system" }));
});

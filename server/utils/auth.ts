import type { H3Event } from "h3";

/**
 * Verifies the sealed admin session AND re-checks the admins table on every call,
 * so removing an admin revokes access immediately (not when the cookie expires).
 */
export async function requireAdmin(event: H3Event, role?: "owner") {
  const session = await requireUserSession(event);
  const { data, error } = await useServiceDb().from("admins").select("role").eq("user_id", session.user.id).maybeSingle();
  if (error) dbFail(error, "Auth");
  if (!data) {
    await clearUserSession(event);
    throw createError({ statusCode: 401, statusMessage: "Session revoked" });
  }
  if (role === "owner" && data.role !== "owner") throw createError({ statusCode: 403, statusMessage: "Owner only" });
  return { ...session.user, role: data.role as "owner" | "editor" };
}

export async function audit(event: H3Event, actor: string, action: string, entity: string, entityId?: string | null, meta: Record<string, unknown> = {}) {
  const { error } = await useServiceDb().from("audit_log").insert({ actor, action, entity, entity_id: entityId ?? null, meta });
  if (error) console.error("[audit]", error.message);
}

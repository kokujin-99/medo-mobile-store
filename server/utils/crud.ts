import type { z } from "zod";

type Table = "categories" | "branches";

/** Small CRUD factory for simple admin-managed tables. Every handler re-verifies the admin session. */
export const crud = (table: Table, schema: z.ZodObject<any>, select = "*") => ({
  list: defineEventHandler(async (event) => {
    await requireAdmin(event);
    const { data, error } = await useServiceDb().from(table).select(select).order("sort").order("created_at");
    if (error) dbFail(error, table);
    return data;
  }),
  create: defineEventHandler(async (event) => {
    const me = await requireAdmin(event);
    const input = await body(event, schema);
    const { data, error } = await useServiceDb().from(table).insert(input).select(select).single();
    if (error) dbFail(error, table);
    await audit(event, me.id, "create", table, (data as any).id);
    setResponseStatus(event, 201);
    return data;
  }),
  update: defineEventHandler(async (event) => {
    const me = await requireAdmin(event);
    const id = idParam(event);
    const input = await patchBody(event, schema.partial());
    const { data, error } = await useServiceDb().from(table).update(input).eq("id", id).select(select).maybeSingle();
    if (error) dbFail(error, table);
    if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
    await audit(event, me.id, "update", table, id, { fields: Object.keys(input) });
    return data;
  }),
  remove: defineEventHandler(async (event) => {
    const me = await requireAdmin(event, "owner");
    const id = idParam(event);
    const { data, error } = await useServiceDb().from(table).delete().eq("id", id).select("id").maybeSingle();
    if (error) dbFail(error, table);
    if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
    await audit(event, me.id, "delete", table, id);
    return { ok: true };
  }),
});

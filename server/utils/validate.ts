import type { H3Event } from "h3";
import type { z } from "zod";

export async function body<T extends z.ZodType>(event: H3Event, schema: T): Promise<z.infer<T>> {
  const raw = await readBody(event).catch(() => undefined);
  const r = schema.safeParse(raw);
  if (!r.success) throw createError({ statusCode: 422, statusMessage: "Invalid input", data: { issues: r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) } });
  return r.data;
}

export function query<T extends z.ZodType>(event: H3Event, schema: T): z.infer<T> {
  const r = schema.safeParse(getQuery(event));
  if (!r.success) throw createError({ statusCode: 400, statusMessage: "Invalid query" });
  return r.data;
}

export function idParam(event: H3Event, name = "id"): string {
  const v = getRouterParam(event, name) || "";
  if (!/^[0-9a-f-]{36}$/.test(v)) throw createError({ statusCode: 400, statusMessage: "Invalid id" });
  return v;
}

/**
 * Partial update: validates with `schema` (usually `x.partial()`) but returns only the keys the client
 * actually sent. Zod applies `.default()` even inside `.partial()`, which would silently reset fields.
 */
export async function patchBody<T extends z.ZodType>(event: H3Event, schema: T): Promise<Partial<z.infer<T>>> {
  const raw = await readBody(event).catch(() => undefined);
  const r = schema.safeParse(raw);
  if (!r.success) throw createError({ statusCode: 422, statusMessage: "Invalid input", data: { issues: r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) } });
  const sent = raw && typeof raw === "object" ? new Set(Object.keys(raw as object)) : new Set<string>();
  return Object.fromEntries(Object.entries(r.data as object).filter(([k]) => sent.has(k))) as Partial<z.infer<T>>;
}

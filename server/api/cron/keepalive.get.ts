import { timingSafeEqual } from "node:crypto";

/**
 * Supabase pauses free-tier projects after ~7 days without activity. Vercel Cron calls this daily
 * (see vercel.json) with "Authorization: Bearer $CRON_SECRET"; the handler performs a real
 * database write so the project registers activity.
 */
export default defineEventHandler(async (event) => {
  const secret = useRuntimeConfig().cronSecret || process.env.CRON_SECRET || "";
  const got = getRequestHeader(event, "authorization") || "";
  const want = `Bearer ${secret}`;
  const ok = secret.length >= 16 && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });

  const db = useServiceDb();
  const { data: row, error: re } = await db.from("keepalive").select("pings").eq("id", 1).single();
  if (re) dbFail(re, "Keepalive");
  const { error } = await db.from("keepalive").update({ pinged_at: new Date().toISOString(), pings: Number(row.pings) + 1 }).eq("id", 1);
  if (error) dbFail(error, "Keepalive");
  // also touch the public REST surface + storage so every service sees traffic
  await Promise.all([usePublicDb().from("categories").select("id").limit(1), db.storage.from("product-images").list("", { limit: 1 })]);
  return { ok: true, at: new Date().toISOString() };
});

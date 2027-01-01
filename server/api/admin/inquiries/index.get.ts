import { z } from "zod";

const q = z.object({
  status: z.enum(["all", ...INQUIRY_STATUS]).default("new"),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  per: z.coerce.number().int().min(1).max(100).default(30),
});

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const p = query(event, q);
  let req = useServiceDb()
    .from("inquiries")
    .select("*,branch:branches(name_en,name_ar),product:products(name_en,name_ar,slug)", { count: "exact" })
    .order("created_at", { ascending: false });
  if (p.status !== "all") req = req.eq("status", p.status);
  const from = (p.page - 1) * p.per;
  const { data, error, count } = await req.range(from, from + p.per - 1);
  if (error) dbFail(error, "Inquiries");
  return { items: data, total: count ?? 0, page: p.page, per: p.per };
});

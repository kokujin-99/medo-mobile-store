import { z } from "zod";

const q = z.object({
  q: z.string().max(60).optional(),
  status: z.enum(["all", "published", "draft", "featured", "noprice"]).default("all"),
  category: z.uuid().optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  per: z.coerce.number().int().min(1).max(100).default(25),
});

export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const p = query(event, q);
  let req = useServiceDb().from("products").select(PRODUCT_SELECT, { count: "exact" });
  const term = p.q ? searchTerm(p.q) : "";
  if (term) req = req.or(["name_en", "name_ar", "brand", "sku", "slug"].map((c) => `${c}.ilike.*${term}*`).join(","));
  if (p.status === "published") req = req.eq("published", true);
  if (p.status === "draft") req = req.eq("published", false);
  if (p.status === "featured") req = req.eq("featured", true);
  if (p.status === "noprice") req = req.is("price", null);
  if (p.category) req = req.eq("category_id", p.category);
  const from = (p.page - 1) * p.per;
  const { data, error, count } = await req.order("updated_at", { ascending: false }).order("id").range(from, from + p.per - 1);
  if (error) dbFail(error, "Products");
  return { items: data.map(normalizeProduct), total: count ?? 0, page: p.page, per: p.per };
});

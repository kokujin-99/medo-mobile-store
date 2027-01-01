import type { ProductList } from "#shared/types";

export default defineEventHandler(async (event): Promise<ProductList> => {
  const q = query(event, productQuery);
  const locale = getQuery(event).locale === "ar" ? "ar" : "en";
  const db = usePublicDb();

  let req = db.from("products").select(PRODUCT_SELECT, { count: "exact" });

  if (q.slugs) req = req.in("slug", q.slugs.length ? q.slugs : ["-"]);
  if (q.featured) req = req.eq("featured", true);
  if (q.category) {
    const { data: cats, error } = await db.from("categories").select("id,slug,group_key");
    if (error) dbFail(error, "Products");
    const ids = cats.filter((c) => c.slug === q.category || c.group_key === q.category).map((c) => c.id);
    req = req.in("category_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
  }
  if (q.brand) req = req.eq("brand", q.brand);
  if (q.condition) req = req.eq("condition", q.condition);
  const term = q.q ? searchTerm(q.q) : "";
  if (term) req = req.or(["name_en", "name_ar", "brand", "specs", "sku"].map((c) => `${c}.ilike.*${term}*`).join(","));

  switch (q.sort) {
    case "name": req = req.order(locale === "ar" ? "name_ar" : "name_en"); break;
    case "newest": req = req.order("created_at", { ascending: false }); break;
    case "price_asc": req = req.order("price", { ascending: true, nullsFirst: false }); break;
    case "price_desc": req = req.order("price", { ascending: false, nullsFirst: false }); break;
    case "popular": req = req.order("views", { ascending: false }); break;
    default: req = req.order("featured", { ascending: false }).order("sort").order("created_at", { ascending: false });
  }
  req = req.order("id");

  const from = (q.page - 1) * q.per;
  const [list, brands] = await Promise.all([
    req.range(from, from + q.per - 1),
    db.from("products").select("brand").neq("brand", ""),
  ]);
  if (list.error) dbFail(list.error, "Products");
  if (brands.error) dbFail(brands.error, "Products");

  publicCache(event, 60);
  return {
    items: list.data.map(normalizeProduct),
    total: list.count ?? 0,
    page: q.page,
    per: q.per,
    brands: [...new Set(brands.data.map((b) => b.brand))].sort((a, b) => a.localeCompare(b)),
  };
});

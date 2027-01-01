export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug") || "";
  if (!SLUG_RE.test(slug)) throw createError({ statusCode: 404, statusMessage: "Not found" });
  const db = usePublicDb();
  const { data, error } = await db.from("products").select(PRODUCT_SELECT).eq("slug", slug).maybeSingle();
  if (error) dbFail(error, "Product");
  if (!data) throw createError({ statusCode: 404, statusMessage: "Not found" });
  const product = normalizeProduct(data);

  const { data: rel, error: e2 } = await db
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .order("featured", { ascending: false })
    .order("views", { ascending: false })
    .limit(4);
  if (e2) dbFail(e2, "Product");

  publicCache(event, 60);
  return { product, related: rel.map(normalizeProduct) };
});

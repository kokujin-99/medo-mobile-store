export default defineEventHandler(async (event) => {
  const base = siteUrl();
  const imageBase = useRuntimeConfig().public.imageBase;
  const db = usePublicDb();
  const [{ data: products, error }, { data: cats, error: ce }] = await Promise.all([
    db.from("products").select("slug,name_en,updated_at,images:product_images(path,position)").order("updated_at", { ascending: false }).limit(5000),
    db.from("categories").select("slug,updated_at").order("sort"),
  ]);
  if (error) dbFail(error, "Sitemap");
  if (ce) dbFail(ce, "Sitemap");

  const imgUrl = (p: string) => (p.startsWith("/") ? base + p : `${imageBase}/${p}`);
  const entry = (path: string, lastmod?: string, extra = "") => {
    const alt = (["en", "ar"] as const)
      .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${xml(base + localePath(path, l))}"/>`)
      .join("");
    const xdef = `<xhtml:link rel="alternate" hreflang="x-default" href="${xml(base + path)}"/>`;
    return (["en", "ar"] as const)
      .map((l) => `<url><loc>${xml(base + localePath(path, l))}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}${alt}${xdef}${extra}</url>`)
      .join("");
  };

  const urls = [
    ...STATIC_PAGES.map((p) => entry(p)),
    ...cats.map((c) => entry(`/category/${c.slug}`, c.updated_at)),
    ...products.map((p) => {
      const imgs = [...(p.images || [])].sort((a, b) => a.position - b.position).slice(0, 5);
      const extra = imgs.map((i) => `<image:image><image:loc>${xml(imgUrl(i.path))}</image:loc></image:image>`).join("");
      return entry(`/products/${p.slug}`, p.updated_at, extra);
    }),
  ];

  setResponseHeader(event, "Content-Type", "application/xml; charset=utf-8");
  setResponseHeader(event, "Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join("")}</urlset>`;
});

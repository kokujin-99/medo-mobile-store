import type { SiteData } from "#shared/types";

export default defineEventHandler(async (event): Promise<SiteData> => {
  const db = usePublicDb();
  const [s, b, c, p] = await Promise.all([
    db.from("site_settings").select("store_name,whatsapp,email,city_en,city_ar,announcement_en,announcement_ar,facebook,instagram,tiktok").eq("id", 1).single(),
    db.from("branches").select("id,slug,name_en,name_ar,address_en,address_ar,hours_en,hours_ar,phone,map_query,active,sort").order("sort"),
    db.from("categories").select("id,slug,name_en,name_ar,icon,group_key,sort").order("sort"),
    db.from("products").select("category_id"),
  ]);
  for (const r of [s, b, c, p]) if (r.error) dbFail(r.error, "Site");
  const counts = new Map<string, number>();
  for (const row of p.data!) counts.set(row.category_id, (counts.get(row.category_id) || 0) + 1);
  publicCache(event, 60);
  return {
    settings: s.data!,
    branches: b.data!,
    categories: c.data!.map((x) => ({ ...x, count: counts.get(x.id) || 0 })),
  };
});

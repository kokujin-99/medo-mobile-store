export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  const db = useServiceDb();
  const head = { count: "exact" as const, head: true };
  const [products, published, featured, noPrice, newInq, totalInq, top, recent, ka] = await Promise.all([
    db.from("products").select("id", head),
    db.from("products").select("id", head).eq("published", true),
    db.from("products").select("id", head).eq("featured", true),
    db.from("products").select("id", head).is("price", null),
    db.from("inquiries").select("id", head).eq("status", "new"),
    db.from("inquiries").select("id", head),
    db.from("products").select("id,slug,name_en,views").order("views", { ascending: false }).limit(5),
    db.from("inquiries").select("id,kind,method,status,name,created_at,product:products(name_en,name_ar)").order("created_at", { ascending: false }).limit(6),
    db.from("keepalive").select("pinged_at,pings").eq("id", 1).single(),
  ]);
  for (const r of [products, published, featured, noPrice, newInq, totalInq, top, recent, ka]) if (r.error) dbFail(r.error, "Stats");
  // inquiries per day, last 14 days
  const since = new Date(Date.now() - 13 * 864e5);
  since.setUTCHours(0, 0, 0, 0);
  const { data: daily, error: de } = await db.from("inquiries").select("created_at").gte("created_at", since.toISOString());
  if (de) dbFail(de, "Stats");
  const days: { day: string; count: number }[] = [];
  for (let i = 0; i < 14; i++) days.push({ day: new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10), count: 0 });
  for (const r of daily) {
    const d = days.find((x) => x.day === r.created_at.slice(0, 10));
    if (d) d.count++;
  }
  return {
    products: products.count, published: published.count, featured: featured.count, noPrice: noPrice.count,
    newInquiries: newInq.count, inquiries: totalInq.count,
    top: top.data, recent: recent.data, daily: days, keepalive: ka.data,
  };
});

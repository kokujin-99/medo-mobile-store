/**
 * Stores a lead before the visitor is handed to WhatsApp, so the shop has a record even if the
 * message is never sent. Honeypot + strict schema + per-IP rate limit (nuxt.config routeRules).
 */
export default defineEventHandler(async (event) => {
  const input = await body(event, inquiryInput);
  if (input.website) return { ok: true }; // bot: pretend success

  const db = useServiceDb();
  const { data: branch, error: be } = await db.from("branches").select("id").eq("slug", input.branch).eq("active", true).maybeSingle();
  if (be) dbFail(be, "Inquiry");
  if (!branch) throw createError({ statusCode: 422, statusMessage: "Unknown branch" });

  let productId: string | null = null;
  if (input.product) {
    const { data: p, error: pe } = await db.from("products").select("id").eq("slug", input.product).eq("published", true).maybeSingle();
    if (pe) dbFail(pe, "Inquiry");
    productId = p?.id ?? null;
  }

  const { error } = await db.from("inquiries").insert({
    kind: input.kind,
    method: input.method,
    branch_id: branch.id,
    product_id: productId,
    name: input.name,
    phone: input.phone,
    details: input.details,
    locale: input.locale,
  });
  if (error) dbFail(error, "Inquiry");
  return { ok: true };
});

/** Popularity counter. Rate-limited globally by nuxt-security; only bumps published products. */
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug") || "";
  if (!SLUG_RE.test(slug)) throw createError({ statusCode: 404 });
  const { error } = await useServiceDb().rpc("bump_product_view", { p_slug: slug });
  if (error) console.error("[view]", error.message);
  setResponseStatus(event, 204);
  return null;
});

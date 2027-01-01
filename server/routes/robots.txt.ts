export default defineEventHandler((event) => {
  setResponseHeader(event, "Content-Type", "text/plain; charset=utf-8");
  setResponseHeader(event, "Cache-Control", "public, max-age=3600");
  const base = siteUrl();
  const isProd = !base.includes("localhost") && !base.includes("127.0.0.1");
  return [
    "User-agent: *",
    isProd ? "Allow: /" : "Disallow: /",
    "Disallow: /admin",
    "Disallow: /api/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
});

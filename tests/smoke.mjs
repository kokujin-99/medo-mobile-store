// End-to-end API + security smoke tests against a running app backed by a seeded local Supabase.
// Usage: BASE_URL=http://localhost:3000 ADMIN_EMAIL=… ADMIN_PASSWORD=… CRON_SECRET=… node tests/smoke.mjs
import sharp from "sharp";

const B = process.env.BASE_URL || "http://localhost:3000";
const ORIGIN = new URL(B).origin;
const { ADMIN_EMAIL, ADMIN_PASSWORD, CRON_SECRET } = process.env;
let cookie = "";
let failed = 0;

const req = async (path, { method = "GET", body, json, origin = ORIGIN, auth = true, headers = {} } = {}) => {
  const h = { ...headers };
  if (origin) h.origin = origin;
  if (auth && cookie) h.cookie = cookie;
  if (json !== undefined) { h["content-type"] = "application/json"; body = JSON.stringify(json); }
  const r = await fetch(B + path, { method, body, headers: h, redirect: "manual" });
  const set = r.headers.get("set-cookie");
  if (set && set.includes("medo-admin=")) cookie = set.split(";")[0];
  let data = null;
  try { data = await r.clone().json(); } catch { data = await r.text().catch(() => null); }
  return { status: r.status, data, headers: r.headers };
};
const check = (name, ok, extra = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : "  " + extra}`);
  if (!ok) failed++;
};

// ---------- public ----------
for (const p of ["/", "/ar", "/products", "/category/chargers", "/repair", "/about", "/contact", "/saved", "/sitemap.xml", "/robots.txt", "/site.webmanifest", "/sw.js", "/offline.html"]) {
  const r = await req(p, { origin: null });
  check(`GET ${p} → 200`, r.status === 200, `got ${r.status}`);
}
const home = await fetch(B + "/");
const csp = home.headers.get("content-security-policy") || "";
check("CSP has nonce + frame-ancestors none", /nonce-/.test(csp) && /frame-ancestors 'none'/.test(csp), csp.slice(0, 80));
check("X-Frame-Options DENY", home.headers.get("x-frame-options") === "DENY");
const homeHtml = await home.text();
check("home has canonical + hreflang + JSON-LD", homeHtml.includes('rel="canonical"') && homeHtml.includes('hreflang="ar"') && homeHtml.includes("application/ld+json"));
const site = await req("/api/site", { origin: null });
check("GET /api/site", site.status === 200 && site.data.branches.length > 0);
const list = await req("/api/products?per=5&sort=name", { origin: null });
check("GET /api/products", list.status === 200 && list.data.items.length === 5 && list.data.total > 5);
check("unknown product → 404", (await req("/api/products/does-not-exist", { origin: null })).status === 404);

// ---------- inquiries ----------
const branch = site.data.branches[0].slug;
check("inquiry accepted", (await req("/api/inquiries", { method: "POST", json: { kind: "general", branch, details: { notes: "smoke‮test" } } })).status === 200);
check("inquiry bad branch → 422", (await req("/api/inquiries", { method: "POST", json: { kind: "general", branch: "nope" } })).status === 422);
check("inquiry cross-site → 403", (await req("/api/inquiries", { method: "POST", origin: "https://evil.example", json: { kind: "general", branch } })).status === 403);

// ---------- cron ----------
check("cron without secret → 401", (await req("/api/cron/keepalive", { origin: null })).status === 401);
if (CRON_SECRET) check("cron with secret → 200", (await req("/api/cron/keepalive", { origin: null, headers: { authorization: `Bearer ${CRON_SECRET}` } })).status === 200);

// ---------- admin ----------
check("admin API unauthenticated → 401", (await req("/api/admin/stats")).status === 401);
check("login cross-site → 403", (await req("/api/admin/login", { method: "POST", origin: "https://evil.example", json: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } })).status === 403);
check("login wrong password → 401", (await req("/api/admin/login", { method: "POST", json: { email: ADMIN_EMAIL, password: "definitely-wrong" } })).status === 401);
const login = await req("/api/admin/login", { method: "POST", json: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
check("login → 200 + HttpOnly cookie", login.status === 200 && !!cookie && /httponly/i.test(login.headers.get("set-cookie") || ""));

const stats = await req("/api/admin/stats");
check("stats", stats.status === 200 && stats.data.products > 0);
const cats = await req("/api/admin/categories");
const cat = cats.data.find((c) => c.slug === "android") || cats.data[0];
const slug = `smoke-${Date.now()}`;
check("XSS in product name rejected", (await req("/api/admin/products", { method: "POST", json: { slug: slug + "-x", category_id: cat.id, name_en: "<img src=x onerror=alert(1)>", name_ar: "x" } })).status === 400);
const created = await req("/api/admin/products", { method: "POST", json: { slug, category_id: cat.id, brand: "Smoke", name_en: "Smoke Phone", name_ar: "هاتف تجريبي", price: 100, price_verified: true, featured: true } });
check("create product → 201", created.status === 201, JSON.stringify(created.data).slice(0, 200));
const id = created.data?.id;
check("duplicate slug → 409", (await req("/api/admin/products", { method: "POST", json: { slug, category_id: cat.id, name_en: "a", name_ar: "b" } })).status === 409);

const jpg = await sharp({ create: { width: 2000, height: 1500, channels: 3, background: "#e8730c" } }).jpeg().withExif({ IFD0: { Copyright: "gps-test" } }).toBuffer();
const fd = new FormData();
fd.append("files", new Blob([jpg], { type: "image/jpeg" }), "a.jpg");
const up = await req(`/api/admin/products/${id}/images`, { method: "POST", body: fd });
check("upload image → re-encoded webp ≤1600px", up.status === 200 && up.data[0].path.endsWith(".webp") && up.data[0].width === 1600, JSON.stringify(up.data).slice(0, 200));
const fake = new FormData();
fake.append("files", new Blob(["GIF89a<script>alert(1)</script>"], { type: "image/jpeg" }), "evil.jpg");
check("polyglot/fake image → 415", (await req(`/api/admin/products/${id}/images`, { method: "POST", body: fake })).status === 415);

check("partial PATCH keeps other fields", (await req(`/api/admin/products/${id}`, { method: "PATCH", json: { published: false } })).status === 200);
const after = await req(`/api/admin/products/${id}`);
check("…brand/price/featured intact", after.data.brand === "Smoke" && after.data.price === 100 && after.data.featured === true, JSON.stringify(after.data).slice(0, 120));
check("unpublished hidden from public", (await req(`/api/products/${slug}`, { origin: null, auth: false })).status === 404);
check("settings rejects javascript: URL", (await req("/api/admin/settings", { method: "PUT", json: { ...site.data.settings, facebook: "javascript:alert(1)" } })).status === 422);
check("delete product", (await req(`/api/admin/products/${id}`, { method: "DELETE" })).status === 200);
check("logout", (await req("/api/admin/logout", { method: "POST" })).status === 200);
cookie = "";
check("after logout → 401", (await req("/api/admin/stats")).status === 401);

console.log(failed ? `\n${failed} check(s) failed` : "\nall checks passed");
process.exit(failed ? 1 : 0);

/* MeDo Mobile Store service worker — offline support and fast repeat visits.
 * Never caches admin pages, admin/auth APIs, cron or POST requests. */
const VERSION = "v1";
const CORE = `medo-core-${VERSION}`;
const PAGES = `medo-pages-${VERSION}`;
const ASSETS = `medo-assets-${VERSION}`;
const DATA = `medo-data-${VERSION}`;
const MEDIA = `medo-media-${VERSION}`;
const KEEP = [CORE, PAGES, ASSETS, DATA, MEDIA];
const PRECACHE = ["/offline.html", "/img/logo.webp", "/icons/icon-192.png", "/favicon.ico", "/fonts/plex-arabic-latin-400.woff2", "/fonts/plex-arabic-arabic-400.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("medo-") && !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.registration.navigationPreload?.enable())
      .then(() => self.clients.claim()),
  );
});

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function networkFirstPage(event) {
  const cache = await caches.open(PAGES);
  try {
    const res = (await event.preloadResponse) || (await fetch(event.request));
    if (res.ok && res.type === "basic") {
      cache.put(event.request, res.clone());
      trim(PAGES, 40);
    }
    return res;
  } catch {
    return (await cache.match(event.request)) || (await caches.match("/offline.html"));
  }
}

async function cacheFirst(req, name, max) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") {
    cache.put(req, res.clone());
    if (max) trim(name, max);
  }
  return res;
}

async function staleWhileRevalidate(event, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(event.request);
  const net = fetch(event.request)
    .then((res) => {
      if (res.ok) { cache.put(event.request, res.clone()); trim(name, 80); }
      return res;
    })
    .catch(() => hit);
  if (hit) { event.waitUntil(net); return hit; }
  return net;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Product photos from Supabase Storage (public bucket, immutable paths)
  if (url.origin !== location.origin) {
    if (url.pathname.includes("/storage/v1/object/public/product-images/")) event.respondWith(cacheFirst(req, MEDIA, 150));
    return;
  }

  const p = url.pathname;
  if (p.startsWith("/admin") || p.startsWith("/api/admin") || p.startsWith("/api/_auth") || p.startsWith("/api/cron") || p === "/sw.js") return;

  if (req.mode === "navigate") return event.respondWith(networkFirstPage(event));
  if (p.startsWith("/_nuxt/") || p.startsWith("/fonts/") || p.startsWith("/icons/") || p.startsWith("/img/")) return event.respondWith(cacheFirst(req, ASSETS, 300));
  if (p === "/api/site" || p.startsWith("/api/products")) return event.respondWith(staleWhileRevalidate(event, DATA));
});

self.addEventListener("message", (e) => {
  if (e.data === "skipWaiting") self.skipWaiting();
});

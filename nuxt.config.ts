// MeDo Mobile Store — Nuxt 4 full-stack app (SSR storefront + admin panel, Supabase backend).
const isDev = process.env.NODE_ENV !== "production";
const supabaseUrl = process.env.NUXT_SUPABASE_URL || "";
const supabaseOrigin = (() => {
  try {
    return new URL(supabaseUrl).origin;
  } catch {
    return "";
  }
})();
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  modules: ["@nuxtjs/i18n", "nuxt-security", "nuxt-auth-utils"],

  css: ["~/assets/css/fonts.css", "~/assets/css/tokens.css", "~/assets/css/base.css", "~/assets/css/site.css"],

  app: {
    pageTransition: { name: "page", mode: "out-in" },
    head: {
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
      link: [
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16.png" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "manifest", href: "/site.webmanifest" },
        { rel: "preload", href: "/fonts/plex-arabic-latin-400.woff2", as: "font", type: "font/woff2", crossorigin: "" },
      ],
      meta: [
        { name: "theme-color", content: "#F3F5F7", media: "(prefers-color-scheme: light)" },
        { name: "theme-color", content: "#0E1820", media: "(prefers-color-scheme: dark)" },
        { name: "format-detection", content: "telephone=no" },
        { name: "application-name", content: "MeDo" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-title", content: "MeDo" },
        { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      ],
    },
  },

  runtimeConfig: {
    // server-only (override with NUXT_SUPABASE_URL, NUXT_SUPABASE_ANON_KEY, NUXT_SUPABASE_SERVICE_KEY, NUXT_CRON_SECRET)
    supabaseUrl: "",
    supabaseAnonKey: "",
    supabaseServiceKey: "",
    cronSecret: "",
    session: {
      name: "medo-admin",
      maxAge: 60 * 60 * 8,
      cookie: { sameSite: "strict", httpOnly: true, secure: !isDev, path: "/" },
    },
    public: {
      siteUrl,
      supabaseUrl,
      supabaseAnonKey: process.env.NUXT_SUPABASE_ANON_KEY || "",
      imageBase: supabaseUrl ? `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/product-images` : "",
    },
  },

  i18n: {
    baseUrl: siteUrl,
    defaultLocale: "en",
    strategy: "prefix_except_default",
    customRoutes: "meta",
    locales: [
      { code: "en", language: "en-US", dir: "ltr", name: "English", file: "en.json" },
      { code: "ar", language: "ar-EG", dir: "rtl", name: "العربية", file: "ar.json" },
    ],
    detectBrowserLanguage: { useCookie: true, cookieKey: "lang", redirectOn: "root", alwaysRedirect: false },
  },

  security: {
    nonce: true,
    headers: {
      contentSecurityPolicy: {
        "default-src": ["'none'"],
        "script-src": ["'self'", "'strict-dynamic'", "'nonce-{{nonce}}'"],
        "script-src-attr": ["'none'"],
        // Vue binds transient inline styles during transitions; scripts stay nonce-locked.
        "style-src": ["'self'", "'unsafe-inline'"],
        "img-src": ["'self'", "data:", "blob:", ...(supabaseOrigin ? [supabaseOrigin] : [])],
        "font-src": ["'self'"],
        "connect-src": ["'self'", ...(supabaseOrigin ? [supabaseOrigin] : []), ...(isDev ? ["ws:", "wss:"] : [])],
        "frame-src": ["https://maps.google.com", "https://www.google.com"],
        "manifest-src": ["'self'"],
        "worker-src": ["'self'"],
        "base-uri": ["'none'"],
        "form-action": ["'self'"],
        "object-src": ["'none'"],
        "frame-ancestors": ["'none'"],
        "upgrade-insecure-requests": !isDev,
      },
      strictTransportSecurity: isDev ? false : { maxAge: 63072000, includeSubdomains: true, preload: true },
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: "same-origin",
      crossOriginOpenerPolicy: "same-origin",
      referrerPolicy: "strict-origin-when-cross-origin",
      xFrameOptions: "DENY",
      permissionsPolicy: {
        camera: [],
        microphone: [],
        geolocation: [],
        payment: [],
        usb: [],
      },
    },
    rateLimiter: { tokensPerInterval: 300, interval: 60_000, headers: false, driver: { name: "lruCache" } },
    requestSizeLimiter: { maxRequestSizeInBytes: 256_000, maxUploadFileRequestInBytes: 26_000_000, throwError: true },
    xssValidator: { methods: ["POST", "PUT", "PATCH"], throwError: true },
    hidePoweredBy: true,
    removeLoggers: !isDev,
  },

  routeRules: {
    "/admin/**": { ssr: false, headers: { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-store" } },
    "/api/**": { headers: { "Cache-Control": "no-store" } },
    "/api/admin/**": { headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } },
    "/api/admin/login": { security: { rateLimiter: { tokensPerInterval: 8, interval: 15 * 60_000 } } },
    "/api/inquiries": { security: { rateLimiter: { tokensPerInterval: 10, interval: 10 * 60_000 } } },
    "/api/admin/products/*/images": {
      security: { xssValidator: false, requestSizeLimiter: { maxUploadFileRequestInBytes: 26_000_000, maxRequestSizeInBytes: 26_000_000 } },
    },
    "/api/admin/homepage-hero/upload": {
      security: { xssValidator: false, requestSizeLimiter: { maxUploadFileRequestInBytes: 9_000_000, maxRequestSizeInBytes: 9_000_000 } },
    },
    "/sw.js": { headers: { "Cache-Control": "no-cache", "Service-Worker-Allowed": "/" } },
    "/site.webmanifest": { headers: { "Cache-Control": "public, max-age=3600", "Content-Type": "application/manifest+json" } },
    "/icons/**": { headers: { "Cache-Control": "public, max-age=604800" } },
    "/img/**": { headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
    "/fonts/**": { headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  },

  nitro: {
    // sharp ships native binaries; keep it external so Vercel bundles the right platform build.
    externals: { external: ["sharp"] },
  },

  typescript: { strict: true },
});

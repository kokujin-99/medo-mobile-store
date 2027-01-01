# MeDo Mobile Store

Bilingual (English / Arabic, full RTL) storefront and admin panel for MeDo Mobile Store, 6th of October City, Egypt.

**Stack:** Nuxt 4 (SSR, Vue 3) · Supabase (Postgres + Storage + Auth) · Vercel (hosting + cron).

Customers browse the catalogue and send a prefilled WhatsApp request (product question, branch visit, delivery, repair drop-off or pickup). Each request is also stored as a lead in the admin inbox. Staff manage everything from `/admin`.

## Features

**Storefront**
- SSR pages with English at `/` and Arabic at `/ar/…`. Uses `hreflang`, canonical URLs, Open Graph/Twitter tags and JSON-LD (Store with branches, Product, BreadcrumbList, FAQPage, Service).
- Dynamic `sitemap.xml` (hreflang alternates and product images) and `robots.txt`. Filtered or search listings are `noindex, follow`.
- Search, category/group chips, brand/condition filters and six sort orders. The URL holds all filter state, so results can be shared and the back button works. "Load more" paginates the list.
- SEO landing page for each category (`/category/<slug>`). Product pages have a swipeable gallery (thumbnails, arrows, dots), related products, Web Share or copy-link, and a sticky mobile CTA.
- Saved products (heart) and recently viewed, stored in `localStorage` only.
- WhatsApp wizard: choose method and branch, enter details, review and send. It validates input and strips control/bidi characters. The visitor's last branch is remembered.
- Installable PWA: manifest, maskable icons, service worker (offline fallback, cached pages/assets/product photos; never caches admin or auth), install prompt (iOS hint).
- Light / dark / auto theme (cookie, so the server renders the right theme with no flash). Mobile app-style tab bar. Reveal-on-scroll, orbit hero, ticker, page transitions. All motion respects `prefers-reduced-motion`.

**Admin (`/admin`)**
- Dashboard: KPIs, inquiries per day, most-viewed products, latest leads, keep-alive status.
- Products: search and filter, inline publish/feature toggles, duplicate, delete. The editor has bilingual fields, pricing (compare-at price, "verified" gate), stock, condition, slug/SKU, unsaved-changes guard and Ctrl+S.
- Photo upload: drag-and-drop, paste or file picker, with a progress bar per file. Reorder by drag or by arrow buttons. The first photo is the cover.
- Inquiries inbox with statuses (new / contacted / closed / spam), internal notes and one-tap WhatsApp reply.
- Full Arabic/English admin UI with RTL (toggle in sidebar and login, remembered in a cookie).
- Categories, branches, site settings (WhatsApp number, announcement bar, social links), admin users (owner/editor roles), audit log, password change.

## Security model

- **Database:** RLS is on for every table. The anon key can only `SELECT` published catalogue data. Inquiries, admins, the audit log and the keep-alive table are unreadable by the anon key. All writes go through Nuxt server routes using the service-role key, which never reaches the browser.
- **Auth:** Supabase Auth checks the password on the server, and the Supabase session is then discarded. The browser only gets a sealed, `HttpOnly`, `SameSite=Strict`, 8-hour session cookie (`nuxt-auth-utils`). Every admin request re-checks the `admins` table, so removing an admin takes effect immediately. Owner-only actions: settings, admins, deletes, audit log. Public sign-up is disabled.
- **CSRF:** every non-GET `/api/*` request must be same-origin (`Sec-Fetch-Site` / `Origin` check). This works together with the SameSite=Strict cookie.
- **Uploads:** the server decodes each file with sharp and re-encodes it to WebP (max 1600px). This strips EXIF/GPS data and any non-pixel payload; files that are not real images return 415. The bucket accepts `image/webp` only and only the server can write to it. Limits: 8 MB per file, 12 photos per product.
- **Input:** every body is validated with Zod (lengths, enums, slugs, phone formats, https-only social URLs on known hosts). `nuxt-security` rejects HTML/XSS payloads and limits request sizes. Login is rate-limited (8 per 15 min per instance, plus Supabase Auth's own limits), as are inquiries (10 per 10 min) and everything else. Login responses take constant time.
- **Headers:** nonce-based CSP (`script-src 'self' 'strict-dynamic' 'nonce-…'`, `default-src 'none'`, `frame-ancestors 'none'`), HSTS preload, COOP/CORP, `X-Frame-Options: DENY`, `nosniff` and a strict Permissions-Policy. Google Maps loads only after the visitor taps "Show map" (sandboxed iframe, `no-referrer`).
- **Audit:** every admin write is recorded with the actor, action and changed fields.

## Local development

Requires Node 22+/24+, pnpm, Docker and the Supabase CLI.

```bash
pnpm install
supabase start            # local Postgres/Auth/Storage on ports 5642x (see supabase/config.toml)
supabase db reset         # applies migrations + supabase/seed.sql (the original 50-product catalogue)
cp .env.example .env      # fill from `supabase status -o env` (local keys) and generate NUXT_APP_SECRET
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' pnpm admin:create
pnpm dev                  # http://localhost:3000 — admin at /admin
```

Other scripts: `pnpm typecheck`, `pnpm build`, `pnpm test:smoke` (needs `BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CRON_SECRET`), `node scripts/build-icons.mjs` (favicons + PWA icons from the logo), `node scripts/build-seed.mjs` (regenerates the seed from `scripts/legacy-data.js`), `node scripts/build-og.mjs` (regenerates `public/og.jpg`).

## Deploy (Supabase free tier + Vercel)

1. **Supabase project:** `SUPABASE_ACCESS_TOKEN=… SUPABASE_PROJECT_ID=<ref> node scripts/migrate-remote.mjs --seed` creates the tables, RLS, the `product-images` bucket and the starter catalogue (run `--seed` once only).
2. **Auth settings (dashboard → Authentication → Sign In / Providers):** turn **off** "Allow new users to sign up" and keep the Email provider **on**.
3. **First admin:** run `ADMIN_EMAIL=… ADMIN_PASSWORD=… pnpm admin:create` with the production `NUXT_SUPABASE_URL` / `NUXT_SUPABASE_SERVICE_KEY` set.
4. **Vercel env vars:** set these for **Build and Runtime** (the CSP image origin is read at build time):
   `NUXT_SUPABASE_URL`, `NUXT_SUPABASE_ANON_KEY`, `NUXT_SUPABASE_SERVICE_KEY`, `NUXT_APP_SECRET`, `CRON_SECRET`, `NUXT_CRON_SECRET` (same value as `CRON_SECRET`), `NUXT_PUBLIC_SITE_URL`.
5. Deploy with `vercel --prod`. Then submit `https://<domain>/sitemap.xml` in Google Search Console.

### CI/CD (GitHub Actions — `.github/workflows/ci.yml`)

| Job | When | What |
|---|---|---|
| `check` | every PR + push | typecheck + production build |
| `e2e` | every PR + push | boots local Supabase (migrations + seed), builds, starts the app, runs `tests/smoke.mjs` (41 API/security checks) |
| `preview` | PRs from this repo | Vercel preview deploy, URL commented on the PR |
| `deploy` | push to `main`, after `check` + `e2e` pass | apply pending migrations (`scripts/migrate-remote.mjs`) then `vercel deploy --prod` |

`vercel.json` sets `git.deploymentEnabled: false` so Vercel's own Git integration doesn't double-deploy; Actions is the only deploy path, gated on tests.

**GitHub secrets** (Settings → Secrets and variables → Actions; put the last four in a `production` environment for an approval gate):

| Secret | Where to get it |
|---|---|
| `VERCEL_TOKEN` | vercel.com → Account Settings → Tokens |
| `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | `vercel link` then `.vercel/project.json` |
| `SUPABASE_ACCESS_TOKEN` | supabase.com → Account → Access Tokens |
| `SUPABASE_PROJECT_ID` | project ref (the `xxxx` in `xxxx.supabase.co`) |
| `SUPABASE_DB_URL` *(optional)* | Session pooler URI. If set, migrations use `supabase db push --db-url`; otherwise `scripts/migrate-remote.mjs` applies them through the Management API with just the access token |

The app's runtime variables (`NUXT_SUPABASE_*`, `NUXT_APP_SECRET`, `CRON_SECRET`, …) live in the **Vercel project** (Production + Preview), not GitHub — `vercel pull` fetches them during the Actions build. CI tests need no secrets (local Supabase, throwaway values).

### Keep-alive cron (free-tier inactivity pause)

Supabase pauses free projects after about a week without activity. `vercel.json` schedules `GET /api/cron/keepalive` daily at 06:17 UTC (Hobby plans allow daily crons). Vercel sends `Authorization: Bearer $CRON_SECRET`, and the route compares it in constant time. The route then writes to `public.keepalive` and touches REST and Storage, so the project always registers real activity. The admin dashboard shows the last ping.

Manual check: `curl -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/cron/keepalive`.

## Structure

```
app/                Nuxt app (pages, components, composables, layouts, CSS design system)
  pages/admin/      admin panel (client-rendered, noindex)
i18n/locales/       en.json, ar.json
server/api/         public + admin API routes, cron
server/routes/      sitemap.xml, robots.txt
server/utils/       Supabase clients, auth guard, validation, image pipeline
shared/             Zod schemas + types shared by app and server
supabase/           config, migrations (schema + RLS + storage), seed
scripts/            seed builder, admin bootstrap, OG image, legacy data
```

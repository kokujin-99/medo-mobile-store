# MeDo Mobile Store

Bilingual (Arabic / English) storefront for MeDo Mobile Store, 6th of October City, Egypt.
Static site, no build step. The storefront remains bilingual and WhatsApp-first; Supabase now provides the admin-managed catalogue, branches and offers.

## Structure

```
public/
  index.html          page shell (CSP meta, fonts preload, JSON-LD)
  assets/data.js      business config, branches, products, translations  <- edit this
  assets/app.js       hash router, rendering, WhatsApp wizard, branch maps
  assets/styles.css   design tokens (light + dark), layout
  img/                product photos (<id>.webp) and logo
  fonts/              self-hosted IBM Plex Sans Arabic (OFL)
vercel.json           security headers, caching
```

## Editing content

- **Products**: add a row to `R` in `assets/data.js` (`[id, category, name EN, name AR, brand, specs, featured]`) and drop `public/img/<id>.webp`. IDs must match `^[a-z0-9-]{1,32}$`.
- **Branches**: edit `BR`. A branch shows only when `on: true` and `phone` is 11–15 digits (international, no `+`).
  `mapQ` is the place query for the map and the Directions link — prefer exact `"lat,lng"` coordinates.
- **Prices**: leave `price: null` until confirmed; unverified products show "Ask for price".

## Security

- Strict Content-Security-Policy (`script-src 'self'`, no inline script/style, no third-party scripts, fonts or images).
- Each branch map is an embedded Google Maps iframe (lazy-loaded, sandboxed, `no-referrer`); CSP `frame-src` allows only Google Maps. Google receives the visitor's IP address when a map loads.
- HSTS, `X-Frame-Options: DENY` / `frame-ancestors 'none'`, `nosniff`, strict Referrer-Policy, Permissions-Policy, COOP/CORP.
- All dynamic text is HTML-escaped; URLs from config are restricted to `https:`; WhatsApp messages are URL-encoded and stripped of control and bidi-override characters.
- Nothing is sent to a server. Only the language and last-chosen branch are kept in `localStorage`.

## Local preview

```
python3 -m http.server 8080 -d public
```

## Deploy

Vercel project `medo-mobile-store` (static, output dir `public`). `vercel --prod` from the repo root.

## Admin dashboard + Supabase

- Admin URL: `/admin.html`
- Authorized admin email: `medomobilestore@gmail.com`
- Supabase browser config: `public/supabase-config.js` (publishable key only; never put a service-role key here).
- Run `supabase/setup.sql` in the Supabase SQL Editor to create tables, RLS policies, the public product image bucket, and seed the existing 50-product catalogue plus the two active branches.
- In Supabase Authentication → Users, invite/create `medomobilestore@gmail.com`, then sign in at `/admin.html`.
- Dashboard supports product CRUD and image uploads, branch management, and offer management.
- The storefront automatically loads active Supabase products and branches and keeps the bundled catalogue/branches as an offline fallback if Supabase is unavailable.
- Supabase offers are available to the dashboard; storefront offer display can be added after the promotion design is finalized.

The RLS policies allow public reads of active rows and restrict writes to authenticated JWTs whose email is exactly `medomobilestore@gmail.com`. The Storage bucket allows public image reads and admin-only writes.

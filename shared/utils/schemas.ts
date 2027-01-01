import { z } from "zod";

/** Strip control and bidi-override characters (log/message injection, spoofed text direction). */
export const cleanText = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f‪-‮⁦-⁩]+/g, "").trim();
/** Single-line variant: newlines become spaces too. */
export const cleanLine = (s: string) => cleanText(s).replace(/\s+/g, " ");

const line = (max: number) => z.string().max(max * 2).transform(cleanLine).pipe(z.string().max(max));
const text = (max: number) => z.string().max(max * 2).transform(cleanText).pipe(z.string().max(max));
const reqLine = (max: number) => line(max).pipe(z.string().min(1));

export const SLUG_RE = /^[a-z0-9-]{1,96}$/;
export const slug = (max = 96) => z.string().regex(SLUG_RE).max(max);
export const phoneDigits = z.string().regex(/^[0-9]{11,15}$/, "11–15 digits, international format without +");
export const uuid = z.uuid();

export const CONDITIONS = ["new", "used", "refurbished"] as const;
export const STOCK = ["in_stock", "low", "out", "ask"] as const;
export const ICONS = ["phone", "apple", "keypad", "head", "plug", "cable", "watch", "tablet", "case", "chip"] as const;
export const INQUIRY_STATUS = ["new", "contacted", "closed", "spam"] as const;
export const SORTS = ["featured", "name", "newest", "price_asc", "price_desc", "popular"] as const;

const money = z.union([z.number().min(0).max(10_000_000), z.null()]);

export const productInput = z.object({
  slug: slug(),
  sku: z.union([z.string().regex(/^[A-Za-z0-9-]{1,32}$/), z.null()]).optional(),
  category_id: uuid,
  brand: line(60).default(""),
  name_en: reqLine(160),
  name_ar: reqLine(160),
  description_en: text(4000).default(""),
  description_ar: text(4000).default(""),
  specs: line(200).default(""),
  storage: line(40).default(""),
  condition: z.enum(CONDITIONS).default("new"),
  price: money.default(null),
  compare_at: money.default(null),
  price_verified: z.boolean().default(false),
  stock_status: z.enum(STOCK).default("ask"),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sort: z.int().min(-100000).max(100000).default(0),
});
export const productPatch = productInput.partial();
export type ProductInput = z.infer<typeof productInput>;

export const categoryInput = z.object({
  slug: slug(48),
  name_en: reqLine(80),
  name_ar: reqLine(80),
  icon: z.enum(ICONS).default("phone"),
  group_key: z.enum(["phones", "acc"]).default("acc"),
  sort: z.int().min(-1000).max(1000).default(0),
});

export const branchInput = z.object({
  slug: slug(48),
  name_en: reqLine(80),
  name_ar: reqLine(80),
  address_en: line(200).default(""),
  address_ar: line(200).default(""),
  hours_en: line(120).default(""),
  hours_ar: line(120).default(""),
  phone: phoneDigits,
  map_query: line(120).default(""),
  active: z.boolean().default(true),
  sort: z.int().min(-1000).max(1000).default(0),
});

const httpsUrl = (host: RegExp) =>
  z.union([
    z.null(),
    z
      .url({ protocol: /^https$/ })
      .max(300)
      .refine((u) => host.test(new URL(u).hostname), "Unexpected host"),
  ]);

export const settingsInput = z.object({
  store_name: reqLine(80),
  whatsapp: phoneDigits,
  email: z.union([z.email().max(254), z.null()]),
  city_en: reqLine(120),
  city_ar: reqLine(120),
  announcement_en: line(160).default(""),
  announcement_ar: line(160).default(""),
  facebook: httpsUrl(/^(www\.|m\.)?facebook\.com$/),
  instagram: httpsUrl(/^(www\.)?instagram\.com$/),
  tiktok: httpsUrl(/^(www\.)?tiktok\.com$/),
});

export const inquiryInput = z.object({
  kind: z.enum(["product", "repair", "general"]),
  method: z.enum(["ask", "visit", "delivery", "store", "pickup"]).nullable().default(null),
  branch: slug(48),
  product: slug().nullable().default(null),
  name: line(120).default(""),
  phone: z
    .string()
    .max(40)
    .transform(cleanLine)
    .refine((v) => v === "" || /^\+?[\d\s-]{8,20}$/.test(v), "Invalid phone")
    .default(""),
  details: z.partialRecord(z.enum(["area", "address", "notes", "device", "brand", "model", "issue", "time"]), line(300)).default({}),
  locale: z.enum(["en", "ar"]).default("en"),
  // honeypot: real users never fill this
  website: z.string().max(0).optional(),
});

export const loginInput = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(200),
});

export const userInput = z.object({
  email: z.email().max(254),
  password: z.string().min(12).max(200),
  role: z.enum(["owner", "editor"]).default("editor"),
});

export const passwordInput = z.object({
  current: z.string().min(1).max(200),
  next: z.string().min(12).max(200),
});

export const productQuery = z.object({
  q: line(60).optional(),
  category: z.string().regex(/^[a-z0-9-]{1,48}$/).optional(),
  brand: line(60).optional(),
  condition: z.enum(CONDITIONS).optional(),
  sort: z.enum(SORTS).default("featured"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  per: z.coerce.number().int().min(1).max(48).default(24),
  slugs: z
    .string()
    .max(2000)
    .optional()
    .transform((s) => (s ? s.split(",").filter((x) => SLUG_RE.test(x)).slice(0, 60) : undefined)),
  featured: z.enum(["1"]).optional(),
});

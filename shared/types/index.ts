export type Locale = "en" | "ar";
export type Condition = "new" | "used" | "refurbished";
export type StockStatus = "in_stock" | "low" | "out" | "ask";

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  icon: string;
  group_key: "phones" | "acc";
  sort: number;
  count?: number;
}

export interface ProductImage {
  id: string;
  path: string;
  width: number;
  height: number;
  position: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string | null;
  category_id: string;
  brand: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  specs: string;
  storage: string;
  condition: Condition;
  price: number | null;
  compare_at: number | null;
  price_verified: boolean;
  stock_status: StockStatus;
  featured: boolean;
  published: boolean;
  sort: number;
  views: number;
  created_at: string;
  updated_at: string;
  images: ProductImage[];
  category?: Pick<Category, "slug" | "name_en" | "name_ar" | "icon"> | null;
}

export interface Branch {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  address_en: string;
  address_ar: string;
  hours_en: string;
  hours_ar: string;
  phone: string;
  map_query: string;
  active: boolean;
  sort: number;
}

export interface SiteSettings {
  store_name: string;
  whatsapp: string;
  email: string | null;
  city_en: string;
  city_ar: string;
  announcement_en: string;
  announcement_ar: string;
  facebook: string | null;
  instagram: string | null;
  tiktok: string | null;
}

export interface SiteData {
  settings: SiteSettings;
  branches: Branch[];
  categories: Category[];
}

export interface ProductList {
  items: Product[];
  total: number;
  page: number;
  per: number;
  brands: string[];
}

export interface Inquiry {
  id: string;
  kind: "product" | "repair" | "general";
  method: string | null;
  status: "new" | "contacted" | "closed" | "spam";
  branch_id: string | null;
  product_id: string | null;
  name: string;
  phone: string;
  details: Record<string, string>;
  locale: Locale;
  admin_note: string;
  created_at: string;
  branch?: { name_en: string } | null;
  product?: { name_en: string; slug: string } | null;
}

export interface AdminUser {
  id: string;
  email: string;
  role: "owner" | "editor";
}

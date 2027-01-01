import type { Product } from "#shared/types";

export const PRODUCT_SELECT =
  "id,slug,sku,category_id,brand,name_en,name_ar,description_en,description_ar,specs,storage,condition,price,compare_at,price_verified,stock_status,featured,published,sort,views,created_at,updated_at,images:product_images(id,path,width,height,position),category:categories(slug,name_en,name_ar,icon)";

export function normalizeProduct(p: any): Product {
  return {
    ...p,
    price: p.price == null ? null : Number(p.price),
    compare_at: p.compare_at == null ? null : Number(p.compare_at),
    images: [...(p.images || [])].sort((a, b) => a.position - b.position),
  };
}

/** Strip characters that carry meaning in PostgREST filter strings before building an or() clause. */
export const searchTerm = (q: string) => q.replace(/[,()*%\\:"'.]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);

/** Public responses may be cached briefly at the CDN; admin edits appear within a minute. */
export function publicCache(event: import("h3").H3Event, seconds = 60) {
  setResponseHeader(event, "Cache-Control", `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${seconds * 5}`);
}

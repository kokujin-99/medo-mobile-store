export const siteUrl = () => useRuntimeConfig().public.siteUrl.replace(/\/$/, "");
export const STATIC_PAGES = ["/", "/products", "/repair", "/about", "/contact"];
export const localePath = (path: string, locale: "en" | "ar") => (locale === "en" ? path : path === "/" ? "/ar" : `/ar${path}`);
export const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

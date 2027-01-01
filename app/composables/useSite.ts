import type { SiteData } from "#shared/types";

/** Site-wide data (settings, branches, categories). Fetched once per request, shared via payload. */
export function useSite() {
  return useFetch<SiteData>("/api/site", { key: "site", dedupe: "defer", getCachedData: (k, app) => app.payload.data[k] ?? app.static.data[k] });
}

/** Pick the localized column (`name_en` / `name_ar`) from a record. */
export function useLoc() {
  const { locale } = useI18n();
  const tx = <T extends Record<string, any>>(o: T | null | undefined, field: string): string => {
    if (!o) return "";
    return (o[`${field}_${locale.value}`] as string) || (o[`${field}_en`] as string) || "";
  };
  return { tx, locale };
}

export function useImg() {
  const base = useRuntimeConfig().public.imageBase;
  return (path?: string | null) => (!path ? "" : path.startsWith("/") ? path : `${base}/${path}`);
}

export function usePrice() {
  const { t, locale } = useI18n();
  return (n: number | null | undefined) =>
    n == null ? "" : `${n.toLocaleString(locale.value === "ar" ? "ar-EG" : "en-US", { maximumFractionDigits: 2 })} ${t("common.currency")}`;
}

/** Serialize JSON-LD safely for a <script> block. */
export const jsonLd = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

/** Localized array/object messages (vue-i18n tm + rt). */
export function useTList() {
  const { tm, rt } = useI18n();
  const resolve = (v: unknown): any =>
    Array.isArray(v) ? v.map(resolve) : v && typeof v === "object" && !("type" in (v as object) || "loc" in (v as object) || "body" in (v as object)) ? Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, resolve(x)])) : rt(v as never);
  return <T = string>(key: string): T[] => {
    const v = tm(key) as unknown;
    return Array.isArray(v) ? (v.map(resolve) as T[]) : [];
  };
}

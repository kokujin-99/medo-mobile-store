export type AdminLang = "en" | "ar";

/** Admin UI language (cookie-backed so the SPA shell and server render agree). */
export function useAdminI18n() {
  const lang = useCookie<AdminLang>("admin_lang", { default: () => "en", sameSite: "strict", maxAge: 60 * 60 * 24 * 365, path: "/" });
  if (lang.value !== "en" && lang.value !== "ar") lang.value = "en";
  const t = (key: AdminKey, params: Record<string, string | number> = {}) => {
    const s: string = (ADMIN_MESSAGES[lang.value] as Record<string, string>)[key] ?? ADMIN_MESSAGES.en[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ""));
  };
  /** Translate a dynamic key (e.g. a status value) with a fallback to the raw value. */
  const tv = (prefix: string, value: string) => {
    const k = `${prefix}.${value}` as AdminKey;
    return k in ADMIN_MESSAGES.en ? t(k) : value;
  };
  const server = (msg: string) => {
    if (lang.value !== "ar") return msg;
    if (ADMIN_SERVER_AR[msg]) return ADMIN_SERVER_AR[msg]!;
    if (/already exists/.test(msg)) return "موجود بالفعل (الرابط أو الكود مكرر)";
    if (/still referenced/.test(msg)) return "لا يمكن الحذف لأنه مرتبط بعناصر أخرى";
    if (/invalid value/.test(msg)) return "قيمة غير صالحة";
    if (/failed$/.test(msg)) return "فشلت العملية";
    return msg;
  };
  const fmtDate = (s: string) => new Date(s).toLocaleString(lang.value === "ar" ? "ar-EG" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const fmtNum = (n: number) => n.toLocaleString(lang.value === "ar" ? "ar-EG" : "en-US");
  const toggle = () => (lang.value = lang.value === "ar" ? "en" : "ar");
  return { lang, t, tv, server, fmtDate, fmtNum, toggle, dir: computed(() => (lang.value === "ar" ? "rtl" : "ltr")) };
}

/** $fetch wrapper for admin APIs: surfaces errors as toasts, bounces to login on 401. */
export function useAdminApi() {
  const toast = useToast();
  const { clear } = useUserSession();
  const { t, server } = useAdminI18n();
  return async function api<T = unknown>(url: string, opts: Parameters<typeof $fetch>[1] = {}): Promise<T> {
    try {
      return (await $fetch(url, opts as never)) as T;
    } catch (e: any) {
      const status = e?.statusCode || e?.response?.status;
      if (status === 401) {
        await clear();
        await navigateTo("/admin/login");
      }
      const issues = e?.data?.data?.issues as { path: string; message: string }[] | undefined;
      const base = server(e?.data?.statusMessage || e?.statusMessage || t("c.requestFailed"));
      toast.push(issues?.length ? `${base}: ${issues.map((i) => i.path).join(", ")}` : base, true);
      throw e;
    }
  };
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function refDebounced<T>(src: Ref<T>, ms = 300): Ref<T> {
  const out = ref(src.value) as Ref<T>;
  let h: ReturnType<typeof setTimeout> | undefined;
  watch(src, (v) => { clearTimeout(h); h = setTimeout(() => (out.value = v), ms); });
  return out;
}

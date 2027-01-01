export type ThemePref = "light" | "dark" | "system";
/** Theme preference in a cookie so SSR renders the right palette (no flash). */
export function useTheme() {
  const pref = useCookie<ThemePref>("theme", { default: () => "system", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  if (!["light", "dark", "system"].includes(pref.value)) pref.value = "system";
  const set = (v: ThemePref) => (pref.value = v);
  return { pref, set };
}

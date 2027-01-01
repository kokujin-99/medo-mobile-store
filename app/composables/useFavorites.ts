/** Saved products + recently viewed, persisted in localStorage (no server, no tracking). */
const KEY = "medo:saved";
const RKEY = "medo:recent";
const ok = (s: unknown): s is string => typeof s === "string" && SLUG_RE.test(s);

function load(key: string): string[] {
  if (import.meta.server) return [];
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v.filter(ok).slice(0, 60) : [];
  } catch {
    return [];
  }
}
function persist(key: string, v: string[]) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode */ }
}

export function useFavorites() {
  const saved = useState<string[]>("saved", () => []);
  const recent = useState<string[]>("recent", () => []);
  const ready = useState("saved-ready", () => false);
  if (import.meta.client && !ready.value) {
    saved.value = load(KEY);
    recent.value = load(RKEY);
    ready.value = true;
  }
  const has = (slug: string) => saved.value.includes(slug);
  const toggle = (slug: string) => {
    if (!ok(slug)) return;
    saved.value = has(slug) ? saved.value.filter((s) => s !== slug) : [slug, ...saved.value].slice(0, 60);
    persist(KEY, saved.value);
  };
  const seen = (slug: string) => {
    if (!ok(slug)) return;
    recent.value = [slug, ...recent.value.filter((s) => s !== slug)].slice(0, 12);
    persist(RKEY, recent.value);
  };
  return { saved, recent, has, toggle, seen, ready };
}

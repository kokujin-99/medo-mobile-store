import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } } as const;
let anon: SupabaseClient | undefined;
let service: SupabaseClient | undefined;

function cfg() {
  const c = useRuntimeConfig();
  if (!c.supabaseUrl || !c.supabaseAnonKey || !c.supabaseServiceKey) {
    throw createError({ statusCode: 503, statusMessage: "Backend not configured" });
  }
  return c;
}

/** Anon client: subject to RLS — only published catalogue data is visible. Use for all public reads. */
export function usePublicDb(): SupabaseClient {
  const c = cfg();
  return (anon ??= createClient(c.supabaseUrl, c.supabaseAnonKey, opts));
}

/** Service-role client: bypasses RLS. Only call after requireAdmin() or for tightly-scoped server writes. */
export function useServiceDb(): SupabaseClient {
  const c = cfg();
  return (service ??= createClient(c.supabaseUrl, c.supabaseServiceKey, opts));
}

/** Fresh anon client for a single auth call (password sign-in) so no session state is shared. */
export function useAuthClient(): SupabaseClient {
  const c = cfg();
  return createClient(c.supabaseUrl, c.supabaseAnonKey, opts);
}

/** Map a Supabase error to a safe HTTP error without leaking internals. */
export function dbFail(error: { code?: string; message?: string } | null, what = "Request"): never {
  if (error?.code === "23505") throw createError({ statusCode: 409, statusMessage: `${what}: already exists (duplicate slug or SKU)` });
  if (error?.code === "23503") throw createError({ statusCode: 409, statusMessage: `${what}: still referenced by other records` });
  if (error?.code === "23514" || error?.code === "22P02") throw createError({ statusCode: 422, statusMessage: `${what}: invalid value` });
  if (error?.code === "PGRST116") throw createError({ statusCode: 404, statusMessage: "Not found" });
  console.error("[db]", error?.code, error?.message);
  throw createError({ statusCode: 500, statusMessage: `${what} failed` });
}

// Creates (or promotes) an owner admin. Usage:
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='long-random-pass' pnpm admin:create
import { createClient } from "@supabase/supabase-js";

const url = process.env.NUXT_SUPABASE_URL;
const key = process.env.NUXT_SUPABASE_SERVICE_KEY;
const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
const password = process.env.ADMIN_PASSWORD || "";
const role = process.env.ADMIN_ROLE === "editor" ? "editor" : "owner";
if (!url || !key) throw new Error("NUXT_SUPABASE_URL and NUXT_SUPABASE_SERVICE_KEY are required");
if (!email || password.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars)");

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
let { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
let id = data?.user?.id;
if (error) {
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  const u = list?.users.find((x) => x.email === email);
  if (!u) throw error;
  id = u.id;
  await db.auth.admin.updateUserById(id, { password });
  console.log("User existed; password updated.");
}
const { error: e2 } = await db.from("admins").upsert({ user_id: id, role });
if (e2) throw e2;
console.log(`Admin ready: ${email} (${role})`);

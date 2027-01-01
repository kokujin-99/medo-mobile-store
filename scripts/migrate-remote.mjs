// Applies pending supabase/migrations/*.sql to a hosted project through the Supabase Management API.
// Needs only SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_ID (no database password). Each migration runs in
// one transaction and is recorded in supabase_migrations.schema_migrations, the same table the Supabase
// CLI uses, so `supabase db push` and this script stay interchangeable.
//
// Usage: SUPABASE_ACCESS_TOKEN=… SUPABASE_PROJECT_ID=… node scripts/migrate-remote.mjs [--seed] [--dry-run]
import { readdirSync, readFileSync } from "node:fs";

const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_ID;
if (!token || !/^[a-z0-9]{20}$/.test(ref || "")) throw new Error("SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID are required");
const dry = process.argv.includes("--dry-run");

async function sql(query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`SQL failed (${r.status}): ${body.message || JSON.stringify(body).slice(0, 400)}`);
  return body;
}
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

await sql(`create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text);`);
const applied = new Set((await sql("select version from supabase_migrations.schema_migrations")).map((r) => r.version));

const dir = new URL("../supabase/migrations/", import.meta.url);
const files = readdirSync(dir).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();
let n = 0;
for (const f of files) {
  const [version, ...rest] = f.replace(/\.sql$/, "").split("_");
  if (applied.has(version)) continue;
  const body = readFileSync(new URL(f, dir), "utf8");
  console.log(`${dry ? "[dry-run] would apply" : "applying"} ${f}`);
  if (!dry) {
    await sql(`begin;\n${body}\n;insert into supabase_migrations.schema_migrations (version, name, statements) values (${lit(version)}, ${lit(rest.join("_"))}, array[${lit(body)}]);\ncommit;`);
  }
  n++;
}
console.log(n ? `${n} migration(s) ${dry ? "pending" : "applied"}` : "database up to date");

if (process.argv.includes("--seed")) {
  const seed = readFileSync(new URL("../supabase/seed.sql", import.meta.url), "utf8");
  console.log(dry ? "[dry-run] would run seed.sql" : "running seed.sql");
  if (!dry) await sql(`begin;\n${seed}\ncommit;`);
}

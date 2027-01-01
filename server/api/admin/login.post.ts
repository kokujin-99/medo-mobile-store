const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default defineEventHandler(async (event) => {
  const { email, password } = await body(event, loginInput);
  const started = Date.now();
  const fail = async () => {
    // constant-ish response time; do not reveal whether the account exists or is an admin
    await sleep(Math.max(0, 600 - (Date.now() - started)));
    throw createError({ statusCode: 401, statusMessage: "Invalid email or password" });
  };

  const auth = useAuthClient();
  const { data, error } = await auth.auth.signInWithPassword({ email: email.toLowerCase(), password });
  if (error || !data.user) return fail();
  // We only need proof of identity; drop the Supabase session immediately (it is never sent to the browser).
  await auth.auth.signOut({ scope: "local" }).catch(() => {});

  const { data: admin, error: ae } = await useServiceDb().from("admins").select("role").eq("user_id", data.user.id).maybeSingle();
  if (ae) dbFail(ae, "Login");
  if (!admin) return fail();

  await replaceUserSession(event, {
    user: { id: data.user.id, email: data.user.email || email, role: admin.role },
    loggedInAt: Date.now(),
  });
  await audit(event, data.user.id, "login", "session");
  return { ok: true };
});

/**
 * CSRF defence for cookie-authenticated mutations: state-changing API requests must come from
 * our own origin. Works alongside SameSite=strict session cookies.
 */
export default defineEventHandler((event) => {
  const method = event.method;
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;
  const path = event.path || "";
  if (!path.startsWith("/api/")) return;

  const site = getRequestHeader(event, "sec-fetch-site");
  if (site && site !== "same-origin") throw createError({ statusCode: 403, statusMessage: "Cross-site request blocked" });

  const origin = getRequestHeader(event, "origin");
  if (!origin) {
    if (!site) throw createError({ statusCode: 403, statusMessage: "Missing origin" });
    return;
  }
  const host = getRequestHeader(event, "x-forwarded-host") || getRequestHeader(event, "host");
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    /* fallthrough */
  }
  if (!host || originHost !== host) throw createError({ statusCode: 403, statusMessage: "Cross-origin request blocked" });
});

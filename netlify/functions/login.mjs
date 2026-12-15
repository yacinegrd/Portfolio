import { checkPassword, createSessionCookie, json, sameOrigin } from "./_lib/auth.mjs";

// Simple per-instance throttle. Functions can run on several instances, so
// the fixed delay below is the main brake; this just stops rapid bursts.
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;
const LIMIT = 8;

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!sameOrigin(req)) return json({ error: "Bad origin" }, 403);

  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return json({ error: "Too many attempts. Try again later." }, 429);

  let password = "";
  try {
    ({ password } = await req.json());
  } catch {
    return json({ error: "Bad request" }, 400);
  }

  const ok = await checkPassword(password);
  await new Promise((r) => setTimeout(r, 600));
  if (!ok) {
    recent.push(now);
    attempts.set(ip, recent);
    return json({ error: "Wrong password" }, 401);
  }
  attempts.delete(ip);
  return json({ ok: true }, 200, { "set-cookie": createSessionCookie() });
};

export const config = { path: "/api/login" };

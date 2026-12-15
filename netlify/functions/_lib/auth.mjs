import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

const COOKIE = "grd_session";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET missing or shorter than 32 characters");
  return s;
}

function sign(payload) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionCookie() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${exp}.${randomBytes(12).toString("base64url")}`;
  const value = `${payload}.${sign(payload)}`;
  return `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
}

export function clearSessionCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export function isAuthed(req) {
  const header = req.headers.get("cookie") || "";
  const match = header.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!match) return false;
  const value = match.slice(COOKIE.length + 1);
  const parts = value.split(".");
  if (parts.length !== 3) return false;
  const [exp, nonce, sig] = parts;
  const expected = sign(`${exp}.${nonce}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Number(exp) > Math.floor(Date.now() / 1000);
}

export async function checkPassword(password) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || typeof password !== "string" || password.length > 200) return false;
  return bcrypt.compare(password, hash);
}

// Reject cross-site writes: the browser always sends Origin on POST/PUT/DELETE.
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  return new URL(origin).host === new URL(req.url).host;
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
  });
}

export function guard(req, { write = false } = {}) {
  if (write && !sameOrigin(req)) return json({ error: "Bad origin" }, 403);
  if (!isAuthed(req)) return json({ error: "Not signed in" }, 401);
  return null;
}

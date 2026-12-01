import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "liftaura_admin";
const SESSION_HOURS = 8;

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET must be set (at least 32 characters).");
  return s;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/**
 * ADMIN_USERS: comma-separated "email:password" pairs, e.g.
 *   ADMIN_USERS="liftaurainitiative@gmail.com:a-long-password,reviewer@example.com:another-password"
 */
function adminUsers(): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of (process.env.ADMIN_USERS ?? "").split(",")) {
    const idx = entry.indexOf(":");
    if (idx <= 0) continue;
    map.set(entry.slice(0, idx).trim().toLowerCase(), entry.slice(idx + 1).trim());
  }
  return map;
}

export function checkCredentials(email: string, password: string) {
  const expected = adminUsers().get(email.trim().toLowerCase());
  // Compare against a dummy value when the user is unknown to keep timing similar.
  const ok = safeEqual(password, expected ?? "\u0000invalid\u0000");
  return Boolean(expected) && ok;
}

export function createSessionToken(email: string) {
  const exp = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ email: email.toLowerCase(), exp })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { email: string; exp: number };
    if (typeof data.exp !== "number" || data.exp < Date.now()) return null;
    // Revoke sessions for users removed from ADMIN_USERS.
    if (!adminUsers().has(data.email)) return null;
    return { email: data.email };
  } catch {
    return null;
  }
}

export async function setSessionCookie(email: string) {
  const store = await cookies();
  store.set(ADMIN_COOKIE, createSessionToken(email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function getAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

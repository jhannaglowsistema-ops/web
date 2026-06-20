import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import type { APIContext } from "astro";

const JWT_SECRET = process.env.JWT_SECRET || "jhannaglow-secret-change-in-production";
const COOKIE_NAME = "admin_token";
const TOKEN_EXPIRY = "7d";

export interface JWTPayload {
  userId: number;
  username: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export function getTokenFromCookies(cookies: APIContext["cookies"]): string | null {
  return cookies.get(COOKIE_NAME)?.value ?? null;
}

export function getAuthUser(cookies: APIContext["cookies"]): JWTPayload | null {
  const token = getTokenFromCookies(cookies);
  if (!token) return null;
  return verifyToken(token);
}

export function setAuthCookie(cookies: APIContext["cookies"], token: string) {
  cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: import.meta.env.PROD,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookie(cookies: APIContext["cookies"]) {
  cookies.delete(COOKIE_NAME, { path: "/" });
}

export function requireAuth(cookies: APIContext["cookies"]): JWTPayload {
  const user = getAuthUser(cookies);
  if (!user) {
    throw new Response(JSON.stringify({ error: "No autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return user;
}

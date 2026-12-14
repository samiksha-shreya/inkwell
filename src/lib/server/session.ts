import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import type { User } from "../types";
import { getDatabase } from "./db";

const COOKIE = "inkwell_session";
const WEEK_SECONDS = 60 * 60 * 24 * 7;

function secret(): Uint8Array {
  const value = process.env.SESSION_SECRET;
  if (!value && process.env.VERCEL) throw new Error("SESSION_SECRET must be set in production.");
  return new TextEncoder().encode(value ?? "local-development-secret-not-for-production");
}

export async function startSession(userId: string): Promise<void> {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setExpirationTime(`${WEEK_SECONDS}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: Boolean(process.env.VERCEL), path: "/", maxAge: WEEK_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const key = secret();
  let userId: string | undefined;
  try {
    userId = (await jwtVerify(token, key, { algorithms: ["HS256"] })).payload.sub;
  } catch {
    return null; // Expired or tampered with: treat as signed out.
  }
  const db = await getDatabase();
  const [user] = await db.query<User>("SELECT id, name, email, title, color FROM users WHERE id = $1", [userId]);
  return user ?? null;
}

export async function listUsers(): Promise<User[]> {
  const db = await getDatabase();
  return db.query<User>("SELECT id, name, email, title, color FROM users ORDER BY name");
}

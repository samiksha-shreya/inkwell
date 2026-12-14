import type { User } from "@/lib/types";
import type { Queryable } from "@/server/db/client";
import { ApiError } from "@/server/http/errors";
import { hashPassword, verifyPassword } from "./passwords";

const MAX_FAILED_LOGINS = 10;
const LOCK_PERIOD = "5 minutes";
const AVATAR_COLORS = ["#9f3a1d", "#1f5f8b", "#5b4a9c", "#2f6b4a", "#8a5a00", "#8b2f5c", "#37616b"];

// Checked when the email is unknown, so both failures take the same time.
const decoyHash = hashPassword("no account has this password");

export async function createAccount(
  db: Queryable,
  input: { name: string; email: string; password: string },
): Promise<User> {
  const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  const [user] = await db.query<User>(
    `INSERT INTO users (id, name, email, color, password_hash)
     VALUES (gen_random_uuid()::text, $1, lower($2), $3, $4)
     ON CONFLICT (email) DO NOTHING RETURNING id, name, email, color`,
    [input.name, input.email, color, await hashPassword(input.password)],
  );
  if (!user) throw new ApiError(409, "There's already an account with this email. Sign in instead.");
  return user;
}

export async function signIn(db: Queryable, email: string, password: string): Promise<User> {
  const [row] = await db.query<User & { password_hash: string; locked: boolean }>(
    `SELECT id, name, email, color, password_hash, coalesce(locked_until > now(), false) AS locked
     FROM users WHERE email = lower($1)`,
    [email],
  );
  if (row?.locked) throw new ApiError(429, "Too many failed attempts. Wait 5 minutes and try again.");
  const matches = await verifyPassword(password, row?.password_hash ?? (await decoyHash));
  if (!row || !matches) {
    if (row) await recordFailure(db, row.id);
    throw new ApiError(401, "That email and password don't match.");
  }
  await db.query("UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = $1", [row.id]);
  return { id: row.id, name: row.name, email: row.email, color: row.color };
}

async function recordFailure(db: Queryable, userId: string) {
  await db.query(
    `UPDATE users SET
       failed_logins = CASE WHEN failed_logins + 1 >= ${MAX_FAILED_LOGINS} THEN 0 ELSE failed_logins + 1 END,
       locked_until = CASE WHEN failed_logins + 1 >= ${MAX_FAILED_LOGINS} THEN now() + interval '${LOCK_PERIOD}' END
     WHERE id = $1`,
    [userId],
  );
}

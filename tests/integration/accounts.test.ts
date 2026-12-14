import { beforeAll, describe, expect, it } from "vitest";
import { createAccount, signIn } from "@/server/auth/accounts";
import { createDatabase, type Database } from "@/server/db/client";
import { nextPath } from "@/server/auth/next-path";

let db: Database;
beforeAll(async () => {
  db = await createDatabase({});
});
const status = (code: number) => expect.objectContaining({ status: code });

describe("accounts", () => {
  it("lets a new person sign up and sign in, ignoring email case", async () => {
    const created = await createAccount(db, { name: "Maya", email: "Maya@Example.com", password: "correct horse" });
    expect(await signIn(db, "maya@EXAMPLE.com", "correct horse")).toEqual(created);
    expect(Object.keys(created).sort()).toEqual(["color", "email", "id", "name"]);
  });

  it("stores a salted hash, never the password", async () => {
    await createAccount(db, { name: "A", email: "a@example.com", password: "same password" });
    await createAccount(db, { name: "B", email: "b@example.com", password: "same password" });
    const rows = await db.query<{ password_hash: string }>(
      "SELECT password_hash FROM users WHERE email IN ('a@example.com', 'b@example.com')",
    );
    expect(rows[0].password_hash).not.toContain("same password");
    expect(rows[0].password_hash).not.toBe(rows[1].password_hash);
  });

  it("refuses a second account for the same email", async () => {
    await createAccount(db, { name: "C", email: "c@example.com", password: "password one" });
    await expect(createAccount(db, { name: "C2", email: "C@example.com", password: "password two" })).rejects.toEqual(status(409));
  });

  it("gives the same answer for a wrong password and an unknown email", async () => {
    await createAccount(db, { name: "D", email: "d@example.com", password: "right password" });
    const failures = await Promise.all(
      ["d@example.com", "nobody@example.com"].map((email) => signIn(db, email, "wrong").catch((e) => [e.status, e.message])),
    );
    expect(failures[0]).toEqual(failures[1]);
  });

  it("pauses sign-in after repeated failures", async () => {
    await createAccount(db, { name: "E", email: "e@example.com", password: "right password" });
    for (let i = 0; i < 10; i++) await signIn(db, "e@example.com", "wrong").catch(() => {});
    await expect(signIn(db, "e@example.com", "right password")).rejects.toEqual(status(429));
  });

  it("only returns to document links after sign-in", () => {
    const id = "/documents/3f0c1c1e-0000-4000-8000-000000000000";
    expect(nextPath(id)).toBe(id);
    for (const bad of ["https://evil.example", "//evil.example", "/documents/../x", undefined]) expect(nextPath(bad)).toBe("/documents");
  });
});

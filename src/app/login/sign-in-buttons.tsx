"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { toast } from "@/components/toast";
import { api, errorMessage } from "@/lib/api";
import type { User } from "@/lib/types";

export function SignInButtons({ users }: { users: User[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  async function signIn(userId: string) {
    setPending(userId);
    try {
      await api("/api/session", { method: "POST", json: { userId } });
      router.push("/documents");
      router.refresh();
    } catch (error) {
      toast(errorMessage(error), "error");
      setPending(null);
    }
  }

  return (
    <ul className="mt-8 space-y-2">
      {users.map((user) => (
        <li key={user.id}>
          <button
            onClick={() => signIn(user.id)}
            disabled={pending !== null}
            className="group flex w-full items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--sheet)] px-4 py-3 text-left shadow-sm transition hover:border-[var(--accent)] disabled:opacity-60"
          >
            <Avatar user={user} size={36} />
            <span className="flex-1">
              <span className="block font-medium">{user.name}</span>
              <span className="block text-sm text-[var(--muted)]">{user.title} · {user.email}</span>
            </span>
            <span className="text-sm text-[var(--accent)]">{pending === user.id ? "Signing in…" : <ArrowRight size={18} aria-label="Sign in" />}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

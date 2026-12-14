"use client";

import { ChevronDown, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { api, errorMessage } from "@/lib/api";
import type { User } from "@/lib/types";
import { Avatar } from "./avatar";
import { toast } from "./toast";

export function Logo() {
  return (
    <Link href="/documents" className="flex items-center gap-2 font-semibold tracking-tight text-[var(--ink)]">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="2" width="15" height="20" rx="2.5" fill="var(--accent)" />
        <path d="M7 8h7M7 12h7M7 16h4" stroke="var(--paper)" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="19" cy="18" r="3" fill="var(--ink)" />
      </svg>
      Inkwell
    </Link>
  );
}

/** Account menu. Switching accounts is one click so reviewers can test sharing quickly. */
export function AccountMenu({ user, users }: { user: User; users: User[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  async function switchTo(userId: string | null) {
    try {
      if (userId) await api("/api/session", { method: "POST", json: { userId } });
      else await api("/api/session", { method: "DELETE" });
      setOpen(false);
      if (userId) router.refresh();
      else router.push("/login");
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-[var(--hover)]"
      >
        <Avatar user={user} />
        <span className="hidden text-sm sm:inline">{user.name}</span>
        <ChevronDown size={14} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-1.5 shadow-xl">
          <p className="px-2.5 pb-1 pt-1.5 text-xs text-[var(--muted)]">Signed in as {user.email}</p>
          <p className="px-2.5 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-[var(--muted)]">Switch demo account</p>
          {users.filter((u) => u.id !== user.id).map((u) => (
            <button key={u.id} role="menuitem" onClick={() => switchTo(u.id)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-[var(--hover)]">
              <Avatar user={u} size={24} />
              <span>{u.name}<span className="block text-xs text-[var(--muted)]">{u.title}</span></span>
            </button>
          ))}
          <div className="my-1 border-t border-[var(--line)]" />
          <button role="menuitem" onClick={() => switchTo(null)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-[var(--hover)]">
            <LogOut size={16} aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function AppHeader({ user, users, children }: { user: User; users: User[]; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--paper)]/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
        <Logo />
        <div className="flex-1">{children}</div>
        <AccountMenu user={user} users={users} />
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { Logo } from "@/components/layout/app-header";

const COPY = {
  signin: {
    heading: "Sign in", endpoint: "/api/session", submit: "Sign in", busy: "Signing in…",
    switchText: "New to Inkwell?", switchLabel: "Create an account", switchHref: "/signup",
  },
  signup: {
    heading: "Create your account", endpoint: "/api/accounts", submit: "Create account", busy: "Creating account…",
    switchText: "Already have an account?", switchLabel: "Sign in", switchHref: "/login",
  },
};

export function AuthForm({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(copy.endpoint, { method: "POST", json: Object.fromEntries(new FormData(event.currentTarget)) });
      router.push(next);
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-12">
      <Logo href="/" />
      <h1 className="mt-8 text-2xl font-semibold tracking-tight">{copy.heading}</h1>
      <form method="post" onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <Field label="Name" name="name" autoComplete="name" maxLength={80} />
        )}
        <Field
          label="Username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
          hint={mode === "signup" ? "How people find you to share a document." : undefined}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          minLength={mode === "signup" ? 8 : undefined}
          hint={mode === "signup" ? "At least 8 characters." : undefined}
        />
        {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
        <button className="btn btn-primary w-full justify-center" disabled={busy}>{busy ? copy.busy : copy.submit}</button>
      </form>
      <p className="mt-6 text-sm text-[var(--muted)]">
        {copy.switchText}{" "}
        <Link href={`${copy.switchHref}?next=${encodeURIComponent(next)}`} className="font-medium text-[var(--accent)] underline underline-offset-2">
          {copy.switchLabel}
        </Link>
      </p>
    </main>
  );
}

function Field({ label, hint, name, ...input }: { label: string; hint?: string; name: string } & React.ComponentProps<"input">) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input id={name} name={name} required className="input" aria-describedby={hint ? `${name}-hint` : undefined} {...input} />
      {hint && <p id={`${name}-hint`} className="mt-1 text-xs text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

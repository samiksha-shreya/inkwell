import { redirect } from "next/navigation";
import { Logo } from "@/components/app-header";
import { currentUser, listUsers } from "@/lib/server/session";
import { SignInButtons } from "./sign-in-buttons";

export const metadata = { title: "Sign in · Inkwell" };

export default async function LoginPage() {
  if (await currentUser()) redirect("/documents");
  const users = await listUsers();
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-12">
      <Logo />
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">Write together, share on purpose.</h1>
      <p className="mt-3 text-[var(--muted)]">
        Choose a demo account to sign in. There are no passwords. To try sharing, open a second window
        (or a private window) and sign in as someone else.
      </p>
      <SignInButtons users={users} />
    </main>
  );
}

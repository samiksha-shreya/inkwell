import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { nextPath } from "@/server/auth/next-path";
import { currentUser } from "@/server/auth/session";

export const metadata = { title: "Sign in · Inkwell" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = nextPath((await searchParams).next);
  if (await currentUser()) redirect(next);
  return <AuthForm mode="signin" next={next} />;
}

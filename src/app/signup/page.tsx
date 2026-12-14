import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { nextPath } from "@/lib/server/next-path";
import { currentUser } from "@/lib/server/session";

export const metadata = { title: "Create account · Inkwell" };

export default async function SignUpPage({ searchParams }: PageProps<"/signup">) {
  const next = nextPath((await searchParams).next);
  if (await currentUser()) redirect(next);
  return <AuthForm mode="signup" next={next} />;
}

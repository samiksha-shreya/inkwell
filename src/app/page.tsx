import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";
import { currentUser } from "@/server/auth/session";
import { demoSummaries } from "@/server/demo/content";

export default async function Home() {
  if (await currentUser()) redirect("/documents");
  return <LandingPage demoDocuments={demoSummaries()} />;
}

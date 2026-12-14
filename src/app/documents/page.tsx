import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { getDatabase } from "@/lib/server/db";
import { listDocuments } from "@/lib/server/documents";
import { currentUser } from "@/lib/server/session";
import { DocumentList } from "./document-list";

export const metadata = { title: "Documents · Inkwell" };

export default async function DocumentsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const documents = await listDocuments(await getDatabase(), user.id);
  return (
    <>
      <AppHeader user={user} />
      <DocumentList key={user.id} documents={documents} />
    </>
  );
}

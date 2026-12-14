import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { getDatabase } from "@/lib/server/db";
import { listDocuments } from "@/lib/server/documents";
import { currentUser, listUsers } from "@/lib/server/session";
import { DocumentList } from "./document-list";

export const metadata = { title: "Documents · Inkwell" };

export default async function DocumentsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [documents, users] = await Promise.all([listDocuments(await getDatabase(), user.id), listUsers()]);
  return (
    <>
      <AppHeader user={user} users={users} />
      <DocumentList key={user.id} documents={documents} />
    </>
  );
}

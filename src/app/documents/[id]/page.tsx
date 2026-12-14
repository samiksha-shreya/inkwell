import Link from "next/link";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { getDatabase } from "@/lib/server/db";
import { getDocument } from "@/lib/server/documents";
import { ApiError } from "@/lib/server/errors";
import { currentUser, listUsers } from "@/lib/server/session";
import type { DocumentDetail } from "@/lib/types";
import { DocumentEditor } from "./document-editor";

export default async function DocumentPage({ params }: PageProps<"/documents/[id]">) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const users = await listUsers();

  let document: DocumentDetail | null = null;
  try {
    if (/^[0-9a-f-]{36}$/i.test(id)) document = await getDocument(await getDatabase(), user.id, id);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 404)) throw error;
  }

  if (!document) {
    return (
      <>
        <AppHeader user={user} users={users} />
        <main className="mx-auto max-w-md px-4 py-24 text-center">
          <h1 className="text-xl font-semibold">You can&apos;t open this document</h1>
          <p className="mt-2 text-[var(--muted)]">
            It may have been deleted, or {user.name} doesn&apos;t have access. Ask the owner to share it with {user.email}.
          </p>
          <Link href="/documents" className="btn btn-primary mt-6">Back to documents</Link>
        </main>
      </>
    );
  }

  return <DocumentEditor key={`${user.id}:${id}`} initial={document} user={user} users={users} />;
}

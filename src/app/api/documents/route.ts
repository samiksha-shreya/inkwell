import { createDocument, listDocuments } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

export const GET = route(({ db, user }) => listDocuments(db, user.id));
export const POST = route(({ db, user }) => createDocument(db, user.id));

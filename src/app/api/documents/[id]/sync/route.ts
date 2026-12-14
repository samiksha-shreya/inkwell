import { z } from "zod";
import { listComments } from "@/lib/server/comments";
import { syncDocument } from "@/lib/server/documents";
import { listAttachments } from "@/lib/server/files";
import { route } from "@/lib/server/route";

const body = z.object({ version: z.number().int().nonnegative() });

export const POST = route<{ id: string }>(async ({ db, user, params, request }) => ({
  ...(await syncDocument(db, user.id, params.id, body.parse(await request.json()).version)),
  attachments: await listAttachments(db, user.id, params.id),
  comments: await listComments(db, user.id, params.id),
}));

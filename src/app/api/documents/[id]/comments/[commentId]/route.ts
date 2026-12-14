import { z } from "zod";
import { deleteComment, listComments, resolveThread } from "@/lib/server/comments";
import { route } from "@/lib/server/route";

type Params = { id: string; commentId: string };

const change = z.object({ resolved: z.boolean() });

export const PATCH = route<Params>(async ({ db, user, params, request }) => {
  await resolveThread(db, user.id, params.id, params.commentId, change.parse(await request.json()).resolved);
  return listComments(db, user.id, params.id);
});

export const DELETE = route<Params>(async ({ db, user, params }) => {
  await deleteComment(db, user.id, params.id, params.commentId);
  return listComments(db, user.id, params.id);
});

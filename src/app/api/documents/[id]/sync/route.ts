import { z } from "zod";
import { syncDocument } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

const body = z.object({ version: z.number().int().nonnegative() });

export const POST = route<{ id: string }>(async ({ db, user, params, request }) =>
  syncDocument(db, user.id, params.id, body.parse(await request.json()).version),
);

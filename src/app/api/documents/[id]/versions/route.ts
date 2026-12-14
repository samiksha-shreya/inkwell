import { z } from "zod";
import { keepDraft, listVersions } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

type Params = { id: string };

const draft = z.object({ content: z.unknown() });

export const GET = route<Params>(({ db, user, params }) => listVersions(db, user.id, params.id));

export const POST = route<Params>(async ({ db, user, params, request }) =>
  keepDraft(db, user.id, params.id, draft.parse(await request.json()).content),
);

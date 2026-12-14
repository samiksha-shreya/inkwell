import { listVersions } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

export const GET = route<{ id: string }>(({ db, user, params }) => listVersions(db, user.id, params.id));

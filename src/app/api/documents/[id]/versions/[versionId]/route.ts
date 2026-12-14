import { getVersion, restoreVersion } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

type Params = { id: string; versionId: string };

export const GET = route<Params>(({ db, user, params }) => getVersion(db, user.id, params.id, params.versionId));

/** POST restores this version. */
export const POST = route<Params>(({ db, user, params }) =>
  restoreVersion(db, user.id, params.id, params.versionId),
);

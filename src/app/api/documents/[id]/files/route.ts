import { addFile } from "@/lib/server/files";
import { readUpload, route } from "@/lib/server/route";
import { MAX_FILE_BYTES, MAX_FILE_LABEL } from "@/lib/upload-limits";

export const POST = route<{ id: string }>(async ({ db, user, params, request }) => {
  const { file, form } = await readUpload(request, MAX_FILE_BYTES, MAX_FILE_LABEL);
  return addFile(db, user.id, params.id, {
    name: file.name,
    data: Buffer.from(await file.arrayBuffer()),
    kind: form.get("kind") === "image" ? "image" : "attachment",
  });
});

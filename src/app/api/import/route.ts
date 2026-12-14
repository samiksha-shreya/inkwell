import { MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "@/lib/upload-limits";
import { importFile } from "@/lib/server/convert";
import { createDocument } from "@/lib/server/documents";
import { ApiError } from "@/lib/server/errors";
import { route } from "@/lib/server/route";

const FORM_OVERHEAD_BYTES = 10_000;

/**
 * `mode=create` (default) turns the file into a new document.
 * `mode=convert` returns the converted content for the open editor to insert.
 */
export const POST = route(async ({ db, user, request }) => {
  // Reject oversized uploads before buffering them.
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES + FORM_OVERHEAD_BYTES) {
    throw new ApiError(413, `Files can be up to ${MAX_UPLOAD_LABEL}.`);
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "Choose a file to upload.");

  const imported = await importFile(file.name, Buffer.from(await file.arrayBuffer()));
  if (form?.get("mode") === "convert") return { content: imported.content, warnings: imported.warnings };
  const { id } = await createDocument(db, user.id, imported);
  return { id, warnings: imported.warnings };
});

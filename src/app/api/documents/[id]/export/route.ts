import { documentToMarkdown } from "@/lib/server/convert";
import { disposition } from "@/lib/server/download";
import { getDocument } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

export const GET = route<{ id: string }>(async ({ db, user, params, request }) => {
  const { title, content } = await getDocument(db, user.id, params.id);
  return new Response(documentToMarkdown(title, content, new URL(request.url).origin), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": disposition("attachment", `${title}.md`),
    },
  });
});

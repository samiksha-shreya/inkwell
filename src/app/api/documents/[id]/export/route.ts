import { documentToMarkdown } from "@/lib/server/convert";
import { getDocument } from "@/lib/server/documents";
import { route } from "@/lib/server/route";

export const GET = route<{ id: string }>(async ({ db, user, params }) => {
  const { title, content } = await getDocument(db, user.id, params.id);
  const filename = encodeURIComponent(`${title.replace(/[\\/:*?"<>|]/g, "-")}.md`);
  return new Response(documentToMarkdown(title, content), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="document.md"; filename*=UTF-8''${filename}`,
    },
  });
});

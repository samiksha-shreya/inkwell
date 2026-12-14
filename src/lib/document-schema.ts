import { getSchema, type JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

/**
 * The single definition of what a document may contain. The browser editor, the
 * file importer, the exporter and server-side validation all use it, so nothing
 * can be stored that the editor cannot open.
 */
export const documentExtensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
];

const schema = getSchema(documentExtensions);

export const EMPTY_DOCUMENT: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

// Control characters and spaces are ignored because browsers ignore them in URLs too.
const isUnsafeUrl = (url: unknown) =>
  /^(javascript|data|vbscript):/i.test(String(url ?? "").replace(/[\u0000-\u0020]/g, ""));

export function isValidDocument(content: unknown): content is JSONContent {
  try {
    const node = schema.nodeFromJSON(content);
    node.check();
    let safe = node.type.name === "doc";
    node.descendants((child) => {
      if (child.marks.some((mark) => mark.type.name === "link" && isUnsafeUrl(mark.attrs.href))) safe = false;
    });
    return safe;
  } catch {
    return false;
  }
}

/** Plain text with a space between blocks. Used for list previews. */
export function documentText(content: JSONContent): string {
  const parts: string[] = [];
  const visit = (node: JSONContent) => {
    if (node.text) parts.push(node.text);
    node.content?.forEach(visit);
    if (node.type === "paragraph" || node.type === "heading" || node.type === "codeBlock") parts.push(" ");
  };
  visit(content);
  return parts.join("").replace(/\s+/g, " ").trim();
}

import type { JSONContent } from "@tiptap/core";
import { generateHTML, generateJSON } from "@tiptap/html";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import TurndownService from "turndown";
import { documentExtensions, EMPTY_DOCUMENT } from "../document-schema";
import { ACCEPTED_EXTENSIONS, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL } from "../upload-limits";
import { ApiError } from "./errors";
import { imageType } from "./image-type";

export interface ImportedFile {
  title: string;
  /** Image nodes point at `import:<index>` until the images are stored. */
  content: JSONContent;
  images: { name: string; data: Buffer }[];
  /** Things the person should know were lost in conversion. */
  warnings: string[];
}

function htmlToDocument(html: string): JSONContent {
  const clean = sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "hr", "h1", "h2", "h3", "strong", "b", "em", "i", "u", "s", "del",
      "a", "ul", "ol", "li", "blockquote", "pre", "code", "img",
    ],
    allowedAttributes: { a: ["href"], ol: ["start"], code: ["class"], img: ["src", "alt"] },
    allowedSchemesByTag: { img: ["https", "import"] },
    allowedSchemes: ["http", "https", "mailto"],
    // There are no tables in the editor, so keep each cell's text as its own paragraph.
    transformTags: { h4: "h3", h5: "h3", h6: "h3", td: "p", th: "p" },
  });
  const json = generateJSON(clean, documentExtensions) as JSONContent;
  return json.content?.length ? json : EMPTY_DOCUMENT;
}

export function markdownToDocument(markdown: string): JSONContent {
  return htmlToDocument(marked.parse(markdown, { async: false, gfm: true }));
}

function textToDocument(text: string): JSONContent {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\n");
  return {
    type: "doc",
    content: lines.map((line) =>
      line ? { type: "paragraph", content: [{ type: "text", text: line }] } : { type: "paragraph" },
    ),
  };
}

export function documentToMarkdown(title: string, content: JSONContent, origin = ""): string {
  const turndown = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
  });
  turndown.keep(["u"]); // Markdown has no underline; inline HTML survives a re-import.
  turndown.addRule("strike", { filter: ["s", "del"], replacement: (text) => `~~${text}~~` });
  const body = turndown.turndown(generateHTML(content, documentExtensions).replaceAll('src="/', `src="${origin}/`));
  const startsWithTitle = body.startsWith(`# ${title}\n`) || body === `# ${title}`;
  return `${startsWithTitle ? "" : `# ${title}\n\n`}${body}\n`;
}

function decodeText(bytes: Buffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).replaceAll("\0", "");
  } catch {
    throw new ApiError(415, "This file isn't readable text. Save it as UTF-8 and try again.");
  }
}

export async function importFile(name: string, bytes: Buffer): Promise<ImportedFile> {
  const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    throw new ApiError(415, `Inkwell can import ${ACCEPTED_EXTENSIONS.join(", ")} files. "${name}" isn't one of those.`);
  }
  if (bytes.length === 0) throw new ApiError(400, `"${name}" is empty.`);
  if (bytes.length > MAX_UPLOAD_BYTES) throw new ApiError(413, `Files can be up to ${MAX_UPLOAD_LABEL}.`);

  const title = name.slice(0, -extension.length).trim().slice(0, 200) || "Imported document";
  if (extension === ".txt") return { title, content: textToDocument(decodeText(bytes)), images: [], warnings: [] };

  let html: string;
  const images: ImportedFile["images"] = [];
  if (extension === ".docx") {
    try {
      const mammoth = await import("mammoth");
      html = (await mammoth.convertToHtml({ buffer: bytes }, {
        styleMap: ["u => u"],
        convertImage: mammoth.images.imgElement(async (image) => {
          const data = await image.readAsBuffer();
          if (!imageType(data)) return { src: "" };
          images.push({ name: `${title} image ${images.length + 1}`, data });
          return { src: `import:${images.length - 1}` };
        }),
      })).value;
    } catch {
      throw new ApiError(422, `"${name}" couldn't be read as a Word document. It may be damaged or password-protected.`);
    }
  } else {
    html = marked.parse(decodeText(bytes), { async: false, gfm: true });
  }
  const warnings: string[] = [];
  if (/<img\b(?![^>]*\ssrc="(https:\/\/|import:))/i.test(html)) {
    warnings.push("Some images couldn't be imported.");
  }
  if (/<table\b/i.test(html)) warnings.push("Tables were converted to plain paragraphs.");
  return { title, content: htmlToDocument(html), images, warnings };
}

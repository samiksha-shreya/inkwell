"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  Bold, Code, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, RemoveFormatting, Strikethrough, Underline, Undo2,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

const isMac = typeof navigator !== "undefined" && /Mac/.test(navigator.platform);
const mod = isMac ? "⌘" : "Ctrl+";

function ToolButton({
  label, shortcut, active, disabled, onClick, children,
}: { label: string; shortcut?: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={`rounded-md p-1.5 ${active ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--ink)] hover:bg-[var(--hover)]"} disabled:opacity-35`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden />;

export function Toolbar({ editor, onImages }: { editor: Editor; onImages: (files: File[]) => void }) {
  const imageInput = useRef<HTMLInputElement>(null);
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 1 }) ? "h1"
        : e.isActive("heading", { level: 2 }) ? "h2"
        : e.isActive("heading", { level: 3 }) ? "h3"
        : e.isActive("codeBlock") ? "code" : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const chain = () => editor.chain().focus();

  function setBlock(value: string) {
    if (value === "p") chain().setParagraph().run();
    else if (value === "code") chain().setCodeBlock().run();
    else chain().setHeading({ level: Number(value[1]) as 1 | 2 | 3 }).run();
  }

  function openLink() {
    setHref((editor.getAttributes("link").href as string | undefined) ?? "");
    setLinkOpen(true);
  }

  function applyLink(event: React.FormEvent) {
    event.preventDefault();
    const value = href.trim();
    if (!value) chain().extendMarkRange("link").unsetLink().run();
    else {
      const address = /^(https?:|mailto:)/i.test(value) ? value : `https://${value}`;
      if (editor.state.selection.empty && !state.link) {
        chain().insertContent({ type: "text", text: value, marks: [{ type: "link", attrs: { href: address } }] }).run();
      } else chain().extendMarkRange("link").setLink({ href: address }).run();
    }
    setLinkOpen(false);
  }

  return (
    <div role="toolbar" aria-label="Formatting" className="relative flex flex-wrap items-center gap-0.5">
      <ToolButton label="Undo" shortcut={`${mod}Z`} disabled={!state.canUndo} onClick={() => chain().undo().run()}><Undo2 size={17} /></ToolButton>
      <ToolButton label="Redo" shortcut={`${mod}Shift+Z`} disabled={!state.canRedo} onClick={() => chain().redo().run()}><Redo2 size={17} /></ToolButton>
      <Divider />
      <label className="sr-only" htmlFor="block-style">Text style</label>
      <select
        id="block-style"
        value={state.block}
        onChange={(e) => setBlock(e.target.value)}
        className="rounded-md border border-transparent bg-transparent px-1.5 py-1 text-sm hover:bg-[var(--hover)]"
      >
        <option value="p">Normal text</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="code">Code block</option>
      </select>
      <Divider />
      <ToolButton label="Bold" shortcut={`${mod}B`} active={state.bold} onClick={() => chain().toggleBold().run()}><Bold size={17} /></ToolButton>
      <ToolButton label="Italic" shortcut={`${mod}I`} active={state.italic} onClick={() => chain().toggleItalic().run()}><Italic size={17} /></ToolButton>
      <ToolButton label="Underline" shortcut={`${mod}U`} active={state.underline} onClick={() => chain().toggleUnderline().run()}><Underline size={17} /></ToolButton>
      <ToolButton label="Strikethrough" shortcut={`${mod}Shift+S`} active={state.strike} onClick={() => chain().toggleStrike().run()}><Strikethrough size={17} /></ToolButton>
      <ToolButton label="Inline code" shortcut={`${mod}E`} active={state.code} onClick={() => chain().toggleCode().run()}><Code size={17} /></ToolButton>
      <ToolButton label="Link" active={state.link} onClick={openLink}><Link2 size={17} /></ToolButton>
      <ToolButton label="Insert image" onClick={() => imageInput.current?.click()}><ImagePlus size={17} /></ToolButton>
      <input
        ref={imageInput}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        multiple
        hidden
        aria-label="Insert image"
        onChange={(e) => {
          onImages([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      <Divider />
      <ToolButton label="Bulleted list" shortcut={`${mod}Shift+8`} active={state.bullet} onClick={() => chain().toggleBulletList().run()}><List size={17} /></ToolButton>
      <ToolButton label="Numbered list" shortcut={`${mod}Shift+7`} active={state.ordered} onClick={() => chain().toggleOrderedList().run()}><ListOrdered size={17} /></ToolButton>
      <ToolButton label="Quote" shortcut={`${mod}Shift+B`} active={state.quote} onClick={() => chain().toggleBlockquote().run()}><Quote size={17} /></ToolButton>
      <ToolButton label="Divider line" onClick={() => chain().setHorizontalRule().run()}><Minus size={17} /></ToolButton>
      <ToolButton label="Clear formatting" onClick={() => chain().unsetAllMarks().clearNodes().run()}><RemoveFormatting size={17} /></ToolButton>

      {linkOpen && (
        <form onSubmit={applyLink} className="absolute left-0 top-full z-30 mt-2 flex w-80 gap-2 rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-2 shadow-xl">
          <label className="sr-only" htmlFor="link-href">Link address</label>
          <input
            id="link-href"
            autoFocus
            className="input"
            placeholder="https://example.com"
            value={href}
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setLinkOpen(false)}
          />
          <button className="btn btn-primary" type="submit">{href.trim() ? "Apply" : "Remove"}</button>
        </form>
      )}
    </div>
  );
}

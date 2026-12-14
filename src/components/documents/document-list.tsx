"use client";

import { FileText, Plus, Search, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type DragEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { toast } from "@/components/ui/toast";
import { ACCEPT_HINT, precheckFile, UploadButton } from "@/components/ui/upload-button";
import { api, errorMessage } from "@/lib/api";
import { ROLE_LABEL, timeAgo } from "@/lib/format";
import type { DocumentSummary } from "@/lib/types";

type Filter = "all" | "owned" | "shared";

export function DocumentList({ documents: initial }: { documents: DocumentSummary[] }) {
  const router = useRouter();
  const [documents, setDocuments] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [dragging, setDragging] = useState(false);

  const owned = documents.filter((d) => d.role === "owner");
  const shared = documents.filter((d) => d.role !== "owner");
  const visible = (filter === "owned" ? owned : filter === "shared" ? shared : documents).filter((d) =>
    `${d.title} ${d.excerpt} ${d.owner.name}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  async function createDocument() {
    setCreating(true);
    try {
      const { id } = await api<{ id: string }>("/api/documents", { method: "POST" });
      router.push(`/documents/${id}`);
    } catch (error) {
      toast(errorMessage(error), "error");
      setCreating(false);
    }
  }

  async function importFile(file: File) {
    const form = new FormData();
    form.append("file", file);
    try {
      const { id, warnings } = await api<{ id: string; warnings: string[] }>("/api/import", { method: "POST", body: form });
      toast(`Imported "${file.name}".${warnings.length ? ` ${warnings.join(" ")}` : ""}`);
      router.push(`/documents/${id}`);
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  }

  async function deleteDocument(document: DocumentSummary) {
    if (!confirm(`Delete "${document.title}" for everyone? This can't be undone.`)) return;
    try {
      await api(`/api/documents/${document.id}`, { method: "DELETE" });
      setDocuments((current) => current.filter((d) => d.id !== document.id));
      toast(`Deleted "${document.title}".`);
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (!file) return;
    const problem = precheckFile(file);
    if (problem) toast(problem, "error");
    else void importFile(file);
  }

  const tabs: [Filter, string, number][] = [
    ["all", "All", documents.length],
    ["owned", "Owned by me", owned.length],
    ["shared", "Shared with me", shared.length],
  ];

  return (
    <main
      className="mx-auto max-w-6xl px-4 pb-24 pt-8"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }}
      onDrop={onDrop}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Import {ACCEPT_HINT}, or drop a file anywhere on this page.</p>
        </div>
        <div className="flex gap-2">
          <UploadButton label="Import file" onFile={importFile} />
          <button className="btn btn-primary" onClick={createDocument} disabled={creating}>
            <Plus size={16} aria-hidden /> {creating ? "Creating…" : "New document"}
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)]">
        <div role="tablist" aria-label="Filter documents" className="-mb-px flex gap-1">
          {tabs.map(([id, label, count]) => (
            <button
              key={id}
              role="tab"
              aria-selected={filter === id}
              onClick={() => setFilter(id)}
              className={`border-b-2 px-3 py-2 text-sm ${filter === id ? "border-[var(--accent)] font-medium text-[var(--ink)]" : "border-transparent text-[var(--muted)] hover:text-[var(--ink)]"}`}
            >
              {label} <span className="ml-1 rounded-full bg-[var(--hover)] px-1.5 text-xs">{count}</span>
            </button>
          ))}
        </div>
        <label className="relative mb-2 w-full sm:w-64">
          <Search size={15} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" aria-hidden />
          <span className="sr-only">Search documents</span>
          <input className="input pl-8" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {visible.length === 0 ? (
        <EmptyState filter={filter} searching={query.trim() !== ""} />
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((document) => (
            <li key={document.id} className="group relative flex flex-col rounded-xl border border-[var(--line)] bg-[var(--sheet)] p-4 shadow-sm transition hover:border-[var(--accent)] hover:shadow-md">
              <Link href={`/documents/${document.id}`} className="absolute inset-0 rounded-xl" aria-label={`Open ${document.title}`} />
              <div className="flex items-start gap-2">
                <FileText size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                <h2 className="line-clamp-2 flex-1 font-medium">{document.title}</h2>
                {document.role === "owner" && (
                  <button
                    onClick={() => deleteDocument(document)}
                    className="relative z-10 rounded p-1 text-[var(--muted)] opacity-0 hover:bg-[var(--hover)] hover:text-[var(--danger)] focus:opacity-100 group-hover:opacity-100"
                    aria-label={`Delete ${document.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
              <p className="mt-2 line-clamp-3 min-h-[3.75rem] font-serif text-sm text-[var(--muted)]">
                {document.excerpt || <em>Empty document</em>}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
                {document.role === "owner" ? (
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-medium text-[var(--accent)]">
                    Owned by you{document.sharedWithCount > 0 && <> · <Users size={11} className="inline" aria-label="shared with" /> {document.sharedWithCount}</>}
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 rounded-full bg-[var(--hover)] px-2 py-0.5 font-medium text-[var(--ink)]">
                    <Avatar user={document.owner} size={14} /> Shared by {document.owner.name.split(" ")[0]} · {ROLE_LABEL[document.role]}
                  </span>
                )}
                <span className="ml-auto" title={new Date(document.updatedAt).toLocaleString()}>
                  {timeAgo(document.updatedAt)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[var(--accent)]/15 p-6">
          <div className="rounded-2xl border-2 border-dashed border-[var(--accent)] bg-[var(--sheet)] px-10 py-8 text-center shadow-xl">
            <p className="font-medium">Drop to create a document</p>
            <p className="mt-1 text-sm text-[var(--muted)]">{ACCEPT_HINT}</p>
          </div>
        </div>
      )}
    </main>
  );
}

function EmptyState({ filter, searching }: { filter: Filter; searching: boolean }) {
  const message = searching
    ? "No documents match your search."
    : filter === "shared"
      ? "Nothing has been shared with you yet. When someone shares a document, it appears here."
      : "You don't have any documents yet. Create one or import a file to get started.";
  return <p className="mt-16 text-center text-[var(--muted)]">{message}</p>;
}

"use client";

import { Check, Link2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { Modal } from "@/components/modal";
import { toast } from "@/components/toast";
import { api, errorMessage } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/format";
import type { Collaborator, Role, ShareRole, User } from "@/lib/types";

export function ShareDialog({
  documentId, title, role, user, users, onClose,
}: { documentId: string; title: string; role: Role; user: User; users: User[]; onClose: () => void }) {
  const router = useRouter();
  const [collaborators, setCollaborators] = useState<Collaborator[] | null>(null);
  const [email, setEmail] = useState("");
  const [newRole, setNewRole] = useState<ShareRole>("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const isOwner = role === "owner";
  const url = `/api/documents/${documentId}/shares`;

  useEffect(() => {
    api<Collaborator[]>(url).then(setCollaborators, (e) => setError(errorMessage(e)));
  }, [url]);

  const suggestions = users.filter((u) => !collaborators?.some((c) => c.user.id === u.id));

  async function grant(targetEmail: string, targetRole: ShareRole) {
    setBusy(true);
    setError(null);
    try {
      setCollaborators(await api<Collaborator[]>(url, { method: "POST", json: { email: targetEmail, role: targetRole } }));
      return true;
    } catch (e) {
      setError(errorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function invite(event: React.FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) return setError("Enter an email address, like ben@inkwell.test.");
    if (await grant(value, newRole)) {
      toast(`Shared with ${value}.`);
      setEmail("");
    }
  }

  async function remove(target: User) {
    const leaving = target.id === user.id;
    if (leaving && !confirm(`Leave "${title}"? You'll lose access until the owner shares it again.`)) return;
    try {
      await api(url, { method: "DELETE", json: { userId: target.id } });
      if (leaving) {
        router.push("/documents");
        return;
      }
      setCollaborators((current) => current?.filter((c) => c.user.id !== target.id) ?? null);
      toast(`${target.name} no longer has access.`);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal title={`Share "${title}"`} onClose={onClose}>
      {isOwner ? (
        <form onSubmit={invite} className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="share-email">Email address</label>
          <input
            id="share-email"
            className="input min-w-0 flex-1"
            placeholder="Add people by email"
            list="share-suggestions"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
          />
          <datalist id="share-suggestions">
            {suggestions.map((u) => <option key={u.id} value={u.email}>{u.name}</option>)}
          </datalist>
          <label className="sr-only" htmlFor="share-role">Access</label>
          <select id="share-role" className="input w-auto" value={newRole} onChange={(e) => setNewRole(e.target.value as ShareRole)}>
            <option value="editor">Can edit</option>
            <option value="viewer">Can view</option>
          </select>
          <button className="btn btn-primary" disabled={busy}>Share</button>
        </form>
      ) : (
        <p className="rounded-lg bg-[var(--hover)] px-3 py-2 text-sm">Only the owner can change who has access.</p>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-[var(--danger)]">{error}</p>}
      {isOwner && suggestions.length > 0 && (
        <p className="mt-2 text-xs text-[var(--muted)]">
          Demo accounts: {suggestions.map((u) => u.email).join(", ")}
        </p>
      )}

      <h3 className="mb-2 mt-5 text-sm font-medium">People with access</h3>
      {!collaborators ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : (
        <ul className="space-y-1">
          {collaborators.map(({ user: person, role: personRole }) => (
            <li key={person.id} className="flex items-center gap-3 rounded-lg px-1 py-1.5">
              <Avatar user={person} size={32} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{person.name}{person.id === user.id && " (you)"}</span>
                <span className="block truncate text-xs text-[var(--muted)]">{person.email}</span>
              </span>
              {isOwner && personRole !== "owner" ? (
                <>
                  <label className="sr-only" htmlFor={`role-${person.id}`}>Access for {person.name}</label>
                  <select
                    id={`role-${person.id}`}
                    className="rounded-md bg-transparent px-1 py-1 text-sm hover:bg-[var(--hover)]"
                    value={personRole}
                    onChange={(e) => grant(person.email, e.target.value as ShareRole)}
                  >
                    <option value="editor">Can edit</option>
                    <option value="viewer">Can view</option>
                  </select>
                  <button onClick={() => remove(person)} className="rounded p-1 text-[var(--muted)] hover:text-[var(--danger)]" aria-label={`Remove ${person.name}`}>
                    <Trash2 size={15} />
                  </button>
                </>
              ) : (
                <span className="text-sm text-[var(--muted)]">{ROLE_LABEL[personRole]}</span>
              )}
              {!isOwner && person.id === user.id && (
                <button onClick={() => remove(person)} className="btn btn-ghost text-xs">Leave</button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
        <p className="text-xs text-[var(--muted)]">Only people listed above can open the link.</p>
        <button className="btn" onClick={copyLink}>
          {copied ? <Check size={15} aria-hidden /> : <Link2 size={15} aria-hidden />} {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </Modal>
  );
}

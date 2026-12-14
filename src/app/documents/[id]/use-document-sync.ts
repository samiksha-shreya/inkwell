"use client";

import type { Editor, JSONContent } from "@tiptap/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, RequestError } from "@/lib/api";
import type { DocumentDetail, Role, SyncResult, User } from "@/lib/types";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error" | "conflict" | "lost-access";

export interface Conflict { message: string; version: number }

const SAVE_DELAY_MS = 800;
const RETRY_DELAY_MS = 4000;
const SYNC_INTERVAL_MS = 4000;

/**
 * Autosave plus a polling heartbeat. Saves are serial and carry the version they
 * were based on, so the server can refuse one that would overwrite someone else's
 * newer work. Remote changes are applied only when there are no local edits.
 */
export function useDocumentSync(editor: Editor | null, initial: DocumentDetail) {
  const version = useRef(initial.version);
  const dirty = useRef(false);
  const saving = useRef(false);
  const conflictRef = useRef<Conflict | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saveRef = useRef<(overwrite?: boolean) => Promise<void>>(async () => {});
  const schedule = (delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void saveRef.current(), delay);
  };

  const [status, setStatus] = useState<SaveStatus>("saved");
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [role, setRole] = useState<Role>(initial.role);
  const [present, setPresent] = useState<User[]>([]);
  const [remote, setRemote] = useState({ title: initial.title, updatedByName: initial.updatedByName, updatedAt: initial.updatedAt });
  const [notice, setNotice] = useState<string | null>(null);

  const openConflict = (next: Conflict | null) => {
    conflictRef.current = next;
    setConflict(next);
  };

  const replaceContent = useCallback((content: JSONContent, newVersion: number) => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    editor.commands.setContent(content, { emitUpdate: false });
    const max = editor.state.doc.content.size;
    editor.commands.setTextSelection({ from: Math.min(from, max), to: Math.min(to, max) });
    version.current = newVersion;
    dirty.current = false;
  }, [editor]);

  const save = useCallback(async (overwrite = false): Promise<void> => {
    if (!editor || saving.current || (!dirty.current && !overwrite) || (conflictRef.current && !overwrite)) return;
    clearTimeout(timer.current);
    saving.current = true;
    dirty.current = false;
    setStatus("saving");
    const baseVersion = overwrite && conflictRef.current ? conflictRef.current.version : version.current;
    try {
      const result = await api<{ version: number; updatedAt: string }>(`/api/documents/${initial.id}`, {
        method: "PATCH",
        json: { content: editor.getJSON(), baseVersion, overwrite },
      });
      version.current = result.version;
      openConflict(null);
      setStatus(dirty.current ? "unsaved" : "saved");
    } catch (error) {
      dirty.current = true;
      if (error instanceof RequestError && error.status === 409) {
        openConflict({ message: error.message, version: Number(error.body.currentVersion) });
        setStatus("conflict");
      } else if (error instanceof RequestError && (error.status === 403 || error.status === 404)) {
        setStatus("lost-access");
        if (error.status === 403) setRole("viewer");
        setNotice(error.message);
      } else {
        setStatus("error");
        schedule(RETRY_DELAY_MS);
      }
    } finally {
      saving.current = false;
    }
    if (dirty.current && !conflictRef.current) schedule(SAVE_DELAY_MS);
  }, [editor, initial.id]);
  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  /** Call on every local edit. */
  const markDirty = useCallback(() => {
    dirty.current = true;
    if (!conflictRef.current) setStatus("unsaved");
    schedule(SAVE_DELAY_MS);
  }, []);

  const keepMine = useCallback(() => save(true), [save]);

  const useTheirs = useCallback(async () => {
    const latest = await api<DocumentDetail>(`/api/documents/${initial.id}`);
    replaceContent(latest.content, latest.version);
    openConflict(null);
    setStatus("saved");
  }, [initial.id, replaceContent]);

  // Heartbeat: presence, role changes, and other people's saves.
  useEffect(() => {
    if (!editor) return;
    let stopped = false;
    async function tick() {
      if (document.hidden) return;
      try {
        const result = await api<SyncResult>(`/api/documents/${initial.id}/sync`, {
          method: "POST",
          json: { version: version.current },
        });
        if (stopped) return;
        setPresent(result.present);
        setRole(result.role);
        setRemote({ title: result.title, updatedByName: result.updatedByName, updatedAt: result.updatedAt });
        if (result.content && !dirty.current && !saving.current && !conflictRef.current) {
          replaceContent(result.content, result.version);
          setNotice(`${result.updatedByName} made changes. You're looking at the latest version.`);
        }
      } catch (error) {
        if (!stopped && error instanceof RequestError && error.status === 404) {
          setStatus("lost-access");
          setNotice("You no longer have access to this document.");
        }
      }
    }
    void tick();
    const interval = setInterval(tick, SYNC_INTERVAL_MS);
    const onVisible = () => !document.hidden && void tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [editor, initial.id, replaceContent]);

  // Warn before closing with unsaved work, and flush on Cmd/Ctrl+S.
  useEffect(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (dirty.current || saving.current) event.preventDefault();
    };
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("keydown", onKey);
      clearTimeout(timer.current);
    };
  }, [save]);

  return {
    status, conflict, role, present, remote, notice,
    dismissNotice: () => setNotice(null),
    markDirty, keepMine, useTheirs, replaceContent,
  };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { saveDraft } from "@/lib/api";

export type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";

const AUTOSAVE_DELAY_MS = 1000;

// Saves the draft about 1 second after the user stops typing.
// The editor calls markUnsaved() on every change to the text or title.
export function useAutosave(sessionId: string, text: string, title: string) {
  const [status, setStatus] = useState<SaveStatus>("idle");

  const markUnsaved = useCallback(() => setStatus("unsaved"), []);

  // Saves the current text and title right now.
  // useCallback gives a new `save` only when sessionId, text, or title change.
  // Returns true when the save worked, so callers can wait for it (e.g. before "Check my fixes").
  const save = useCallback(async (): Promise<boolean> => {
    setStatus("saving");
    try {
      await saveDraft(sessionId, text, title.trim() || undefined);
      // If the user typed again while we were saving, the status is "unsaved" now.
      // Keep it, so the newer text still gets saved.
      setStatus((current) => (current === "saving" ? "saved" : current));
      return true;
    } catch {
      setStatus((current) => (current === "saving" ? "error" : current));
      return false;
    }
  }, [sessionId, text, title]);

  // Debounce: when status is "unsaved", call save() AUTOSAVE_DELAY_MS after the last change.
  // Each keystroke gives a new `save` (new text), so the effect re-runs: the cleanup
  // clears the old timer and a new wait starts. When status leaves "unsaved"
  // (e.g. saveNow() sets "saving"), the cleanup also clears any waiting timer.
  useEffect(() => {
    if (status !== "unsaved") return;

    const timerId = setTimeout(save, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timerId);
  }, [status, save]);

  return { status, markUnsaved, saveNow: save };
}

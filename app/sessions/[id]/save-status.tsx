"use client";

import type { SaveStatus } from "./use-autosave";

// The autosave label, shared by write and revise mode.
export function SaveStatusText({
  status,
  onRetry,
}: {
  status: SaveStatus;
  onRetry: () => void;
}) {
  if (status === "error") {
    return (
      <span role="alert" className="text-red-700 dark:text-red-400">
        Couldn&apos;t save.{" "}
        <button
          type="button"
          onClick={onRetry}
          className="font-medium underline underline-offset-2"
        >
          Retry
        </button>
      </span>
    );
  }
  const label: Record<Exclude<SaveStatus, "error">, string> = {
    idle: "",
    unsaved: "Unsaved changes",
    saving: "Saving…",
    saved: "Saved",
  };
  // Screen readers only hear "Saved" (and errors, via role="alert" above).
  // Announcing "Unsaved changes" and "Saving…" after every pause in typing is noise.
  return (
    <>
      <span aria-hidden="true">{label[status]}</span>
      <span aria-live="polite" className="sr-only">
        {status === "saved" ? "Saved" : ""}
      </span>
    </>
  );
}

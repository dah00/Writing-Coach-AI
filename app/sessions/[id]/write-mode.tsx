"use client";

import { useState } from "react";
import { countWords } from "@/lib/text";
import { ReviewDialog } from "./review-dialog";
import type { SaveStatus } from "./use-autosave";

export function WriteMode({
  text,
  saveStatus,
  onTextChange,
  onRetrySave,
  onRequestFeedback,
}: {
  text: string;
  saveStatus: SaveStatus;
  onTextChange: (text: string) => void;
  onRetrySave: () => void;
  onRequestFeedback: () => void;
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const words = countWords(text);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        AI is off while you write.
      </p>

      <label htmlFor="draft" className="sr-only">
        Your draft
      </label>
      <textarea
        id="draft"
        value={text}
        onChange={(e) => onTextChange(e.target.value)}
        rows={16}
        placeholder="Start writing here…"
        className="w-full resize-y rounded-lg border border-zinc-300 bg-white p-4 text-base leading-7 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-zinc-800"
      />

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-400">
        <span>
          {words} {words === 1 ? "word" : "words"}
        </span>
        <SaveStatusText status={saveStatus} onRetry={onRetrySave} />
      </div>

      <button
        type="button"
        onClick={() => setDialogOpen(true)}
        disabled={words === 0}
        className="self-start rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        Review my writing
      </button>

      <ReviewDialog
        open={dialogOpen}
        onCancel={() => setDialogOpen(false)}
        onConfirm={() => {
          setDialogOpen(false);
          onRequestFeedback();
        }}
      />
    </div>
  );
}

function SaveStatusText({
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

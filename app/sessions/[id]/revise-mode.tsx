"use client";

import { useRef, useState } from "react";
import { shownStatus } from "@/lib/comment-status";
import { findQuote } from "@/lib/highlight";
import { countWords } from "@/lib/text";
import type { Comment, CommentStatus } from "@/lib/types";
import {
  CommentCard,
  CommentGroups,
  primaryButton,
  secondaryButton,
} from "./comment-ui";
import { SaveStatusText } from "./save-status";
import type { SaveStatus } from "./use-autosave";

const STATUS_BADGE: Record<
  CommentStatus,
  { label: string; className: string }
> = {
  open: {
    label: "Open",
    className: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  edited: {
    label: "Edited, ready to check",
    className: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
  },
  checking: {
    label: "Checking…",
    className:
      "animate-pulse bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  resolved: {
    label: "Resolved",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  },
  "still open": {
    label: "Still open",
    className:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  },
  dismissed: {
    label: "Dismissed",
    className: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
  },
};

export function ReviseMode({
  text,
  comments,
  saveStatus,
  error,
  finishing,
  onTextChange,
  onRetrySave,
  onRevealHint,
  onDismiss,
  onRestore,
  onCheckFixes,
  onFinish,
}: {
  text: string;
  comments: Comment[];
  saveStatus: SaveStatus;
  error: string | null;
  finishing: boolean;
  onTextChange: (text: string) => void;
  onRetrySave: () => void;
  onRevealHint: (commentId: string) => void;
  onDismiss: (commentId: string) => void;
  onRestore: (commentId: string) => void;
  onCheckFixes: () => void;
  onFinish: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const words = countWords(text);

  // Each comment with the status to show right now ("edited" is calculated from the text).
  const shown = comments.map((c) => ({ ...c, status: shownStatus(c, text) }));
  const count = (status: CommentStatus) =>
    shown.filter((c) => c.status === status).length;
  const readyToCheck = count("edited");
  const checking = count("checking") > 0;

  // A textarea can't show highlights, so select the quoted words instead.
  function selectInText(comment: Comment) {
    setSelectedId(comment.id);
    const start = findQuote(text, comment.quote);
    const textarea = textareaRef.current;
    if (start === -1 || !textarea) return;
    textarea.focus();
    textarea.setSelectionRange(start, start + comment.quote.length);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Fix the problems in your own words. Click a quote to find it in your
          text.
        </p>
        <label htmlFor="draft" className="sr-only">
          Your draft
        </label>
        <textarea
          ref={textareaRef}
          id="draft"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          rows={16}
          className="w-full resize-y rounded-lg border border-zinc-300 bg-white p-4 text-base leading-7 outline-none focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:ring-zinc-800"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <span>
            {words} {words === 1 ? "word" : "words"}
          </span>
          <SaveStatusText status={saveStatus} onRetry={onRetrySave} />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCheckFixes}
            disabled={readyToCheck === 0 || checking}
            className={primaryButton}
          >
            {checking ? "Checking…" : `Check my fixes (${readyToCheck})`}
          </button>
          <button
            type="button"
            onClick={onFinish}
            disabled={checking || finishing}
            className={secondaryButton}
          >
            {finishing ? "Finishing…" : "Finish session"}
          </button>
        </div>
      </div>

      <aside aria-label="Comments" className="flex flex-col gap-5">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {count("resolved")} resolved ·{" "}
          {count("open") + count("edited") + count("still open")} to go
          {count("dismissed") > 0 && ` · ${count("dismissed")} dismissed`}
        </p>
        <CommentGroups
          comments={shown}
          renderComment={(comment) => {
            const badge = STATUS_BADGE[comment.status];
            const canDismiss =
              comment.status !== "resolved" &&
              comment.status !== "dismissed" &&
              comment.status !== "checking";
            return (
              <CommentCard
                key={comment.id}
                comment={comment}
                selected={selectedId === comment.id}
                muted={comment.status === "dismissed"}
                borderClass={
                  comment.status === "resolved"
                    ? "border-emerald-300 dark:border-emerald-800"
                    : undefined
                }
                onSelect={() => selectInText(comment)}
                onRevealHint={() => onRevealHint(comment.id)}
                top={
                  <span
                    className={`self-start rounded-full px-2 py-0.5 text-xs font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                }
              >
                {comment.reason &&
                  (comment.status === "resolved" ||
                    comment.status === "still open") && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {comment.reason}
                    </p>
                  )}
                {canDismiss && (
                  <button
                    type="button"
                    onClick={() => onDismiss(comment.id)}
                    className="self-start text-xs text-zinc-500 underline underline-offset-2"
                  >
                    Dismiss (I disagree)
                  </button>
                )}
                {comment.status === "dismissed" && (
                  <button
                    type="button"
                    onClick={() => onRestore(comment.id)}
                    className="self-start text-xs text-zinc-500 underline underline-offset-2"
                  >
                    Restore
                  </button>
                )}
              </CommentCard>
            );
          }}
        />
      </aside>
    </div>
  );
}

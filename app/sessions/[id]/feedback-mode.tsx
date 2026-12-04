"use client";

import { useState } from "react";
import { splitByQuotes } from "@/lib/highlight";
import type { Comment } from "@/lib/types";
import {
  CATEGORY_LABEL,
  CATEGORY_STYLE,
  CommentCard,
  CommentGroups,
  primaryButton,
  secondaryButton,
  Strength,
} from "./comment-ui";

// One value for the whole feedback request, like SessionLoadState.
export type FeedbackState =
  | { status: "reviewing" }
  | { status: "error" }
  | { status: "ready"; strength: string | null; comments: Comment[] };

export function FeedbackMode({
  text,
  feedback,
  onRetry,
  onBackToWriting,
  onRevealHint,
  onStartRevising,
}: {
  text: string;
  feedback: FeedbackState;
  onRetry: () => void;
  onBackToWriting: () => void;
  onRevealHint: (commentId: string) => void;
  onStartRevising: () => void;
}) {
  if (feedback.status === "reviewing") {
    return (
      <div className="flex flex-col gap-4">
        <p
          role="status"
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          <span className="mr-2 inline-block size-2 animate-pulse rounded-full bg-zinc-500" />
          AI is reviewing your writing…
        </p>
        <ReadOnlyText>{text}</ReadOnlyText>
      </div>
    );
  }

  if (feedback.status === "error") {
    return (
      <div className="flex flex-col gap-4">
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-red-200 p-4 dark:border-red-900"
        >
          <p className="font-medium text-red-700 dark:text-red-400">
            Couldn&apos;t get feedback.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Your writing is safe. Try again in a moment.
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onRetry} className={secondaryButton}>
              Try again
            </button>
            <button
              type="button"
              onClick={onBackToWriting}
              className={secondaryButton}
            >
              Back to writing
            </button>
          </div>
        </div>
        <ReadOnlyText>{text}</ReadOnlyText>
      </div>
    );
  }

  if (feedback.comments.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <Strength text={feedback.strength} />
        <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="font-medium">No issues found.</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Nice work. You can keep writing, or read it aloud once more before
            you finish.
          </p>
        </div>
        <ReadOnlyText>{text}</ReadOnlyText>
        <button
          type="button"
          onClick={onBackToWriting}
          className={`self-start ${secondaryButton}`}
        >
          Back to writing
        </button>
      </div>
    );
  }

  return (
    <ReviewedText
      text={text}
      strength={feedback.strength}
      comments={feedback.comments}
      onRevealHint={onRevealHint}
      onStartRevising={onStartRevising}
    />
  );
}

// The main view: text with highlights on the left, comments on the right.
function ReviewedText({
  text,
  strength,
  comments,
  onRevealHint,
  onStartRevising,
}: {
  text: string;
  strength: string | null;
  comments: Comment[];
  onRevealHint: (commentId: string) => void;
  onStartRevising: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const segments = splitByQuotes(text, comments);
  const categoryOf = new Map(comments.map((c) => [c.id, c.category]));

  // Select a comment and scroll its partner (highlight or card) into view.
  function select(commentId: string, scrollTo: "highlight" | "comment") {
    setSelectedId(commentId);
    document
      .getElementById(`${scrollTo}-${commentId}`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        <ReadOnlyText>
          {segments.map((segment, i) => {
            const id = segment.commentId;
            const category = id ? categoryOf.get(id) : undefined;
            if (!id || !category) return <span key={i}>{segment.text}</span>;
            return (
              <button
                key={i}
                id={`highlight-${id}`}
                type="button"
                onClick={() => select(id, "comment")}
                aria-label={`${segment.text}: ${CATEGORY_LABEL[category]} comment`}
                aria-pressed={selectedId === id}
                className={`inline rounded-sm px-0.5 underline decoration-2 underline-offset-4 ${CATEGORY_STYLE[category].mark} ${
                  selectedId === id
                    ? "ring-2 ring-zinc-900 dark:ring-zinc-100"
                    : ""
                }`}
              >
                {segment.text}
              </button>
            );
          })}
        </ReadOnlyText>
        <button
          type="button"
          onClick={onStartRevising}
          className={`self-start ${primaryButton}`}
        >
          Start revising
        </button>
      </div>

      <aside aria-label="Feedback" className="flex flex-col gap-5">
        <Strength text={strength} />
        <CommentGroups
          comments={comments}
          renderComment={(comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              selected={selectedId === comment.id}
              onSelect={() => select(comment.id, "highlight")}
              onRevealHint={() => onRevealHint(comment.id)}
            />
          )}
        />
      </aside>
    </div>
  );
}

function ReadOnlyText({ children }: { children: React.ReactNode }) {
  return (
    <div className="whitespace-pre-wrap rounded-lg border border-zinc-200 p-4 leading-8 dark:border-zinc-800">
      {children}
    </div>
  );
}

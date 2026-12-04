"use client";

import { useState } from "react";
import { splitByQuotes } from "@/lib/highlight";
import type { Comment, CommentCategory, HintLevel } from "@/lib/types";

// One value for the whole feedback request, like SessionLoadState.
export type FeedbackState =
  | { status: "reviewing" }
  | { status: "error" }
  | { status: "ready"; strength: string | null; comments: Comment[] };

const CATEGORY_ORDER: CommentCategory[] = [
  "grammar",
  "vocabulary",
  "expression",
];

const CATEGORY_LABEL: Record<CommentCategory, string> = {
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  expression: "Expression",
};

// Full class names (not built from strings) so Tailwind can find them.
const CATEGORY_STYLE: Record<CommentCategory, { mark: string; dot: string }> = {
  grammar: {
    mark: "bg-rose-100 decoration-rose-500 dark:bg-rose-900/50",
    dot: "bg-rose-500",
  },
  vocabulary: {
    mark: "bg-amber-100 decoration-amber-500 dark:bg-amber-900/50",
    dot: "bg-amber-500",
  },
  expression: {
    mark: "bg-sky-100 decoration-sky-500 dark:bg-sky-900/50",
    dot: "bg-sky-500",
  },
};

const HINT_LABEL: Record<HintLevel, string> = {
  1: "Where to look",
  2: "What kind of problem",
  3: "Why it matters",
};

const secondaryButton =
  "rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900";
const primaryButton =
  "rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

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
        {CATEGORY_ORDER.map((category) => {
          const inCategory = comments.filter((c) => c.category === category);
          if (inCategory.length === 0) return null;
          return (
            <section key={category} className="flex flex-col gap-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <span
                  className={`size-2 rounded-full ${CATEGORY_STYLE[category].dot}`}
                />
                {CATEGORY_LABEL[category]} ({inCategory.length})
              </h2>
              {inCategory.map((comment) => (
                <CommentCard
                  key={comment.id}
                  comment={comment}
                  selected={selectedId === comment.id}
                  onSelect={() => select(comment.id, "highlight")}
                  onRevealHint={() => onRevealHint(comment.id)}
                />
              ))}
            </section>
          );
        })}
      </aside>
    </div>
  );
}

function CommentCard({
  comment,
  selected,
  onSelect,
  onRevealHint,
}: {
  comment: Comment;
  selected: boolean;
  onSelect: () => void;
  onRevealHint: () => void;
}) {
  const levels: HintLevel[] = [1, 2, 3];
  const hintText: Record<HintLevel, string> = {
    1: comment.hints.point,
    2: comment.hints.name,
    3: comment.hints.explain,
  };

  return (
    <article
      id={`comment-${comment.id}`}
      className={`flex flex-col gap-2 rounded-lg border p-3 text-sm ${
        selected
          ? "border-zinc-900 dark:border-zinc-100"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="self-start text-left font-medium underline-offset-4 hover:underline"
      >
        &ldquo;{comment.quote}&rdquo;
      </button>
      <ol className="flex flex-col gap-1.5">
        {levels
          .filter((level) => level <= comment.hintLevelShown)
          .map((level) => (
            <li key={level}>
              <span className="block text-xs text-zinc-500">
                {HINT_LABEL[level]}
              </span>
              {hintText[level]}
            </li>
          ))}
      </ol>
      {comment.hintLevelShown < 3 && (
        <button
          type="button"
          onClick={onRevealHint}
          className="self-start text-xs font-medium underline underline-offset-2"
        >
          More help ({comment.hintLevelShown + 1} of 3)
        </button>
      )}
    </article>
  );
}

function Strength({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-900 dark:bg-emerald-950/40">
      <h2 className="font-semibold text-emerald-800 dark:text-emerald-300">
        What&apos;s working
      </h2>
      <p className="mt-1">{text}</p>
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

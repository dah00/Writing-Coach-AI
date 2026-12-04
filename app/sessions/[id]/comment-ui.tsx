"use client";

import type { Comment, CommentCategory, HintLevel } from "@/lib/types";

// Comment pieces shared by feedback mode and revise mode.

export const CATEGORY_ORDER: CommentCategory[] = [
  "grammar",
  "vocabulary",
  "expression",
];

export const CATEGORY_LABEL: Record<CommentCategory, string> = {
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  expression: "Expression",
};

// Full class names (not built from strings) so Tailwind can find them.
export const CATEGORY_STYLE: Record<
  CommentCategory,
  { mark: string; dot: string }
> = {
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

export const secondaryButton =
  "rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900";
export const primaryButton =
  "rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

// Comments grouped under a heading per category. `renderComment` draws each one.
export function CommentGroups({
  comments,
  renderComment,
}: {
  comments: Comment[];
  renderComment: (comment: Comment) => React.ReactNode;
}) {
  return CATEGORY_ORDER.map((category) => {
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
        {inCategory.map(renderComment)}
      </section>
    );
  });
}

// One comment: its quote, the hint levels revealed so far, and "More help".
// `top` (e.g. a status badge) and `children` (e.g. actions) let each mode add its own parts.
export function CommentCard({
  comment,
  selected,
  muted = false,
  borderClass,
  onSelect,
  onRevealHint,
  top,
  children,
}: {
  comment: Comment;
  selected: boolean;
  muted?: boolean;
  borderClass?: string; // overrides the default border color, e.g. green when resolved
  onSelect: () => void;
  onRevealHint: () => void;
  top?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const levels: HintLevel[] = [1, 2, 3];
  const hintText: Record<HintLevel, string> = {
    1: comment.hints.point,
    2: comment.hints.name,
    3: comment.hints.explain,
  };
  const border = selected
    ? "border-zinc-900 dark:border-zinc-100"
    : (borderClass ?? "border-zinc-200 dark:border-zinc-800");

  return (
    <article
      id={`comment-${comment.id}`}
      className={`flex flex-col gap-2 rounded-lg border p-3 text-sm ${border} ${muted ? "opacity-60" : ""}`}
    >
      {top}
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="self-start text-left font-medium underline-offset-4 hover:underline"
      >
        &ldquo;{comment.quote}&rdquo;
      </button>
      {!muted && (
        <>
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
        </>
      )}
      {children}
    </article>
  );
}

export function Strength({ text }: { text: string | null }) {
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

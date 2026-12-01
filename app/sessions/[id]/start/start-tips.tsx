"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getSession } from "@/lib/api";
import { useDevState } from "@/lib/dev-state";
import { GENRE_INFO } from "@/lib/genres";
import { setSkipStartTips } from "@/lib/preferences";
import type { Session } from "@/lib/types";

// One value describes the whole page state, so impossible mixes
// (like "loading" and "error" at the same time) can't happen.
type LoadState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ready"; session: Session };

export function StartTips() {
  const { id } = useParams<{ id: string }>();
  const devState = useDevState(["loading", "not-found", "error"] as const);
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0); // bump to retry after an error
  const [skipTips, setSkipTips] = useState(false); // saved only when "Start writing" is clicked

  useEffect(() => {
    // Ignore the answer if the user left the page (or retried) before it arrived.
    let ignore = false;
    getSession(id)
      .then((session) => {
        if (!ignore)
          setLoad(
            session ? { status: "ready", session } : { status: "not-found" },
          );
      })
      .catch(() => {
        if (!ignore) setLoad({ status: "error" });
      });
    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  function handleRetry() {
    setLoad({ status: "loading" });
    setAttempt((n) => n + 1);
  }

  const state: LoadState = devState ? { status: devState } : load;

  if (state.status === "loading") {
    return <p className="text-sm text-zinc-500">Loading your session…</p>;
  }

  if (state.status === "not-found") {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          Session not found
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This session doesn&apos;t exist. In this prototype, sessions reset
          when you refresh the page.
        </p>
        <Link
          href="/new"
          className="self-start font-medium underline underline-offset-4"
        >
          Start a new session
        </Link>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div role="alert" className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          Couldn&apos;t load your session
        </h1>
        <button
          type="button"
          onClick={handleRetry}
          className="self-start rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Try again
        </button>
      </div>
    );
  }

  const { session } = state;

  return (
    <div className="flex flex-col gap-10">
      <header>
        <p className="text-sm text-zinc-500">
          {GENRE_INFO[session.genre].label}
          {session.title && ` · ${session.title}`}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Before you start
        </h1>
      </header>

      <section aria-labelledby="ways-heading" className="flex flex-col gap-3">
        <h2 id="ways-heading" className="text-lg font-semibold">
          Two ways to start
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <WayCard
            title="Outline first"
            goodWhen="the piece is long, or you already know your main points."
            how="Write your main point in one sentence. Then add one line for each paragraph."
          />
          <WayCard
            title="Draft first"
            goodWhen="you're not sure what you think yet, or the piece is short."
            how="Write freely without stopping. Fix things later."
          />
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          There&apos;s no single best way. Pick the one that fits today.
        </p>
      </section>

      <section aria-labelledby="ai-heading" className="flex flex-col gap-3">
        <h2 id="ai-heading" className="text-lg font-semibold">
          How the AI helps
        </h2>
        <ol className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <FlowStep number={1} title="You write" note="The AI is off." />
          <Arrow />
          <FlowStep
            number={2}
            title="You review"
            note="Read your own work first."
          />
          <Arrow />
          <FlowStep
            number={3}
            title="AI gives hints"
            note="It points and explains. It never rewrites."
          />
        </ol>
      </section>

      <section
        aria-labelledby="checklist-heading"
        className="flex flex-col gap-3"
      >
        <h2 id="checklist-heading" className="text-lg font-semibold">
          Before you ask the AI, check your own work
        </h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>Read it aloud. Stop where it sounds wrong.</li>
          <li>Check your main point. Can you say it in one sentence?</li>
          <li>Check that each paragraph has one job.</li>
        </ul>
      </section>

      <footer className="flex flex-col gap-4 border-t border-zinc-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={skipTips}
            onChange={(e) => setSkipTips(e.target.checked)}
            className="h-4 w-4"
          />
          Don&apos;t show this again
        </label>
        <Link
          href={`/sessions/${session.id}`}
          onClick={() => {
            // Only save "true". The box always starts unchecked, so saving "false"
            // here would silently undo a choice the user made before.
            if (skipTips) setSkipStartTips(true);
          }}
          className="self-start rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 sm:self-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Start writing
        </Link>
      </footer>
    </div>
  );
}

function WayCard({
  title,
  goodWhen,
  how,
}: {
  title: string;
  goodWhen: string;
  how: string;
}) {
  return (
    <article className="rounded-lg border border-zinc-300 p-4 dark:border-zinc-700">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-2 text-sm">
        <span className="font-medium">Good when </span>
        {goodWhen}
      </p>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{how}</p>
    </article>
  );
}

function FlowStep({
  number,
  title,
  note,
}: {
  number: number;
  title: string;
  note: string;
}) {
  return (
    <li className="flex-1 rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
      <p className="text-sm font-medium">
        {number}. {title}
      </p>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{note}</p>
    </li>
  );
}

function Arrow() {
  // Decorative only; screen readers already hear the numbered list.
  return (
    <li aria-hidden="true" className="text-center text-zinc-400">
      <span className="sm:hidden">↓</span>
      <span className="hidden sm:inline">→</span>
    </li>
  );
}

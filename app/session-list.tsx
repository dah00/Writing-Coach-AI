"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { deleteSession, listSessions, type SessionSummary } from "@/lib/api";
import { formatLastEdited } from "@/lib/dates";
import { useDevState } from "@/lib/dev-state";
import { GENRE_INFO } from "@/lib/genres";
import type { SessionStatus } from "@/lib/types";
import { DeleteDialog } from "./delete-dialog";

type ListState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; sessions: SessionSummary[] };

const STATUS_BADGE: Record<
  SessionStatus,
  { label: string; className: string }
> = {
  "in progress": {
    label: "In progress",
    className: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  reviewed: {
    label: "Reviewed",
    className: "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
  },
  finished: {
    label: "Finished",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  },
};

const secondaryButton =
  "rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900";

// The name shown for a session: its title, else its first words, else "Untitled".
function displayName(session: SessionSummary): string {
  return session.title || session.preview || "Untitled";
}

export function SessionList() {
  const devState = useDevState([
    "loading",
    "empty",
    "error",
    "delete-error",
  ] as const);
  const [list, setList] = useState<ListState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0); // bump to retry after an error
  const [toDelete, setToDelete] = useState<SessionSummary | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Same load pattern as useSession: ignore the answer if a newer load started.
  useEffect(() => {
    let ignore = false;
    listSessions()
      .then((sessions) => {
        if (!ignore) setList({ status: "ready", sessions });
      })
      .catch(() => {
        if (!ignore) setList({ status: "error" });
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setList({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  async function confirmDelete() {
    if (!toDelete) return;
    const session = toDelete;
    setToDelete(null);
    setDeleteError(null);
    setDeletingId(session.id);
    try {
      if (devState === "delete-error")
        throw new Error("forced by ?state=delete-error");
      await deleteSession(session.id);
      // Remove it from the list only after the server said yes (not "optimistic").
      setList((current) =>
        current.status === "ready"
          ? {
              ...current,
              sessions: current.sessions.filter((s) => s.id !== session.id),
            }
          : current,
      );
    } catch {
      setDeleteError(`Couldn't delete "${displayName(session)}". Try again.`);
    } finally {
      setDeletingId(null);
    }
  }

  // Dev overrides for ?state=loading, error, empty.
  const shown: ListState =
    devState === "loading" || devState === "error"
      ? { status: devState }
      : devState === "empty"
        ? { status: "ready", sessions: [] }
        : list;

  if (shown.status === "loading") {
    return <p className="mt-8 text-sm text-zinc-500">Loading your sessions…</p>;
  }

  if (shown.status === "error") {
    return (
      <div role="alert" className="mt-8 flex flex-col gap-3">
        <p className="font-medium">Couldn&apos;t load your sessions.</p>
        <button
          type="button"
          onClick={retry}
          className={`self-start ${secondaryButton}`}
        >
          Try again
        </button>
      </div>
    );
  }

  if (shown.sessions.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-start gap-3 rounded-lg border border-dashed border-zinc-300 p-8 dark:border-zinc-700">
        <p className="text-lg font-medium">Start your first piece of writing</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          You write first. The coach helps you find problems, but never writes
          for you.
        </p>
        <Link href="/new" className="font-medium underline underline-offset-4">
          Start a new session
        </Link>
      </div>
    );
  }

  return (
    <>
      {deleteError && (
        <p role="alert" className="mt-6 text-sm text-red-700 dark:text-red-400">
          {deleteError}
        </p>
      )}
      <ul className="mt-6 flex flex-col gap-3">
        {shown.sessions.map((session) => {
          const badge = STATUS_BADGE[session.status];
          return (
            <li
              key={session.id}
              className={`flex items-start justify-between gap-4 rounded-lg border border-zinc-200 p-4 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600 ${
                deletingId === session.id ? "opacity-50" : ""
              }`}
            >
              <Link
                href={`/sessions/${session.id}`}
                className="flex min-w-0 flex-1 flex-col gap-1.5"
              >
                <span
                  className={`truncate font-medium ${session.title ? "" : "text-zinc-600 dark:text-zinc-400"}`}
                >
                  {displayName(session)}
                </span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  <span>{GENRE_INFO[session.genre].label}</span>
                  <span>{formatLastEdited(session.updatedAt)}</span>
                  <span>
                    {session.wordCount}{" "}
                    {session.wordCount === 1 ? "word" : "words"}
                  </span>
                  {session.openComments > 0 && (
                    <span>
                      {session.openComments} open{" "}
                      {session.openComments === 1 ? "comment" : "comments"}
                    </span>
                  )}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setToDelete(session)}
                disabled={deletingId === session.id}
                aria-label={`Delete "${displayName(session)}"`}
                className="shrink-0 text-xs text-zinc-500 underline underline-offset-2 hover:text-red-700 disabled:cursor-not-allowed"
              >
                {deletingId === session.id ? "Deleting…" : "Delete"}
              </button>
            </li>
          );
        })}
      </ul>
      <DeleteDialog
        name={toDelete ? displayName(toDelete) : null}
        onCancel={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}

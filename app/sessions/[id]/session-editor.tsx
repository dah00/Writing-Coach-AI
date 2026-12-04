"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDevState } from "@/lib/dev-state";
import { GENRE_INFO } from "@/lib/genres";
import type { Session, SessionMode } from "@/lib/types";
import { useSession, type SessionLoadState } from "@/lib/use-session";
import {
  SessionLoadError,
  SessionLoading,
  SessionNotFound,
} from "./session-states";
import { useAutosave } from "./use-autosave";
import { WriteMode } from "./write-mode";

const MODE_LABEL: Record<SessionMode, string> = {
  write: "Writing",
  feedback: "Feedback",
  revise: "Revising",
};

export function SessionEditor() {
  const { id } = useParams<{ id: string }>();
  const devState = useDevState([
    "loading",
    "not-found",
    "error",
    "save-error",
  ] as const);
  const { load, retry } = useSession(id);

  const state: SessionLoadState =
    devState && devState !== "save-error" ? { status: devState } : load;

  if (state.status === "loading") return <SessionLoading />;
  if (state.status === "not-found") return <SessionNotFound />;
  if (state.status === "error") return <SessionLoadError onRetry={retry} />;

  // `key` makes React start fresh state if the user opens another session.
  return (
    <Editor
      key={state.session.id}
      session={state.session}
      forceSaveError={devState === "save-error"}
    />
  );
}

// Mounted only once the session is loaded, so its state can start from the session's values.
// The draft (text, title) lives here, not in WriteMode, because every mode uses it.
function Editor({
  session,
  forceSaveError,
}: {
  session: Session;
  forceSaveError: boolean;
}) {
  const [text, setText] = useState(session.text);
  const [title, setTitle] = useState(session.title ?? "");
  const [mode, setMode] = useState<SessionMode>(session.mode);
  const autosave = useAutosave(session.id, text, title);
  const saveStatus = forceSaveError ? "error" : autosave.status;

  function handleTextChange(next: string) {
    setText(next);
    autosave.markUnsaved();
  }

  function handleTitleChange(next: string) {
    setTitle(next);
    autosave.markUnsaved();
  }

  function handleRequestFeedback() {
    // Don't wait for the autosave timer: save the latest text before switching.
    if (autosave.status === "unsaved") void autosave.saveNow();
    setMode("feedback");
  }

  return (
    <div className="flex flex-col gap-6">
      <nav className="flex justify-between text-sm">
        <Link href="/" className="underline underline-offset-4">
          ← All sessions
        </Link>
        <Link
          href={`/sessions/${session.id}/start`}
          className="underline underline-offset-4"
        >
          Show tips
        </Link>
      </nav>

      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-zinc-500">
            {GENRE_INFO[session.genre].label}
          </span>
          <span className="rounded-full border border-zinc-300 px-2 py-0.5 text-xs font-medium dark:border-zinc-700">
            {MODE_LABEL[mode]}
          </span>
        </div>
        <label htmlFor="title" className="sr-only">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          readOnly={mode === "feedback"}
          maxLength={120}
          placeholder="Untitled"
          className="rounded bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-300 dark:focus-visible:ring-zinc-700"
        />
      </header>

      {mode === "write" ? (
        <WriteMode
          text={text}
          saveStatus={saveStatus}
          onTextChange={handleTextChange}
          onRetrySave={() => void autosave.saveNow()}
          onRequestFeedback={handleRequestFeedback}
        />
      ) : (
        <FeedbackPlaceholder text={text} onBack={() => setMode("write")} />
      )}
    </div>
  );
}

// Temporary until page 3b. Keeps the flow from dead-ending.
function FeedbackPlaceholder({
  text,
  onBack,
}: {
  text: string;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="whitespace-pre-wrap rounded-lg border border-zinc-200 p-4 leading-7 dark:border-zinc-800">
        {text}
      </p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Feedback mode is coming in page 3b.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="self-start rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
      >
        Back to writing
      </button>
    </div>
  );
}

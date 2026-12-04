"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { requestFeedback } from "@/lib/api";
import { useDevState } from "@/lib/dev-state";
import { GENRE_INFO } from "@/lib/genres";
import type { HintLevel, Session, SessionMode } from "@/lib/types";
import { useSession, type SessionLoadState } from "@/lib/use-session";
import { FeedbackMode, type FeedbackState } from "./feedback-mode";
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

// Dev-only ?state= values. Load states replace the whole page;
// the others show the loaded editor in a forced state.
const DEV_STATES = [
  "loading",
  "not-found",
  "error",
  "save-error",
  "reviewing",
  "feedback-error",
  "no-issues",
] as const;
type DevState = (typeof DEV_STATES)[number];

export function SessionEditor() {
  const { id } = useParams<{ id: string }>();
  const devState = useDevState(DEV_STATES);
  const { load, retry } = useSession(id);

  const state: SessionLoadState =
    devState === "loading" || devState === "not-found" || devState === "error"
      ? { status: devState }
      : load;

  if (state.status === "loading") return <SessionLoading />;
  if (state.status === "not-found") return <SessionNotFound />;
  if (state.status === "error") return <SessionLoadError onRetry={retry} />;

  // `key` makes React start fresh state if the user opens another session.
  return (
    <Editor
      key={state.session.id}
      session={state.session}
      devState={devState}
    />
  );
}

// Builds the forced feedback state for ?state=reviewing, feedback-error, or no-issues.
function forcedFeedback(devState: DevState | null): FeedbackState | null {
  if (devState === "reviewing") return { status: "reviewing" };
  if (devState === "feedback-error") return { status: "error" };
  if (devState === "no-issues") {
    return {
      status: "ready",
      strength: "Your sentences are clear and easy to follow.",
      comments: [],
    };
  }
  return null;
}

// Mounted only once the session is loaded, so its state can start from the session's values.
// The draft and the feedback live here, not in the mode components, because every mode uses them.
function Editor({
  session,
  devState,
}: {
  session: Session;
  devState: DevState | null;
}) {
  const [text, setText] = useState(session.text);
  const [title, setTitle] = useState(session.title ?? "");
  const [mode, setMode] = useState<SessionMode>(session.mode);
  const [feedback, setFeedback] = useState<FeedbackState>(
    // A session that was already reviewed opens with its saved comments.
    session.strength !== null
      ? {
          status: "ready",
          strength: session.strength,
          comments: session.comments,
        }
      : { status: "reviewing" },
  );
  const latestRequest = useRef(0);
  const autosave = useAutosave(session.id, text, title);

  const forced = forcedFeedback(devState);
  const shownMode: SessionMode = forced ? "feedback" : mode;
  const shownFeedback = forced ?? feedback;
  const saveStatus = devState === "save-error" ? "error" : autosave.status;

  function handleTextChange(next: string) {
    setText(next);
    autosave.markUnsaved();
  }

  function handleTitleChange(next: string) {
    setTitle(next);
    autosave.markUnsaved();
  }

  async function fetchFeedback() {
    // Number each request. If the user retries or goes back and asks again,
    // only the newest answer is used (the same idea as review finding #3).
    const requestId = ++latestRequest.current;
    setFeedback({ status: "reviewing" });
    try {
      const result = await requestFeedback(session.id);
      if (requestId === latestRequest.current)
        setFeedback({ status: "ready", ...result });
    } catch {
      if (requestId === latestRequest.current) setFeedback({ status: "error" });
    }
  }

  function handleRequestFeedback() {
    // Don't wait for the autosave timer: save the latest text before asking.
    // The mock review reads the text after its 2.5 s wait, so the save lands first.
    // (Real ordering is a step 5 note in docs/build-order.md.)
    if (autosave.status === "unsaved") void autosave.saveNow();
    setMode("feedback");
    void fetchFeedback();
  }

  function handleBackToWriting() {
    latestRequest.current++; // ignore any answer still on its way
    setMode("write");
  }

  // Prototype only: revealed levels live in React state, not in the mock "database".
  // Open question for step 2: should the server remember hintLevelShown?
  function handleRevealHint(commentId: string) {
    setFeedback((current) => {
      if (current.status !== "ready") return current;
      return {
        ...current,
        comments: current.comments.map((c) =>
          c.id === commentId && c.hintLevelShown < 3
            ? // Safe cast: hintLevelShown < 3, so +1 is at most 3.
              { ...c, hintLevelShown: (c.hintLevelShown + 1) as HintLevel }
            : c,
        ),
      };
    });
  }

  return (
    <div
      className={`mx-auto flex w-full flex-col gap-6 ${shownMode === "feedback" ? "" : "max-w-3xl"}`}
    >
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
            {MODE_LABEL[shownMode]}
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
          readOnly={shownMode === "feedback"}
          maxLength={120}
          placeholder="Untitled"
          className="rounded bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-300 dark:focus-visible:ring-zinc-700"
        />
      </header>

      {shownMode === "write" && (
        <WriteMode
          text={text}
          saveStatus={saveStatus}
          onTextChange={handleTextChange}
          onRetrySave={() => void autosave.saveNow()}
          onRequestFeedback={handleRequestFeedback}
        />
      )}
      {shownMode === "feedback" && (
        <FeedbackMode
          text={text}
          feedback={shownFeedback}
          onRetry={() => void fetchFeedback()}
          onBackToWriting={handleBackToWriting}
          onRevealHint={handleRevealHint}
          onStartRevising={() => setMode("revise")}
        />
      )}
      {shownMode === "revise" && (
        <RevisePlaceholder onBack={() => setMode("feedback")} />
      )}
    </div>
  );
}

// Temporary until page 3c. Keeps the flow from dead-ending.
function RevisePlaceholder({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Revise mode is coming in page 3c.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="self-start rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
      >
        Back to feedback
      </button>
    </div>
  );
}

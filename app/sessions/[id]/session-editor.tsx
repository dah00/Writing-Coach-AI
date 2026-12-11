"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { finishSession, requestFeedback, verifyFixes } from "@/lib/api";
import { shownStatus } from "@/lib/comment-status";
import { useDevState } from "@/lib/dev-state";
import { GENRE_INFO } from "@/lib/genres";
import type { Comment, HintLevel, Session, SessionMode } from "@/lib/types";
import { useSession, type SessionLoadState } from "@/lib/use-session";
import { FeedbackMode, type FeedbackState } from "./feedback-mode";
import { ReviseMode } from "./revise-mode";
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
  const [actionError, setActionError] = useState<string | null>(null); // revise mode
  const [finishing, setFinishing] = useState(false);
  const latestRequest = useRef(0);
  const autosave = useAutosave(session.id, text, title);
  const router = useRouter();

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
      // The review reads the saved text, so save first and wait for it.
      // (Without this, the request can send the text from before the last edit.)
      if (autosave.status === "unsaved" && !(await autosave.saveNow()))
        throw new Error("save failed");
      const result = await requestFeedback(session.id);
      if (requestId === latestRequest.current)
        setFeedback({ status: "ready", ...result });
    } catch {
      if (requestId === latestRequest.current) setFeedback({ status: "error" });
    }
  }

  function handleRequestFeedback() {
    // fetchFeedback() saves the latest text first, without waiting for the autosave timer.
    setMode("feedback");
    void fetchFeedback();
  }

  function handleBackToWriting() {
    latestRequest.current++; // ignore any answer still on its way
    setMode("write");
  }

  // Changes the comments for which `pick` is true. Does nothing before feedback is ready.
  function updateComments(
    pick: (c: Comment) => boolean,
    change: (c: Comment) => Comment,
  ) {
    setFeedback((current) =>
      current.status !== "ready"
        ? current
        : {
            ...current,
            comments: current.comments.map((c) => (pick(c) ? change(c) : c)),
          },
    );
  }

  // Prototype only: revealed levels and dismissals live in React state, not in the mock "database".
  // Open question for step 2: should the server remember hintLevelShown and dismissals?
  function handleRevealHint(commentId: string) {
    updateComments(
      (c) => c.id === commentId && c.hintLevelShown < 3,
      // Safe cast: hintLevelShown < 3, so +1 is at most 3.
      (c) => ({ ...c, hintLevelShown: (c.hintLevelShown + 1) as HintLevel }),
    );
  }

  function handleDismiss(commentId: string) {
    updateComments(
      (c) => c.id === commentId,
      (c) => ({ ...c, status: "dismissed" }),
    );
  }

  function handleRestore(commentId: string) {
    // Back to "open"; shownStatus() turns it into "edited" if the words have changed.
    updateComments(
      (c) => c.id === commentId,
      (c) => ({ ...c, status: "open" }),
    );
  }

  async function handleCheckFixes() {
    if (feedback.status !== "ready") return;
    const ids = feedback.comments
      .filter((c) => shownStatus(c, text) === "edited")
      .map((c) => c.id);
    if (ids.length === 0) return;
    setActionError(null);

    // The check reads the saved text, so save first and wait for it.
    if (!(await autosave.saveNow())) {
      setActionError("Couldn't save your text, so your fixes weren't checked.");
      return;
    }
    updateComments(
      (c) => ids.includes(c.id),
      (c) => ({ ...c, status: "checking" }),
    );
    try {
      const checked = new Map(
        (await verifyFixes(session.id, ids)).map((c) => [c.id, c]),
      );
      updateComments(
        (c) => checked.has(c.id),
        (c) => {
          const result = checked.get(c.id) ?? c;
          return {
            ...c,
            status: result.status,
            reason: result.reason,
            quote: result.quote,
          };
        },
      );
    } catch {
      // Back to "open"; shownStatus() shows them as "edited" again, ready for another try.
      updateComments(
        (c) => ids.includes(c.id),
        (c) => ({ ...c, status: "open" }),
      );
      setActionError("Couldn't check your fixes. Try again in a moment.");
    }
  }

  async function handleFinish() {
    setActionError(null);
    setFinishing(true);
    try {
      if (!(await autosave.saveNow())) throw new Error("save failed");
      await finishSession(session.id);
      router.push("/");
    } catch {
      setFinishing(false);
      setActionError(
        "Couldn't finish the session. Your text is still here; try again.",
      );
    }
  }

  return (
    <div
      className={`mx-auto flex w-full flex-col gap-6 ${shownMode === "write" ? "max-w-3xl" : ""}`}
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
        <ReviseMode
          text={text}
          comments={
            shownFeedback.status === "ready" ? shownFeedback.comments : []
          }
          saveStatus={saveStatus}
          error={actionError}
          finishing={finishing}
          onTextChange={handleTextChange}
          onRetrySave={() => void autosave.saveNow()}
          onRevealHint={handleRevealHint}
          onDismiss={handleDismiss}
          onRestore={handleRestore}
          onCheckFixes={() => void handleCheckFixes()}
          onFinish={() => void handleFinish()}
        />
      )}
    </div>
  );
}

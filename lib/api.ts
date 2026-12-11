import { countWords } from "@/lib/text";
import type { Comment, Genre, Session, SessionStatus } from "@/lib/types";
import { mockCheckFix } from "@/lib/mock/feedback";
import { mockSessions } from "@/lib/mock/sessions";

// What one review returns: "What's working" plus the comments.
export type Feedback = Pick<Session, "strength" | "comments">;

// The only door to data. Pages call these functions and never touch mock data.
// In step 2 the inside of each function becomes a fetch() to an API route;
// the function names and types stay the same, so the pages don't change.

const MOCK_DELAY_MS = 500;

// Fake network wait, so loading states are visible.
function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// TODO(human): replace mock with a real API call in step 2
export async function createSession(
  genre: Genre,
  title?: string,
): Promise<Session> {
  await delay();
  const session: Session = {
    id: crypto.randomUUID(),
    title,
    genre,
    text: "",
    mode: "write",
    status: "in progress",
    strength: null,
    updatedAt: new Date().toISOString(),
    comments: [],
  };
  mockSessions.push(session);
  return structuredClone(session);
}

// TODO(human): replace mock with a real API call
// Returns null when the session doesn't exist (an expected case, not an error).
// Throws only when something goes wrong (later: network or server errors).
export async function getSession(id: string): Promise<Session | null> {
  await delay();
  const session = mockSessions.find((s) => s.id === id);
  // Return a copy, like a real network response. The page must not hold
  // the same object that the mock "database" changes.
  return session ? structuredClone(session) : null;
}

// TODO(human): replace mock with a real API call
// Saves the draft text and title. Throws if the session doesn't exist.
export async function saveDraft(
  id: string,
  text: string,
  title?: string,
): Promise<{ updatedAt: string }> {
  await delay();
  const session = mockSessions.find((s) => s.id === id);
  if (!session) throw new Error(`Session ${id} not found`);
  session.text = text;
  session.title = title;
  session.updatedAt = new Date().toISOString();
  return { updatedAt: session.updatedAt };
}

// Reviews the saved text. Returns one strength and hint-only comments.
// Throws if the session doesn't exist, or if the server answers with an error.
// Step 3 will change only the route; this function stays the same.
export async function requestFeedback(id: string): Promise<Feedback> {
  const session = mockSessions.find((s) => s.id === id);
  if (!session) throw new Error(`Session ${id} not found`);

  // Send only what the route needs. The server creates the comments itself.
  const res = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: session.id,
      genre: session.genre,
      text: session.text,
    }),
  });

  // fetch() doesn't throw on 400 or 500, so check the status ourselves.
  // Every error from the route has the shape { error: string, issues?: [...] }.
  if (!res.ok) {
    const body: { error?: string } = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Feedback failed (${res.status})`);
  }

  // Our own route built this with mockReview, so we trust its shape here.
  // Step 3: the route validates the AI's answer with Zod before sending it.
  const feedback = (await res.json()) as Feedback;

  // Still the browser's mock "database" until step 5.
  session.strength = feedback.strength;
  session.comments = feedback.comments;
  session.mode = "feedback";
  session.status = "reviewed";
  session.updatedAt = new Date().toISOString();
  return structuredClone(feedback);
}

const CHECK_DELAY_MS = 2000;

// TODO(human): replace mock with a real API call (step 2), then real AI (step 3)
// "Check my fixes": re-checks the given comments against the saved text.
// Returns those comments with their new status ("resolved" or "still open"),
// a short reason, and maybe a new quote. Throws if the session doesn't exist.
export async function verifyFixes(id: string, commentIds: string[]): Promise<Comment[]> {
  await delay(CHECK_DELAY_MS);
  const session = mockSessions.find((s) => s.id === id);
  if (!session) throw new Error(`Session ${id} not found`);
  const checked: Comment[] = [];
  for (const comment of session.comments) {
    if (!commentIds.includes(comment.id)) continue;
    Object.assign(comment, mockCheckFix(comment, session.text));
    checked.push(comment);
  }
  session.updatedAt = new Date().toISOString();
  return structuredClone(checked);
}

// TODO(human): replace mock with a real API call
// "Finish session": marks the session as finished. Throws if it doesn't exist.
export async function finishSession(id: string): Promise<void> {
  await delay();
  const session = mockSessions.find((s) => s.id === id);
  if (!session) throw new Error(`Session ${id} not found`);
  session.status = "finished";
  session.updatedAt = new Date().toISOString();
}

// One row on the history page. A list returns summaries, not full sessions:
// the page doesn't need every draft's full text and comments.
export interface SessionSummary {
  id: string;
  title?: string;
  preview: string; // the first words of the text, for sessions without a title
  genre: Genre;
  status: SessionStatus;
  updatedAt: string;
  wordCount: number;
  openComments: number; // comments not resolved or dismissed
}

const PREVIEW_WORDS = 8;

// TODO(human): replace mock with a real API call
// All sessions, most recently edited first.
export async function listSessions(): Promise<SessionSummary[]> {
  await delay();
  return mockSessions
    .map((s): SessionSummary => {
      const words = s.text.trim().split(/\s+/).filter(Boolean);
      return {
        id: s.id,
        title: s.title,
        preview: words.slice(0, PREVIEW_WORDS).join(" ") + (words.length > PREVIEW_WORDS ? "…" : ""),
        genre: s.genre,
        status: s.status,
        updatedAt: s.updatedAt,
        wordCount: countWords(s.text),
        openComments: s.comments.filter((c) => c.status !== "resolved" && c.status !== "dismissed")
          .length,
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

// TODO(human): replace mock with a real API call
// Deletes a session and its comments. Throws if it doesn't exist.
export async function deleteSession(id: string): Promise<void> {
  await delay();
  const index = mockSessions.findIndex((s) => s.id === id);
  if (index === -1) throw new Error(`Session ${id} not found`);
  mockSessions.splice(index, 1);
}

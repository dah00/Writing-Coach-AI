import type { Genre, Session } from "@/lib/types";
import { mockSessions } from "@/lib/mock/sessions";

// The only door to data. Pages call these functions and never touch mock data.
// In step 2 the inside of each function becomes a fetch() to an API route;
// the function names and types stay the same, so the pages don't change.

const MOCK_DELAY_MS = 500;

// Fake network wait, so loading states are visible.
function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// TODO(human): replace mock with a real API call in step 2
export async function createSession(genre: Genre, title?: string): Promise<Session> {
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
  return session;
}

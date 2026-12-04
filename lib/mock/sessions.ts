import type { Session } from "@/lib/types";

// In-memory mock "database". It lives in the browser tab:
// it survives clicking between pages, and resets on refresh (step 5 fixes that).
// Only lib/api.ts may import this file. Pages never do.
export const mockSessions: Session[] = [
  {
    id: "s-essay-1",
    title: "Why cities need more trees",
    genre: "essay",
    text: "Cities are getting very hot every summer. There are a lot of reasons for this. trees can help, because they give shade and cool the air.",
    mode: "write",
    status: "in progress",
    strength: null,
    updatedAt: "2026-11-28T18:30:00Z",
    comments: [],
  },
  {
    id: "s-email-1",
    genre: "email",
    text: "Hi Maria, I wanted to ask if we can move our meeting to Thursday.",
    mode: "write",
    status: "in progress",
    strength: null,
    updatedAt: "2026-11-29T09:15:00Z",
    comments: [],
  },
];

// Shared types for the app.
// The UI prototype uses them now (mock data in lib/mock/).
// Later they describe the API responses (step 2), the AI's JSON output (step 3),
// and the database tables (step 5). So choose names and fields with care.

export const GENRES = [
  "essay",
  "email",
  "cover letter",
  "writing assignment",
  "journal",
  "other",
] as const;

export type Genre = (typeof GENRES)[number];

export type SessionMode = "write" | "feedback" | "revise";

export type SessionStatus = "in progress" | "reviewed" | "finished";

// One list for the type, the Zod schema of the AI's answer, and the UI.
// The order is also the order of the sections in the feedback panel.
export const CATEGORIES = ["grammar", "vocabulary", "expression"] as const;

export type CommentCategory = (typeof CATEGORIES)[number];

export type CommentStatus =
  | "open" // not touched yet
  | "edited" // the user changed the quoted words
  | "checking" // "Check my fixes" is running
  | "resolved" // the fix worked (green, with a reason)
  | "still open" // checked, but the problem is still there (with a reason)
  | "dismissed"; // the user disagrees with the comment

export type HintLevel = 1 | 2 | 3;

export interface Session {
  id: string;
  title?: string;
  genre: Genre;
  text: string;
  mode: SessionMode;
  status: SessionStatus;
  strength: string | null; // "What's working". null until the first feedback.
  updatedAt: string; // ISO date, e.g. "2026-11-30T09:00:00Z". JSON has no Date type.
  comments: Comment[];
}

export interface Comment {
  id: string;
  sessionId: string;
  quote: string; // the exact words from the text this comment is about
  category: CommentCategory;
  hints: { point: string; name: string; explain: string }; // the 3 hint levels. Never a corrected sentence.
  hintLevelShown: HintLevel; // how many levels the user has revealed
  status: CommentStatus;
  reason?: string; // set by "Check my fixes": why it's resolved or still open
}

// What one review returns: "What's working" plus the comments.
// Shared by the API route (builds it) and lib/api.ts (receives it).
export type Feedback = Pick<Session, "strength" | "comments">;

import { findQuote } from "@/lib/highlight";
import type { Comment, CommentStatus } from "@/lib/types";

// The status to show for a comment while the user revises.
// "edited" is not stored: it is calculated from the text. If the quoted words
// are gone from the text, the user has changed them, so the comment is ready to check.
// Prototype rule (spec 3c): match by quoted words. Step 7 tracks real positions.
export function shownStatus(comment: Comment, text: string): CommentStatus {
  const canBeEdited =
    comment.status === "open" || comment.status === "still open";
  if (canBeEdited && findQuote(text, comment.quote) === -1) return "edited";
  return comment.status;
}

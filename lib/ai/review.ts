import { z } from "zod";
import { generateStructured } from "@/lib/ai/client";
import { buildReviewMessage, REVIEW_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { findQuote } from "@/lib/highlight";
import {
  CATEGORIES,
  type Comment,
  type Feedback,
  type Genre,
} from "@/lib/types";

// What the model must answer. Same shape as <output_format> in
// prompts/review.system.md: when you change one, change the other.
export const ReviewOutput = z.object({
  result: z.enum(["reviewed", "not_english"]),
  strength: z.string().nullable(),
  comments: z.array(
    z.object({
      quote: z.string(),
      category: z.enum(CATEGORIES),
      hints: z.object({
        point: z.string(),
        name: z.string(),
        explain: z.string(),
      }),
    }),
  ),
});
export type ReviewOutput = z.infer<typeof ReviewOutput>;

export type ReviewResult =
  { kind: "reviewed"; feedback: Feedback } | { kind: "not_english" };

export async function reviewDraft(
  sessionId: string,
  genre: Genre,
  text: string,
): Promise<ReviewResult> {
  const output = await generateStructured({
    label: "review",
    system: REVIEW_SYSTEM_PROMPT,
    prompt: buildReviewMessage(genre, text),
    schema: ReviewOutput,
  });

  if (output.result === "not_english") return { kind: "not_english" };
  return {
    kind: "reviewed",
    feedback: {
      strength: output.strength,
      comments: toComments(sessionId, text, output.comments),
    },
  };
}

// Turns the model's comments into app comments: adds the fields the app owns
// (id, sessionId, status, hintLevelShown) and drops comments whose quote isn't
// found exactly once in the text (the prompt promises the model this rule).
function toComments(
  sessionId: string,
  text: string,
  aiComments: ReviewOutput["comments"],
): Comment[] {
  return aiComments
    .filter((c) => appearsOnce(text, c.quote))
    .slice(0, 8) // the prompt asks for at most 8; enforce it here too
    .map((c) => ({
      id: crypto.randomUUID(),
      sessionId,
      quote: c.quote,
      category: c.category,
      hints: c.hints,
      hintLevelShown: 1,
      status: "open",
    }));
}

function appearsOnce(text: string, quote: string): boolean {
  const first = findQuote(text, quote);
  if (first === -1) return false;
  const rest = text.slice(first + quote.length);
  return findQuote(rest, quote) === -1;
}

import { z } from "zod";
import {
  APICallError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
} from "ai";
import { reviewDraft } from "@/lib/ai/review";
import { GENRES } from "@/lib/types";

const FeedbackInput = z.object({
  sessionId: z.uuid(),
  genre: z.enum(GENRES),
  text: z.string().trim().min(1, "No text to review").max(20000),
});

// Every error from this route has the shape { error: string, issues?: [...] }.
// `error` is shown to the user, so it's a fixed, friendly message, never
// the raw error (which can contain internal details). Details go to the log.
function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Body must be valid JSON", 400);
  }

  const input = FeedbackInput.safeParse(body);
  if (!input.success) {
    // `issues` only for validation errors.
    return Response.json(
      { error: "Invalid request body", issues: input.error.issues },
      { status: 400 },
    );
  }

  const { sessionId, genre, text } = input.data;
  try {
    const review = await reviewDraft(sessionId, genre, text);
    if (review.kind === "not_english") {
      // 422: the request is valid, but we can't review this text.
      return errorResponse(
        "This text doesn't look like English. The coach reviews English writing only.",
        422,
      );
    }
    return Response.json(review.feedback, { status: 200 });
  } catch (error) {
    // generateStructured() already logged the details (tokens, raw answer).
    // 502 Bad Gateway: our server is fine, the service behind it failed.
    if (
      NoObjectGeneratedError.isInstance(error) ||
      NoOutputGeneratedError.isInstance(error)
    ) {
      return errorResponse(
        "The AI reviewer gave an answer we couldn't read. Please try again.",
        502,
      );
    }
    if (APICallError.isInstance(error)) {
      // 429 from the AI provider: too many requests. 503 tells the browser
      // "busy, try again later". A missing or wrong API key also lands here (401).
      if (error.statusCode === 429) {
        return errorResponse(
          "The AI reviewer is busy. Please try again in a minute.",
          503,
        );
      }
      return errorResponse(
        "The AI reviewer couldn't be reached. Please try again.",
        502,
      );
    }
    // Anything else is a bug in our code.
    console.error(error);
    return errorResponse("Something went wrong on the server.", 500);
  }
}

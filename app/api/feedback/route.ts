import { mockReview } from "@/lib/mock/feedback";
import { GENRES } from "@/lib/types";
import { z } from "zod";

const FeedbackInput = z.object({
  sessionId: z.uuid(),
  genre: z.enum(GENRES),
  text: z.string().trim().min(1, "No text to review").max(20000),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body must be valid JSON" }, { status: 400 });
  }

  const result = FeedbackInput.safeParse(body);
  if (!result.success) {
    // Same shape as every error here: { error, issues? }. `issues` only for validation.
    return Response.json(
      { error: "Invalid request body", issues: result.error.issues },
      { status: 400 },
    );
  }

  try {
    const { strength, comments } = mockReview(
      result.data.sessionId,
      result.data.text,
    );
    return Response.json({ strength, comments }, { status: 200 });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Something went wrong with the server" },
      { status: 500 },
    );
  }
}

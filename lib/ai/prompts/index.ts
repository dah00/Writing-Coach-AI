import { readFileSync } from "node:fs";
import path from "node:path";
import type { Genre } from "@/lib/types"

// Matches <user_text>, </user_text>, and variants like </ USER_TEXT >.
const USER_TEXT_TAG = /<\s*\/?\s*user_text\s*>/gi;

// process.cwd() is the project root when Next.js runs.
const PROMPTS_DIR = path.join(process.cwd(), "lib", "ai", "prompts");

function loadPrompt(fileName: string): string {
  const raw = readFileSync(path.join(PROMPTS_DIR, fileName), "utf8");
  // Remove the <!-- change log --> comment: it's for you, not for the model.
  return raw.replace(/<!--[\s\S]*?-->/g, "").trim();
}


export function buildReviewMessage(genre: Genre, text: string): string {
  // 1. Neutralize tags the user typed, so they can't close <user_text> early
  //    and write "outside" the data section.
  const safeText = text.replace(USER_TEXT_TAG, "[tag removed]");

  // 2. Genre first, then text: if the user's text contains "{{genre}}",
  //    it's inserted after that slot is filled, so it stays as typed.
  // 3. Functions as replacements: their return value is used as-is, so "$&" or "$'"
  //    in the user's text isn't treated as a special pattern.
  return REVIEW_USER_TEMPLATE.replace("{{genre}}", () => genre).replace(
    "{{text}}",
    () => safeText,
  );
}

// These run once, when the server first loads this file, not on every request.
export const REVIEW_SYSTEM_PROMPT = loadPrompt("review.system.md");
export const REVIEW_USER_TEMPLATE = loadPrompt("review.user.md");
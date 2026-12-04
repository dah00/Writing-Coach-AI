import { findQuote } from "@/lib/highlight";
import { countWords } from "@/lib/text";
import type { Comment, CommentCategory, Session } from "@/lib/types";

// Fake "AI review" for the prototype. Simple text rules find real spots in the
// user's own text, so highlights land on real words. Hints point, name, and
// explain; they never contain a corrected sentence (product rule).
// Step 3 replaces this with a real AI call. Only lib/api.ts may import this file.

interface Rule {
  category: CommentCategory;
  // Returns the exact words to quote from the text, or null when the rule doesn't apply.
  find: (text: string, sentences: string[]) => string | null;
  fixed: string; // the reason shown when "Check my fixes" finds the problem gone
  hints: Comment["hints"];
}

const RULES: Rule[] = [
  {
    category: "grammar",
    find: (text) =>
      /(^|[^\p{L}\p{N}'’])(i\s+[\p{L}']+)/u.exec(text)?.[2] ?? null,
    fixed: 'The pronoun "I" is now written correctly.',
    hints: {
      point:
        "Look at the small word at the start of this quote. How do you write it when it means yourself?",
      name: 'Capital letter: the pronoun "I".',
      explain:
        "In English, the word for yourself is always a capital letter, wherever it is in the sentence.",
    },
  },
  {
    category: "grammar",
    find: (text) => /[.!?]\s+([a-z][\p{L}']*)/u.exec(text)?.[1] ?? null,
    fixed: "Your sentences now start with a capital letter.",
    hints: {
      point: "Look at how this sentence begins.",
      name: "Capital letter at the start of a sentence.",
      explain:
        "Every sentence starts with a capital letter, even a short one right after another sentence.",
    },
  },
  {
    category: "grammar",
    find: (text) => /\b([A-Za-z]+)\s+\1\b/i.exec(text)?.[0] ?? null,
    fixed: "The repeated word is gone.",
    hints: {
      point: "Read these words slowly, one at a time.",
      name: "Repeated word.",
      explain:
        "When you type fast, a word can appear twice. Reading aloud slowly helps you catch it.",
    },
  },
  {
    category: "vocabulary",
    find: (text) => /\b(very|really)\s+[A-Za-z']+/i.exec(text)?.[0] ?? null,
    fixed:
      'No more "very" or "really" here. The word itself does the work now.',
    hints: {
      point: "Look at the first word in this quote. What does it add?",
      name: 'Weak intensifier ("very", "really").',
      explain:
        'Words like "very" and "really" make a word louder, not clearer. One precise word usually says more. What exactly do you want the reader to see or feel?',
    },
  },
  {
    category: "vocabulary",
    find: (text) =>
      /\b(a lot of|a lot|things|thing|stuff|nice)\b/i.exec(text)?.[0] ?? null,
    fixed: "This vague word is gone. Your meaning is more exact.",
    hints: {
      point: "Is this word as exact as it could be?",
      name: "Vague word.",
      explain:
        'Words like "a lot", "things", and "nice" fit almost any sentence, so they tell the reader little. Ask yourself: how many? Which ones? Nice in what way?',
    },
  },
  {
    category: "expression",
    find: (_text, sentences) => {
      for (const sentence of sentences) {
        const match = /^there (is|are|was|were)\b/i.exec(sentence);
        if (match) return match[0];
      }
      return null;
    },
    fixed:
      'The sentence no longer hides its subject behind "There is / There are".',
    hints: {
      point: "Look at how this sentence opens.",
      name: '"There is / There are" opener.',
      explain:
        'Opening with "There is" or "There are" pushes the real subject later in the sentence. Ask: who or what is this sentence really about?',
    },
  },
  {
    category: "expression",
    find: (_text, sentences) =>
      sentences.find((s) => countWords(s) >= 25) ?? null,
    fixed: "No sentence is that long any more. Each idea has more room.",
    hints: {
      point: "Read this sentence aloud. Where do you need to take a breath?",
      name: "Long sentence with several ideas.",
      explain:
        "When one sentence carries many ideas, the reader can lose the main point. Count the ideas inside it, then decide if each one needs its own sentence.",
    },
  },
];

export function mockReview(
  session: Session,
): Pick<Session, "strength" | "comments"> {
  const sentences = splitSentences(session.text);
  const comments: Comment[] = [];
  for (const rule of RULES) {
    const quote = rule.find(session.text, sentences);
    if (!quote) continue;
    const id = crypto.randomUUID();
    ruleByComment.set(id, rule);
    comments.push({
      id,
      sessionId: session.id,
      quote,
      category: rule.category,
      hints: { ...rule.hints },
      hintLevelShown: 1,
      status: "open",
    });
  }
  return { strength: pickStrength(sentences), comments };
}

// Remembers which rule made each comment, so "Check my fixes" can run it again.
// (A real AI would get the comment and the new text and judge the fix.)
const ruleByComment = new Map<string, Rule>();

// Fake "check my fix" for one comment against the new text.
// Returns the comment's new status, reason, and quote.
export function mockCheckFix(
  comment: Comment,
  text: string,
): Pick<Comment, "status" | "reason" | "quote"> {
  if (findQuote(text, comment.quote) !== -1) {
    return {
      status: "still open",
      reason: "These words haven't changed yet.",
      quote: comment.quote,
    };
  }
  const rule = ruleByComment.get(comment.id);
  const stillThere = rule?.find(text, splitSentences(text));
  if (rule && stillThere) {
    // Point the comment at the new words, so the editor can find them.
    return {
      status: "still open",
      reason: `The words changed, but the same kind of problem is still there: "${stillThere}". Look at the hints again.`,
      quote: stillThere,
    };
  }
  return {
    status: "resolved",
    reason: rule?.fixed ?? "The problem is gone.",
    quote: comment.quote,
  };
}

function splitSentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]*/g) ?? [])
    .map((s) => s.trim())
    .filter(Boolean);
}

// The strength must be specific to the text. Quoting the user's own sentence is fine.
function pickStrength(sentences: string[]): string {
  const first = sentences[0];
  if (first && countWords(first) <= 15) {
    return `Your first sentence, "${first}", is short and goes straight to the point.`;
  }
  if (sentences.length >= 3) {
    return "You develop your idea over several sentences instead of stopping at one.";
  }
  return "You got a full draft down. That's the hardest step.";
}

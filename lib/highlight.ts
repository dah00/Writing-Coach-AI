import type { Comment } from "@/lib/types";

export interface Segment {
  text: string;
  commentId?: string; // set when this part of the text is a comment's quote
}

interface Range {
  start: number;
  end: number;
  commentId: string;
}

// Splits the text into plain parts and highlighted parts (one per comment quote).
// Prototype version: uses the first match of each quote that sits at word edges.
// A quote that isn't found, or overlaps an earlier one, gets no highlight.
// Step 7 replaces this with real position matching.
export function splitByQuotes(
  text: string,
  comments: Pick<Comment, "id" | "quote">[],
): Segment[] {
  const ranges = comments
    .map((c): Range | null => {
      const start = findQuote(text, c.quote);
      return start === -1
        ? null
        : { start, end: start + c.quote.length, commentId: c.id };
    })
    .filter((r): r is Range => r !== null)
    .sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let pos = 0;
  for (const range of ranges) {
    if (range.start < pos) continue; // overlaps the previous highlight
    if (range.start > pos)
      segments.push({ text: text.slice(pos, range.start) });
    segments.push({
      text: text.slice(range.start, range.end),
      commentId: range.commentId,
    });
    pos = range.end;
  }
  if (pos < text.length) segments.push({ text: text.slice(pos) });
  return segments;
}

// Like indexOf, but skips matches inside a longer word ("i" inside "big"). -1 when not found.
export function findQuote(text: string, quote: string): number {
  if (quote === "") return -1;
  let from = 0;
  for (;;) {
    const index = text.indexOf(quote, from);
    if (index === -1) return -1;
    if (!isWordChar(text[index - 1]) && !isWordChar(text[index + quote.length]))
      return index;
    from = index + 1;
  }
}

function isWordChar(ch: string | undefined): boolean {
  return ch !== undefined && /[\p{L}\p{N}]/u.test(ch);
}

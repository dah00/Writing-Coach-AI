// Words are runs of non-space characters. Empty or blank text has 0 words.
export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

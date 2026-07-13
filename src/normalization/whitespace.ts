/**
 * Trims text and collapses multiple spaces, tabs, and newlines into a single space.
 */
export function normalizeWhitespace(text: string): string {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim();
}

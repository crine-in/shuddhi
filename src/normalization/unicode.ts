/**
 * Removes zero-width characters, bidirectional control overrides,
 * and other invisible unicode tricks used to bypass filters.
 */
export function cleanupUnicode(text: string): string {
  if (!text) return '';

  // Regex to match zero-width, bidi, and control characters:
  // \u200B: Zero-width space
  // \u200C: Zero-width non-joiner
  // \u200D: Zero-width joiner
  // \u200E: Left-to-right mark
  // \u200F: Right-to-left mark
  // \u202A-\u202E: Bidi control codes (LRE, RLE, PDF, LRO, RLO)
  // \u2066-\u2069: Bidi isolate control codes (LRI, RLI, FSI, PDI)
  // \uFEFF: Zero-width no-break space / BOM
  const invisibleCharsRegex =
    // biome-ignore lint/suspicious/noMisleadingCharacterClass: needed to match invisible/bidi characters
    /[\u200B\u200C\u200D\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/g;

  return text.replace(invisibleCharsRegex, '');
}

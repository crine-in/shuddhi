const LEET_MAP: Record<string, string> = {
  '@': 'a',
  '4': 'a',
  '3': 'e',
  '1': 'i',
  '!': 'i',
  '|': 'i',
  '0': 'o',
  '5': 's',
  $: 's',
  '7': 't',
  '+': 't',
  '9': 'g',
};

/**
 * Translates common leetspeak substitutions back to standard Latin letters.
 * This is particularly useful for dictionary-based profanity matching.
 */
export function normalizeLeetspeak(text: string): string {
  if (!text) return '';

  let result = '';
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    result += LEET_MAP[char] || char;
  }
  return result;
}

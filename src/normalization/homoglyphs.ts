// Mapping of common confusable characters (homoglyphs) to standard Latin characters.
const HOMOGLYPH_MAP: Record<string, string> = {
  // Cyrillic small letters
  а: 'a',
  е: 'e',
  о: 'o',
  р: 'p',
  с: 'c',
  у: 'y',
  х: 'x',
  ѕ: 's',
  і: 'i',
  ј: 'j',
  ь: 'b',
  т: 't',
  // Cyrillic capital letters
  А: 'A',
  В: 'B',
  Е: 'E',
  К: 'K',
  М: 'M',
  Н: 'H',
  О: 'O',
  Р: 'P',
  С: 'C',
  Т: 'T',
  Х: 'X',
  У: 'Y',
  Ѕ: 'S',
  І: 'I',
  Ј: 'J',
  // Greek small letters
  α: 'a',
  β: 'b',
  ε: 'e',
  ι: 'i',
  κ: 'k',
  ο: 'o',
  ρ: 'p',
  υ: 'y',
  χ: 'x',
  ω: 'w',
  ν: 'v',
  τ: 't',
  η: 'n',
  // Greek capital letters
  Α: 'A',
  Β: 'B',
  Ε: 'E',
  Η: 'H',
  Ι: 'I',
  Κ: 'K',
  Μ: 'M',
  Ν: 'N',
  Ο: 'O',
  Ρ: 'P',
  Τ: 'T',
  Υ: 'Y',
  Χ: 'X',
  // Other confusable variants
  𝖋: 'f',
  𝖚: 'u',
  𝖈: 'c',
  𝖐: 'k',
  ｆ: 'f',
  ｕ: 'u',
  ｃ: 'c',
  ｋ: 'k',
};

/**
 * Normalizes homoglyphs by:
 * 1. Performing NFD unicode normalization (decomposes accents/diacritics e.g., é -> e + ◌́).
 * 2. Removing the decomposed accent character range (U+0300 to U+036F).
 * 3. Replacing specific homoglyphs from Cyrillic/Greek scripts with Latin equivalents.
 */
export function normalizeHomoglyphs(text: string): string {
  if (!text) return '';

  // Step 1 & 2: Decompose accents and strip them
  // biome-ignore lint/suspicious/noMisleadingCharacterClass: needed to strip combining diacritical marks
  const normalized = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // Step 3: Replace individual homoglyphs
  let result = '';
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    result += HOMOGLYPH_MAP[char] || char;
  }

  return result;
}

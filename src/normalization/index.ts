import { normalizeHomoglyphs } from './homoglyphs.js';
import { detectLanguage } from './language.js';
import { normalizeLeetspeak } from './leetspeak.js';
import { cleanupUnicode } from './unicode.js';
import { normalizeWhitespace } from './whitespace.js';

export interface NormalizationResult {
  original: string;
  unicodeCleaned: string;
  language: string;
  homoglyphNormalized: string;
  whitespaceNormalized: string;
  leetspeakNormalized: string;
}

/**
 * Executes the full normalization pipeline on the input text.
 */
export function normalizeText(text: string): NormalizationResult {
  const original = text || '';
  const unicodeCleaned = cleanupUnicode(original);
  const language = detectLanguage(unicodeCleaned);
  const homoglyphNormalized = normalizeHomoglyphs(unicodeCleaned);
  const whitespaceNormalized = normalizeWhitespace(homoglyphNormalized);
  const leetspeakNormalized = normalizeLeetspeak(whitespaceNormalized);

  return {
    original,
    unicodeCleaned,
    language,
    homoglyphNormalized,
    whitespaceNormalized,
    leetspeakNormalized,
  };
}

import { Detector, DetectorContext, DetectorResult, MatchDetails } from '../../types/index.js';

// biome-ignore lint/suspicious/noMisleadingCharacterClass: specifically looking for hidden zero-width chars
const ZERO_WIDTH_REGEX = /[\u200B\u200C\u200D\uFEFF]/g;
const BIDI_REGEX = /[\u202A-\u202E\u2066-\u2069]/g;

const LATIN_REGEX = /[a-zA-Z]/;
const CYRILLIC_REGEX = /[\u0400-\u04FF]/;
const GREEK_REGEX = /[\u0370-\u03FF]/;

export class UnicodeAbuseDetector implements Detector {
  readonly id = 'unicode';
  readonly name = 'Unicode Abuse Detector';
  readonly version = '1.0.0';

  priority(): number {
    return 40;
  }

  isEnabled(): boolean {
    return true;
  }

  async detect(text: string, _context?: DetectorContext): Promise<DetectorResult | null> {
    if (!text) return null;

    const matches: MatchDetails[] = [];

    // 1. Check for Zero-Width character tricks
    ZERO_WIDTH_REGEX.lastIndex = 0;
    const zwMatches = text.match(ZERO_WIDTH_REGEX);
    if (zwMatches && zwMatches.length > 0) {
      matches.push({
        detector: this.id,
        type: 'zero_width_character',
        value: `Found ${zwMatches.length} zero-width character(s)`,
        confidence: 0.95,
      });
    }

    // 2. Check for Bidirectional override tricks
    BIDI_REGEX.lastIndex = 0;
    const bidiMatches = text.match(BIDI_REGEX);
    if (bidiMatches && bidiMatches.length > 0) {
      matches.push({
        detector: this.id,
        type: 'bidi_override_character',
        value: `Found ${bidiMatches.length} bidi control character(s)`,
        confidence: 0.95,
      });
    }

    // 3. Check for Mixed Script (Homoglyph bypass)
    // We check each word for mixing Latin and Cyrillic/Greek
    const words = text.split(/\s+/);
    for (const word of words) {
      if (word.length > 2) {
        const hasLatin = LATIN_REGEX.test(word);
        const hasCyrillic = CYRILLIC_REGEX.test(word);
        const hasGreek = GREEK_REGEX.test(word);

        if (hasLatin && (hasCyrillic || hasGreek)) {
          matches.push({
            detector: this.id,
            type: 'mixed_script_word',
            value: word,
            confidence: 0.9,
          });
        }
      }
    }

    if (matches.length > 0) {
      const maxConfidence = Math.max(...matches.map((m) => m.confidence));
      return {
        detected: true,
        score: maxConfidence,
        category: 'unicode',
        matches,
      };
    }

    return {
      detected: false,
      score: 0.0,
      category: 'unicode',
      matches: [],
    };
  }
}

import { Detector, DetectorContext, DetectorResult, MatchDetails } from '../../types/index.js';

// Default built-in profanity list (extendable)
const DEFAULT_PROFANITY_LIST = [
  'fuck',
  'shit',
  'asshole',
  'bitch',
  'cunt',
  'bastard',
  'dick',
  'pussy',
  'motherfucker',
  'cock',
  'wank',
  'bollocks',
  'ass',
  'crap',
  'slut',
  'whore',
];

// Regex for common profanity patterns or phrases
const PROFANITY_PATTERNS = [/f[u*x]{1,3}k/i, /s[h*i]{1,3}t/i, /b[i*t]{1,3}ch/i, /a[s*]{2,3}hole/i];

export class ProfanityDetector implements Detector {
  readonly id = 'profanity';
  readonly name = 'Profanity Detector';
  readonly version = '1.0.0';

  private wordList: Set<string>;
  private customPatterns: RegExp[];

  constructor(customWords: string[] = [], customPatterns: RegExp[] = []) {
    this.wordList = new Set([
      ...DEFAULT_PROFANITY_LIST,
      ...customWords.map((w) => w.toLowerCase()),
    ]);
    this.customPatterns = [...PROFANITY_PATTERNS, ...customPatterns];
  }

  priority(): number {
    return 10; // High priority (runs early)
  }

  isEnabled(): boolean {
    return true; // Always enabled by default
  }

  async detect(text: string, context?: DetectorContext): Promise<DetectorResult | null> {
    if (!text) return null;

    const matches: MatchDetails[] = [];
    const normalizedContext = context?.normalized;

    // We utilize the normalization stages from the engine context if available,
    // otherwise fallback to a basic cleanup.
    const whitespaceNormalized = normalizedContext?.whitespaceNormalized || text.toLowerCase();
    const leetspeakNormalized = normalizedContext?.leetspeakNormalized || whitespaceNormalized;

    // 1. Check Regex Patterns on original and normalized text
    for (const pattern of this.customPatterns) {
      const matchOrig = text.match(pattern);
      if (matchOrig) {
        matches.push({
          detector: this.id,
          type: 'regex',
          value: matchOrig[0],
          confidence: 0.95,
          position: {
            start: matchOrig.index || 0,
            end: (matchOrig.index || 0) + matchOrig[0].length,
          },
        });
      }
    }

    // 2. Exact word boundaries check in leetspeakNormalized
    const words = leetspeakNormalized.toLowerCase().split(/\s+/);
    for (let i = 0; i < words.length; i++) {
      const word = words[i].replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ''); // strip punctuation
      if (this.wordList.has(word)) {
        const start = leetspeakNormalized.toLowerCase().indexOf(word);
        matches.push({
          detector: this.id,
          type: 'word',
          value: word,
          confidence: 1.0,
          position: start !== -1 ? { start, end: start + word.length } : undefined,
        });
      }
    }

    // 3. Resiliency against spacing tricks and repeated characters:
    // Collapse repeated chars: "fuuuuuck" -> "fuck"
    // Remove all spaces and punctuation: "f.u.c.k" -> "fuck"
    const spacingStripped = leetspeakNormalized
      .toLowerCase()
      .replace(/[\s.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');

    const collapsed = this.collapseRepeatedChars(spacingStripped);

    for (const badWord of this.wordList) {
      // For short words like 'ass', we want to avoid false positives in 'class' or 'glass'
      if (badWord.length < 4) {
        continue;
      }

      if (collapsed.includes(badWord) || spacingStripped.includes(badWord)) {
        matches.push({
          detector: this.id,
          type: 'obfuscated_word',
          value: badWord,
          confidence: 0.9,
        });
      }
    }

    if (matches.length > 0) {
      // Return highest severity
      return {
        detected: true,
        score: 1.0,
        category: 'profanity',
        matches,
      };
    }

    return {
      detected: false,
      score: 0.0,
      category: 'profanity',
      matches: [],
    };
  }

  /**
   * Collapses duplicate characters, e.g. "foooobaaaar" -> "fobar"
   */
  private collapseRepeatedChars(text: string): string {
    if (!text) return '';
    let result = '';
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== text[i - 1]) {
        result += text[i];
      }
    }
    return result;
  }
}

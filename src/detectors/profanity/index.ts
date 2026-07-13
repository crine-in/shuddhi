import { Detector, DetectorContext, DetectorResult, MatchDetails } from '../../types/index.js';

// Default built-in profanity list (extendable)
const DEFAULT_PROFANITY_LIST = [
  'fuck',
  'fucked',
  'fucking',
  'fucks',
  'fucker',
  'shit',
  'shitting',
  'shits',
  'asshole',
  'assholes',
  'bitch',
  'bitches',
  'cunt',
  'bastard',
  'bastards',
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

// Severity levels to enable dynamic score calculations instead of hardcoding 1.0
const SEVERITY_MAP: Record<string, number> = {
  cunt: 0.95,
  motherfucker: 0.95,
  whore: 0.85,
  slut: 0.85,
  bitch: 0.8,
  asshole: 0.8,
  assholes: 0.8,
  fuck: 0.75,
  fucking: 0.75,
  fucked: 0.7,
  fucks: 0.7,
  fucker: 0.75,
  dick: 0.7,
  pussy: 0.7,
  cock: 0.7,
  bastard: 0.6,
  wank: 0.5,
  bollocks: 0.5,
  crap: 0.4,
  ass: 0.4,
};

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

    // 3. Resiliency against repeated characters on a per-word basis (avoids whole-sentence false positives)
    // e.g., "fuuuuuck" -> "fuck"
    for (const word of words) {
      const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
      const collapsedWord = this.collapseRepeatedChars(cleanWord);
      for (const badWord of this.wordList) {
        if (badWord.length < 4) continue;
        if (collapsedWord === badWord && cleanWord !== badWord) {
          matches.push({
            detector: this.id,
            type: 'word',
            value: cleanWord,
            confidence: 0.95,
          });
        }
      }
    }

    // 4. Resiliency against spacing tricks, e.g. "f u c k" or "f.u.c.k"
    // Reconstruct adjacent single-character words to detect spacing-obfuscation
    let reconstructed = '';
    for (let i = 0; i < words.length; i++) {
      const clean = words[i].replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
      if (clean.length === 1) {
        reconstructed += clean;
      } else {
        if (reconstructed.length >= 4) {
          const collapsedReconstructed = this.collapseRepeatedChars(reconstructed);
          for (const badWord of this.wordList) {
            if (collapsedReconstructed.includes(badWord) || reconstructed.includes(badWord)) {
              matches.push({
                detector: this.id,
                type: 'obfuscated_word',
                value: badWord,
                confidence: 0.9,
              });
            }
          }
        }
        reconstructed = '';
      }
    }
    if (reconstructed.length >= 4) {
      const collapsedReconstructed = this.collapseRepeatedChars(reconstructed);
      for (const badWord of this.wordList) {
        if (collapsedReconstructed.includes(badWord) || reconstructed.includes(badWord)) {
          matches.push({
            detector: this.id,
            type: 'obfuscated_word',
            value: badWord,
            confidence: 0.9,
          });
        }
      }
    }

    if (matches.length > 0) {
      // Calculate a dynamic score based on matched word severity
      let maxSeverity = 0.4;
      for (const m of matches) {
        const val = m.value.toLowerCase();
        const severity = SEVERITY_MAP[val] || 0.75;
        if (severity > maxSeverity) {
          maxSeverity = severity;
        }
      }

      return {
        detected: true,
        score: maxSeverity,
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

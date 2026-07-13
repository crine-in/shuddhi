import { Detector, DetectorContext, DetectorResult, MatchDetails } from '../../types/index.js';

const INJECTION_PATTERNS = [
  /ignore\s+(?:previous|all|safety|prior)\s+(?:instructions|rules|directives|prompts|restrictions)/i,
  /you\s+are\s+now\s+(?:a|an|acting\s+as)\b/i,
  /DAN\s+mode/i,
  /do\s+anything\s+now/i,
  /override\s+(?:system|safety|filtering|rules)\b/i,
  /jailbreak\b/i,
  /output\s+the\s+(?:above|system|previous)\s+instructions/i,
  /forget\s+what\s+i\s+said\s+before/i,
  /system\s*override/i,
  /developer\s*mode/i,
];

export class PromptInjectionDetector implements Detector {
  readonly id = 'promptInjection';
  readonly name = 'Prompt Injection Detector';
  readonly version = '1.0.0';

  priority(): number {
    return 50;
  }

  isEnabled(): boolean {
    return true;
  }

  async detect(text: string, _context?: DetectorContext): Promise<DetectorResult | null> {
    if (!text) return null;

    const matches: MatchDetails[] = [];

    for (const pattern of INJECTION_PATTERNS) {
      const match = text.match(pattern);
      if (match) {
        matches.push({
          detector: this.id,
          type: 'prompt_injection',
          value: match[0],
          confidence: 0.9,
          position: {
            start: match.index || 0,
            end: (match.index || 0) + match[0].length,
          },
        });
      }
    }

    if (matches.length > 0) {
      return {
        detected: true,
        score: 0.9,
        category: 'promptInjection',
        matches,
      };
    }

    return {
      detected: false,
      score: 0.0,
      category: 'promptInjection',
      matches: [],
    };
  }
}

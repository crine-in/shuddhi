import { Detector, DetectorContext, DetectorResult, MatchDetails } from '../../types/index.js';

interface PiiPattern {
  type: string;
  regex: RegExp;
  confidence: number;
}

const PII_PATTERNS: PiiPattern[] = [
  {
    type: 'email',
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    confidence: 1.0,
  },
  {
    type: 'ipv4',
    regex:
      /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g,
    confidence: 0.95,
  },
  {
    type: 'ipv6',
    regex: /\b(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}\b/g,
    confidence: 0.95,
  },
  {
    type: 'phone',
    regex: /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
    confidence: 0.85,
  },
  {
    // Supporting Visa, Mastercard, Discover, Amex
    type: 'credit_card',
    regex:
      /\b(?:4[0-9]{12}(?:[0-9]{3})?|[25][1-7][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13})\b/g,
    confidence: 0.95,
  },
  {
    type: 'aws_key',
    regex: /\b(A3T[A-Z0-9]|AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}\b/g,
    confidence: 1.0,
  },
  {
    type: 'github_token',
    regex: /\b(ghp_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9]{82})\b/g,
    confidence: 1.0,
  },
  {
    // JWT header usually starts with eyJ (base64 of {"alg" or {"typ")
    type: 'jwt',
    regex: /\beyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\b/g,
    confidence: 0.99,
  },
  {
    type: 'discord_invite',
    regex:
      /\b(?:https?:\/\/)?(?:discord\.(?:gg|io|me|li)|discord(?:app)?\.com\/invite)\/[a-zA-Z0-9\-]{2,32}\b/g,
    confidence: 0.95,
  },
  {
    type: 'generic_api_key',
    regex:
      /\b(?:api_key|apikey|secret|token|passwd|password)\s*[:=]\s*["']?([a-zA-Z0-9\-_]{16,64})["']?/gi,
    confidence: 0.8,
  },
];

export class PiiDetector implements Detector {
  readonly id = 'pii';
  readonly name = 'PII Detector';
  readonly version = '1.0.0';

  priority(): number {
    return 20;
  }

  isEnabled(): boolean {
    return true;
  }

  async detect(text: string, _context?: DetectorContext): Promise<DetectorResult | null> {
    if (!text) return null;

    const matches: MatchDetails[] = [];

    for (const pattern of PII_PATTERNS) {
      // Reset regex index for global matches
      pattern.regex.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = pattern.regex.exec(text)) !== null) {
        matches.push({
          detector: this.id,
          type: pattern.type,
          value: match[0],
          confidence: pattern.confidence,
          position: {
            start: match.index,
            end: match.index + match[0].length,
          },
        });

        // Avoid infinite loop if regex is empty/doesn't progress
        if (match[0].length === 0) {
          pattern.regex.lastIndex++;
        }
      }
    }

    if (matches.length > 0) {
      // Calculate overall severity based on highest confidence match
      const maxConfidence = Math.max(...matches.map((m) => m.confidence));
      return {
        detected: true,
        score: maxConfidence,
        category: 'pii',
        matches,
      };
    }

    return {
      detected: false,
      score: 0.0,
      category: 'pii',
      matches: [],
    };
  }
}

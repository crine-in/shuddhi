import { Detector, DetectorContext, DetectorResult, MatchDetails } from '../../types/index.js';

// Common emoji regex range
const EMOJI_REGEX =
  /[\u{1F300}-\u{1F9FF}]|[\u{2700}-\u{27BF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{1F1E6}-\u{1F1FF}]/gu;

// Match common advertisement phrases
const AD_PATTERNS = [
  /\b(?:buy|purchase|order|shop)\s+(?:now|today|online|here)\b/i,
  /\b(?:discount|promo|coupon|voucher|referral)\s+code\b/i,
  /\bmake\s+money\s+(?:fast|online|from\s+home)\b/i,
  /\bclick\s+here\b/i,
  /\bfree\s+(?:signup|trial|gift|bonus)\b/i,
  /\bget\s+paid\s+to\b/i,
];

export class SpamDetector implements Detector {
  readonly id = 'spam';
  readonly name = 'Spam Detector';
  readonly version = '1.0.0';

  priority(): number {
    return 30;
  }

  isEnabled(): boolean {
    return true;
  }

  async detect(text: string, _context?: DetectorContext): Promise<DetectorResult | null> {
    if (!text) return null;

    const matches: MatchDetails[] = [];
    let score = 0;

    // 1. Check Uppercase (SHOUTING)
    const letters = text.replace(/[^a-zA-Z]/g, '');
    if (letters.length >= 10) {
      const uppercase = text.replace(/[^A-Z]/g, '');
      const ratio = uppercase.length / letters.length;
      if (ratio > 0.75) {
        matches.push({
          detector: this.id,
          type: 'uppercase_spam',
          value: `Uppercase ratio: ${(ratio * 100).toFixed(0)}%`,
          confidence: ratio,
        });
        score = Math.max(score, ratio * 0.8);
      }
    }

    // 2. Check Emoji Spam
    const emojiMatches = text.match(EMOJI_REGEX) || [];
    if (emojiMatches.length > 5) {
      const emojiRatio = emojiMatches.length / text.length;
      if (emojiMatches.length > 10 || emojiRatio > 0.3) {
        matches.push({
          detector: this.id,
          type: 'emoji_spam',
          value: `Emoji count: ${emojiMatches.length}`,
          confidence: 0.9,
        });
        score = Math.max(score, 0.85);
      }
    }

    // 3. Check Link/URL Spam
    const urlRegex = /https?:\/\/[^\s$.?#].[^\s]*/gi;
    const urlMatches = text.match(urlRegex) || [];
    if (urlMatches.length > 2) {
      matches.push({
        detector: this.id,
        type: 'link_spam',
        value: `Link count: ${urlMatches.length}`,
        confidence: 0.85,
      });
      score = Math.max(score, 0.8);
    }

    // 4. Check Advertisement Keywords
    for (const adPattern of AD_PATTERNS) {
      const adMatch = text.match(adPattern);
      if (adMatch) {
        matches.push({
          detector: this.id,
          type: 'advertisement',
          value: adMatch[0],
          confidence: 0.8,
        });
        score = Math.max(score, 0.75);
      }
    }

    // 5. Check Repeated Phrases / Sentences
    const sentences = text
      .split(/[.!?]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 8);

    const counts: Record<string, number> = {};
    for (const sentence of sentences) {
      counts[sentence] = (counts[sentence] || 0) + 1;
      if (counts[sentence] > 2) {
        matches.push({
          detector: this.id,
          type: 'repeated_text_spam',
          value: sentence,
          confidence: 0.9,
        });
        score = Math.max(score, 0.9);
      }
    }

    if (matches.length > 0) {
      return {
        detected: true,
        score,
        category: 'spam',
        matches,
      };
    }

    return {
      detected: false,
      score: 0.0,
      category: 'spam',
      matches: [],
    };
  }
}

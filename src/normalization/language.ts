const STOP_WORDS: Record<string, string[]> = {
  en: ['the', 'and', 'you', 'that', 'was', 'for', 'are', 'with', 'this', 'have', 'from'],
  es: ['el', 'la', 'los', 'las', 'que', 'con', 'para', 'una', 'este', 'como', 'para'],
  fr: ['les', 'des', 'que', 'une', 'dans', 'pour', 'avec', 'mais', 'cette', 'nous'],
  de: ['der', 'die', 'das', 'und', 'ist', 'mit', 'fur', 'eine', 'nicht', 'oder', 'aber'],
};

const UNICODE_RANGES: Array<{ range: RegExp; lang: string }> = [
  { range: /[\u0600-\u06FF\u0750-\u077F]/, lang: 'ar' }, // Arabic
  { range: /[\u0900-\u097F]/, lang: 'hi' }, // Devanagari (Hindi)
  { range: /[\u0980-\u09FF]/, lang: 'bn' }, // Bengali
  { range: /[\u0400-\u04FF]/, lang: 'ru' }, // Cyrillic (Russian)
  { range: /[\u0370-\u03FF]/, lang: 'el' }, // Greek
  { range: /[\u0590-\u05FF]/, lang: 'he' }, // Hebrew
  { range: /[\u4E00-\u9FFF\u3040-\u30FF\u3130-\u318F]/, lang: 'zh' }, // CJK (Chinese/Japanese/Korean)
];

/**
 * Detects the language of the text.
 * Falls back to 'en' (English) if no specific script or stop-word triggers are found.
 */
export function detectLanguage(text: string): string {
  if (!text) return 'en';

  // 1. Check Unicode character blocks
  for (const { range, lang } of UNICODE_RANGES) {
    if (range.test(text)) {
      return lang;
    }
  }

  // 2. Fall back to Latin stop words
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 0);

  if (words.length === 0) return 'en';

  const scores: Record<string, number> = { en: 0, es: 0, fr: 0, de: 0 };

  for (const word of words) {
    for (const [lang, list] of Object.entries(STOP_WORDS)) {
      if (list.includes(word)) {
        scores[lang] = (scores[lang] || 0) + 1;
      }
    }
  }

  // Find language with highest score
  let bestLang = 'en';
  let maxScore = 0;

  for (const [lang, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      bestLang = lang;
    }
  }

  // If no stop words matched, default to English ('en')
  return maxScore > 0 ? bestLang : 'en';
}

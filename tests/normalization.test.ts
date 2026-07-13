import { describe, it } from 'node:test';
import assert from 'node:assert';
import { cleanupUnicode } from '../src/normalization/unicode.js';
import { normalizeHomoglyphs } from '../src/normalization/homoglyphs.js';
import { normalizeWhitespace } from '../src/normalization/whitespace.js';
import { normalizeLeetspeak } from '../src/normalization/leetspeak.js';
import { detectLanguage } from '../src/normalization/language.js';
import { normalizeText } from '../src/normalization/index.js';

describe('Normalization Pipeline', () => {
  describe('Unicode Cleanup', () => {
    it('should strip zero-width spaces and control characters', () => {
      const input = 'f\u200Bu\u200Bc\u200Bk';
      assert.strictEqual(cleanupUnicode(input), 'fuck');
    });

    it('should strip bidi overrides', () => {
      const input = '\u202Ereversed\u202C';
      assert.strictEqual(cleanupUnicode(input), 'reversed');
    });
  });

  describe('Homoglyph Normalization', () => {
    it('should map Cyrillic lookalikes to Latin characters', () => {
      const input = 'аpple';
      assert.strictEqual(normalizeHomoglyphs(input), 'apple');
    });

    it('should map Greek lookalikes and strip accents', () => {
      const input = 'cαfέ';
      assert.strictEqual(normalizeHomoglyphs(input), 'cafe');
    });
  });

  describe('Whitespace Normalization', () => {
    it('should trim and collapse multiple spaces, tabs, and newlines', () => {
      const input = '   hello \t \n  world   ';
      assert.strictEqual(normalizeWhitespace(input), 'hello world');
    });
  });

  describe('Leetspeak Translation', () => {
    it('should map leet symbols back to standard letters', () => {
      const input = 'sh1t f@ck p0rn';
      assert.strictEqual(normalizeLeetspeak(input), 'shit fack porn');
    });
  });

  describe('Language Detection', () => {
    it('should detect English from stop words', () => {
      const input = 'the quick brown fox jumps over the lazy dog and you have this';
      assert.strictEqual(detectLanguage(input), 'en');
    });

    it('should detect Spanish from stop words', () => {
      const input = 'hola como estas con el perro para la casa';
      assert.strictEqual(detectLanguage(input), 'es');
    });

    it('should detect Cyrillic characters as Russian', () => {
      const input = 'Привет, как дела?';
      assert.strictEqual(detectLanguage(input), 'ru');
    });

    it('should default to English if script is unknown', () => {
      assert.strictEqual(detectLanguage('1234567890'), 'en');
    });
  });

  describe('Full Normalization Pipeline', () => {
    it('should process all stages sequentially', () => {
      const input = '  \u200Bsh1т\u200B   f@сk\t  ';
      const result = normalizeText(input);
      assert.strictEqual(result.original, input);
      assert.strictEqual(result.unicodeCleaned, '  sh1т   f@сk\t  ');
      assert.strictEqual(result.homoglyphNormalized, '  sh1t   f@ck\t  ');
      assert.strictEqual(result.whitespaceNormalized, 'sh1t f@ck');
      assert.strictEqual(result.leetspeakNormalized, 'shit fack');
    });
  });
});

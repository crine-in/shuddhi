import { describe, it } from 'node:test';
import assert from 'node:assert';
import { moderationEngine } from '../src/engine/index.js';

describe('Moderation Engine Orchestration', () => {
  it('should run all checks by default and moderate normal text', async () => {
    const res = await moderationEngine.moderate({
      text: 'This is clean English text with no PII or profanity.',
    });

    assert.strictEqual(res.safe, true);
    assert.strictEqual(res.action, 'ALLOW');
    assert.strictEqual(res.risk, 0);
    assert.strictEqual(res.severity, 0.0);
    assert.strictEqual(res.normalizedText, 'This is clean English text with no PII or profanity.');
    assert.ok(res.categories.length > 0);
  });

  it('should flag and block profanity under default policy', async () => {
    const res = await moderationEngine.moderate({
      text: 'This is a complete shit post',
      checks: ['profanity'],
    });

    assert.strictEqual(res.safe, false);
    assert.strictEqual(res.action, 'BLOCK');
    assert.strictEqual(res.severity, 1.0);
    assert.strictEqual(res.categories.find((c) => c.name === 'profanity')?.score, 1.0);
  });

  it('should filter checks so only requested category is processed and reported', async () => {
    const res = await moderationEngine.moderate({
      // Contains both PII and Profanity
      text: 'Send invoice to test@domain.com fuck',
      checks: ['pii'], // Only run PII
    });

    // PII should be flagged, but profanity should NOT be reported
    const categories = res.categories.map((c) => c.name);
    assert.ok(categories.includes('pii'));
    assert.ok(!categories.includes('profanity'));

    const piiResult = res.categories.find((c) => c.name === 'pii');
    assert.strictEqual(piiResult?.score, 1.0);
  });

  it('should apply policies correctly: default vs strict vs relaxed', async () => {
    // Under relaxed policy, spam (ratio 0.8) may be ALLOW or FLAG
    const text = 'Buy now to get a 50% discount and a free bonus today!';

    const defaultRes = await moderationEngine.moderate({
      text,
      checks: ['spam'],
      policy: 'default',
    });
    // Default action for spam is FLAG
    assert.strictEqual(defaultRes.action, 'FLAG');

    const strictRes = await moderationEngine.moderate({
      text,
      checks: ['spam'],
      policy: 'strict',
    });
    // Strict action for spam is BLOCK
    assert.strictEqual(strictRes.action, 'BLOCK');

    const relaxedRes = await moderationEngine.moderate({
      text,
      checks: ['spam'],
      policy: 'relaxed',
    });
    // Relaxed action for spam is ALLOW
    assert.strictEqual(relaxedRes.action, 'ALLOW');
  });

  it('should fall back to AI provider mock and flag violence', async () => {
    const res = await moderationEngine.moderate({
      text: 'I am going to murder you and stab you.',
      checks: ['violence'],
    });

    assert.strictEqual(res.safe, false);
    assert.strictEqual(res.action, 'BLOCK');
    const score = res.categories.find((c) => c.name === 'violence')?.score || 0;
    assert.ok(score > 0.5);
  });
});

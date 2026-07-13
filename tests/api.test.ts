import { describe, it, before } from 'node:test';
import assert from 'node:assert';
import app from '../src/index.js';
import { config } from '../src/config/index.js';

describe('Shuddhi API Integration', () => {
  // Ensure development environment config is present for test keys
  before(() => {
    config.apiKeys = ['shuddhi_test_key'];
  });

  describe('Meta Routes', () => {
    it('GET /v1/health should return system status', async () => {
      const res = await app.request('/v1/health');
      assert.strictEqual(res.status, 200);
      const data = (await res.json()) as { status: string; uptime: number };
      assert.strictEqual(data.status, 'ok');
      assert.strictEqual(typeof data.uptime, 'number');
    });

    it('GET /v1/version should return software metadata', async () => {
      const res = await app.request('/v1/version');
      assert.strictEqual(res.status, 200);
      const data = (await res.json()) as { name: string; version: string };
      assert.strictEqual(data.name, 'shuddhi');
      assert.strictEqual(data.version, '1.0.0');
    });

    it('GET /v1/openapi.json should return the JSON spec', async () => {
      const res = await app.request('/v1/openapi.json');
      assert.strictEqual(res.status, 200);
      const data = (await res.json()) as { openapi: string; info: { title: string } };
      assert.strictEqual(data.openapi, '3.0.0');
      assert.strictEqual(data.info.title, 'Shuddhi API');
    });

    it('GET /v1/docs should render Scalar page', async () => {
      const res = await app.request('/v1/docs');
      assert.strictEqual(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes('html'));
    });
  });

  describe('Authentication & Moderation Access', () => {
    it('POST /v1/moderate should fail without API key', async () => {
      const res = await app.request('/v1/moderate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: 'harmless text',
        }),
      });

      assert.strictEqual(res.status, 401);
      const data = (await res.json()) as { success: boolean; error: { code: string } };
      assert.strictEqual(data.success, false);
      assert.strictEqual(data.error.code, 'UNAUTHORIZED');
    });

    it('POST /v1/moderate should fail with invalid API key', async () => {
      const res = await app.request('/v1/moderate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer invalid_token',
        },
        body: JSON.stringify({
          text: 'harmless text',
        }),
      });

      assert.strictEqual(res.status, 401);
    });

    it('POST /v1/moderate should succeed with valid API key', async () => {
      const res = await app.request('/v1/moderate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer shuddhi_test_key',
        },
        body: JSON.stringify({
          text: 'Clear clean text with no bad stuff',
        }),
      });

      assert.strictEqual(res.status, 200);
      const data = (await res.json()) as { safe: boolean; action: string };
      assert.strictEqual(data.safe, true);
      assert.strictEqual(data.action, 'ALLOW');
    });
  });

  describe('Batch Moderation', () => {
    it('POST /v1/moderate/batch should moderate multiple texts in one request', async () => {
      const res = await app.request('/v1/moderate/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer shuddhi_test_key',
        },
        body: JSON.stringify({
          texts: ['clean text number one', 'f u c k spacing trick profanity'],
          checks: ['profanity'],
        }),
      });

      assert.strictEqual(res.status, 200);
      const data = (await res.json()) as { results: Array<{ safe: boolean; action: string }> };
      assert.strictEqual(data.results.length, 2);
      assert.strictEqual(data.results[0].safe, true);
      assert.strictEqual(data.results[1].safe, false);
      assert.strictEqual(data.results[1].action, 'BLOCK');
    });
  });
});

import { Hono } from 'hono';
import { moderationEngine } from '../engine/index.js';
import { ValidationError } from '../middleware/error.js';

function validateModerateRequest(
  body: unknown,
): asserts body is { text: string; checks?: string[]; policy?: 'strict' | 'default' | 'relaxed' } {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Request body must be a JSON object');
  }

  const typedBody = body as Record<string, unknown>;

  if (typeof typedBody.text !== 'string' || typedBody.text.trim() === '') {
    throw new ValidationError('Field "text" is required and must be a non-empty string');
  }

  if (typedBody.checks !== undefined) {
    if (!Array.isArray(typedBody.checks)) {
      throw new ValidationError('Field "checks" must be an array of strings');
    }
    for (const check of typedBody.checks) {
      if (typeof check !== 'string') {
        throw new ValidationError('Each item in "checks" must be a string');
      }
    }
  }

  if (typedBody.policy !== undefined) {
    if (
      typeof typedBody.policy !== 'string' ||
      !['strict', 'default', 'relaxed'].includes(typedBody.policy)
    ) {
      throw new ValidationError('Field "policy" must be one of: "strict", "default", "relaxed"');
    }
  }
}

function validateBatchRequest(body: unknown): asserts body is {
  texts: string[];
  checks?: string[];
  policy?: 'strict' | 'default' | 'relaxed';
} {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('Request body must be a JSON object');
  }

  const typedBody = body as Record<string, unknown>;

  if (!Array.isArray(typedBody.texts)) {
    throw new ValidationError('Field "texts" is required and must be an array of strings');
  }

  for (const text of typedBody.texts) {
    if (typeof text !== 'string') {
      throw new ValidationError('Each item in "texts" must be a string');
    }
  }

  if (typedBody.checks !== undefined) {
    if (!Array.isArray(typedBody.checks)) {
      throw new ValidationError('Field "checks" must be an array of strings');
    }
    for (const check of typedBody.checks) {
      if (typeof check !== 'string') {
        throw new ValidationError('Each item in "checks" must be a string');
      }
    }
  }

  if (typedBody.policy !== undefined) {
    if (
      typeof typedBody.policy !== 'string' ||
      !['strict', 'default', 'relaxed'].includes(typedBody.policy)
    ) {
      throw new ValidationError('Field "policy" must be one of: "strict", "default", "relaxed"');
    }
  }
}

export function registerModerateRoutes(app: Hono) {
  app.post('/moderate', async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      throw new ValidationError('Invalid JSON body');
    }

    validateModerateRequest(body);
    const result = await moderationEngine.moderate(body);
    return c.json(result, 200);
  });

  app.post('/moderate/batch', async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      throw new ValidationError('Invalid JSON body');
    }

    validateBatchRequest(body);
    const { texts, checks, policy } = body;

    const promises = texts.map((text) => moderationEngine.moderate({ text, checks, policy }));
    const results = await Promise.all(promises);

    return c.json({ results }, 200);
  });
}

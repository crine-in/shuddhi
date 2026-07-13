import { Context, Next } from 'hono';
import { config } from '../config/index.js';
import { UnauthorizedError } from './error.js';

/**
 * Middleware that validates the incoming Authorization header API key.
 */
export async function authMiddleware(c: Context, next: Next) {
  const keys = config.apiKeys;

  // Pass-through mode when keys are not defined (only in non-production)
  if (keys.length === 0) {
    if (config.nodeEnv === 'production') {
      throw new UnauthorizedError('API Keys not configured on host. All requests blocked.');
    }
    // Warn once in development, then proceed
    console.warn(
      'WARNING: Running in development mode with no API keys configured. Authentication bypassed.',
    );
    return await next();
  }

  const authHeader = c.req.header('Authorization');
  if (!authHeader) {
    throw new UnauthorizedError('Missing Authorization header');
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme.toLowerCase() !== 'bearer' || !token) {
    throw new UnauthorizedError('Invalid Authorization header format. Expected Bearer <token>');
  }

  if (!keys.includes(token)) {
    throw new UnauthorizedError('Invalid API key');
  }

  // Store the key in context for audit or rate limiting
  c.set('apiKey', token);

  await next();
}

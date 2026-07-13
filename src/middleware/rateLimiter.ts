import { Context, Next } from 'hono';
import { config } from '../config/index.js';
import { RateLimitError } from './error.js';

// Map of client identifier (IP or API key) to request timestamps
const requestLogs = new Map<string, number[]>();

// Periodic cleanup to avoid memory leaks
setInterval(
  () => {
    const now = Date.now();
    const windowMs = config.rateLimit.windowMs;

    for (const [key, timestamps] of requestLogs.entries()) {
      const validTimestamps = timestamps.filter((t) => t > now - windowMs);
      if (validTimestamps.length === 0) {
        requestLogs.delete(key);
      } else {
        requestLogs.set(key, validTimestamps);
      }
    }
  },
  5 * 60 * 1000,
).unref?.(); // Run every 5 minutes and don't block process exit

/**
 * In-memory sliding window rate limiter.
 * Tracks requests by API key (if authenticated) or client IP.
 */
export async function rateLimitMiddleware(c: Context, next: Next) {
  if (!config.rateLimit.enabled) {
    return await next();
  }

  const apiKey = c.get('apiKey');
  const ip =
    c.req.header('cf-connecting-ip') ||
    c.req.header('x-forwarded-for')?.split(',')[0].trim() ||
    'unknown';

  const clientKey = apiKey ? `key:${apiKey}` : `ip:${ip}`;
  const now = Date.now();
  const windowMs = config.rateLimit.windowMs;
  const maxRequests = config.rateLimit.max;

  let timestamps = requestLogs.get(clientKey) || [];

  // Filter out timestamps outside the sliding window
  timestamps = timestamps.filter((t) => t > now - windowMs);

  if (timestamps.length >= maxRequests) {
    // Set headers
    c.header('X-RateLimit-Limit', maxRequests.toString());
    c.header('X-RateLimit-Remaining', '0');
    c.header('Retry-After', Math.ceil(windowMs / 1000).toString());

    throw new RateLimitError('Too many requests. Please try again later.');
  }

  // Record this request
  timestamps.push(now);
  requestLogs.set(clientKey, timestamps);

  // Set response headers
  c.header('X-RateLimit-Limit', maxRequests.toString());
  c.header('X-RateLimit-Remaining', Math.max(0, maxRequests - timestamps.length).toString());

  await next();
}

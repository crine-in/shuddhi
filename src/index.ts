import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { config } from './config/index.js';
import { authMiddleware } from './middleware/auth.js';
import { errorHandler } from './middleware/error.js';
import { rateLimitMiddleware } from './middleware/rateLimiter.js';
import { registerDocsRoutes } from './routes/docs.js';
import { registerMetaRoutes } from './routes/meta.js';
import { registerModerateRoutes } from './routes/moderate.js';

const app = new Hono();

// Global Error Handler
app.onError(errorHandler);

// Apply Global Rate Limiting
app.use('*', rateLimitMiddleware);

// Create /v1 sub-router
const v1 = new Hono();

// Apply Authentication only on moderate routes
v1.use('/moderate', authMiddleware);
v1.use('/moderate/batch', authMiddleware);

// Register all route handlers
registerMetaRoutes(v1);
registerModerateRoutes(v1);
registerDocsRoutes(v1);

// Mount the /v1 router onto the main app
app.route('/v1', v1);

// Base route redirect/helper
app.get('/', (c) => {
  return c.text(
    'Welcome to Shuddhi Content Moderation Engine. API Reference is available at /v1/docs',
  );
});

// Start Node.js server (only if not running tests)
const port = config.port;
if (process.env.NODE_ENV !== 'test') {
  serve(
    {
      fetch: app.fetch,
      port,
    },
    (info) => {
      console.log(`[Shuddhi] Engine started successfully on http://localhost:${info.port}`);
      console.log(
        `[Shuddhi] Scalar documentation is live at http://localhost:${info.port}/v1/docs`,
      );
      console.log(
        `[Shuddhi] OpenAPI configuration is served at http://localhost:${info.port}/v1/openapi.json`,
      );
    },
  );
}

export default app;

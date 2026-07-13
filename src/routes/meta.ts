import { Hono } from 'hono';

export const startupTime = Date.now();

export function registerMetaRoutes(app: Hono) {
  app.get('/health', (c) => {
    return c.json(
      {
        status: 'ok',
        uptime: Number(((Date.now() - startupTime) / 1000).toFixed(2)),
      },
      200,
    );
  });

  app.get('/version', (c) => {
    return c.json(
      {
        name: 'shuddhi',
        version: '1.0.0',
      },
      200,
    );
  });
}

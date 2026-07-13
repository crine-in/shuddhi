import { apiReference } from '@scalar/hono-api-reference';
import { Hono } from 'hono';

const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Shuddhi API',
    version: '1.0.0',
    description: `
Shuddhi is a modular, self-hostable content moderation engine that filters profanity, PII, spam, unicode exploits, and integrates with Cloudflare Workers AI (Llama Guard 3) for deep toxicity and safety assessment.

### Quick Start
To authenticate, send requests with the header:
\`\`\`http
Authorization: Bearer YOUR_API_KEY
\`\`\`

### Developer
- **Organization**: CRINE
- **Developer**: Rupam Ghosh
- **Contact**: contact@crine.in
    `,
  },
  paths: {
    '/v1/health': {
      get: {
        summary: 'Health Check',
        description: 'Checks if the Shuddhi content moderation engine is active and running.',
        responses: {
          '200': {
            description: 'System is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    uptime: { type: 'number', example: 42.12 },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/v1/version': {
      get: {
        summary: 'System Version',
        description: 'Returns the current version of the Shuddhi content moderation engine.',
        responses: {
          '200': {
            description: 'Active system version metadata',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    version: { type: 'string', example: '1.0.0' },
                    name: { type: 'string', example: 'shuddhi' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/v1/moderate': {
      post: {
        summary: 'Moderate Text',
        description: 'Moderates a single block of text and evaluates against configured policy.',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ModerateRequest',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Successful moderation evaluation',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ModerateResponse',
                },
              },
            },
          },
        },
      },
    },
    '/v1/moderate/batch': {
      post: {
        summary: 'Batch Moderate Text',
        description: 'Moderates an array of text strings simultaneously in a batch.',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ModerateBatchRequest',
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Successful batch moderation evaluations',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ModerateBatchResponse',
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
      },
    },
    schemas: {
      ModerateRequest: {
        type: 'object',
        required: ['text'],
        properties: {
          text: { type: 'string', example: 'Send money to user@example.com' },
          checks: {
            type: 'array',
            items: { type: 'string' },
            example: ['pii', 'spam'],
          },
          policy: {
            type: 'string',
            enum: ['strict', 'default', 'relaxed'],
            example: 'default',
          },
        },
      },
      ModerateBatchRequest: {
        type: 'object',
        required: ['texts'],
        properties: {
          texts: {
            type: 'array',
            items: { type: 'string' },
            example: ['Clean text one', 'f u c k spacing trick'],
          },
          checks: {
            type: 'array',
            items: { type: 'string' },
            example: ['profanity'],
          },
          policy: {
            type: 'string',
            enum: ['strict', 'default', 'relaxed'],
            example: 'default',
          },
        },
      },
      MatchDetails: {
        type: 'object',
        properties: {
          detector: { type: 'string', example: 'pii' },
          type: { type: 'string', example: 'email' },
          value: { type: 'string', example: 'user@example.com' },
          confidence: { type: 'number', example: 1.0 },
          position: {
            type: 'object',
            properties: {
              start: { type: 'number', example: 15 },
              end: { type: 'number', example: 31 },
            },
          },
        },
      },
      ModerateResponse: {
        type: 'object',
        properties: {
          safe: { type: 'boolean', example: false },
          severity: { type: 'number', example: 0.95 },
          risk: { type: 'number', example: 95 },
          action: { type: 'string', enum: ['ALLOW', 'FLAG', 'BLOCK'], example: 'BLOCK' },
          categories: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'pii' },
                score: { type: 'number', example: 0.95 },
              },
            },
          },
          matches: {
            type: 'array',
            items: { $ref: '#/components/schemas/MatchDetails' },
          },
          provider: { type: 'string', example: 'none' },
          processingTimeMs: { type: 'number', example: 14 },
          normalizedText: { type: 'string', example: 'please email user@example.com' },
        },
      },
      ModerateBatchResponse: {
        type: 'object',
        properties: {
          results: {
            type: 'array',
            items: { $ref: '#/components/schemas/ModerateResponse' },
          },
        },
      },
    },
  },
};

export function registerDocsRoutes(app: Hono) {
  // Serve OpenAPI json
  app.get('/openapi.json', (c) => {
    return c.json(openApiSpec);
  });

  // Serve Scalar Reference page
  app.get(
    '/docs',
    apiReference({
      theme: 'purple',
      spec: {
        url: '/v1/openapi.json',
      },
    }),
  );
}

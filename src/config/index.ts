import dotenv from 'dotenv';
import { PolicyName } from '../types/index.js';

// Load .env file
dotenv.config();

export interface Config {
  port: number;
  nodeEnv: string;
  apiKeys: string[];
  cloudflare: {
    accountId: string;
    apiToken: string;
  };
  runAiByDefault: boolean;
  defaultPolicy: PolicyName;
  rateLimit: {
    enabled: boolean;
    max: number;
    windowMs: number;
  };
}

const parseApiKeys = (keysStr?: string): string[] => {
  if (!keysStr) return [];
  return keysStr
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
};

export const config: Config = {
  port: Number(process.env.PORT || '3000'),
  nodeEnv: process.env.NODE_ENV || 'development',
  apiKeys: parseApiKeys(process.env.SHUDDHI_API_KEYS),
  cloudflare: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID || '',
    apiToken: process.env.CLOUDFLARE_API_TOKEN || '',
  },
  runAiByDefault: process.env.RUN_AI_BY_DEFAULT === 'true',
  defaultPolicy: (process.env.DEFAULT_POLICY || 'default') as PolicyName,
  rateLimit: {
    enabled: process.env.RATE_LIMIT_ENABLED !== 'false',
    max: Number(process.env.RATE_LIMIT_MAX || '100'),
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  },
};

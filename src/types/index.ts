import { NormalizationResult } from '../normalization/index.js';

export interface MatchDetails {
  detector: string;
  type: string; // e.g. 'word', 'regex', 'email', 'phone', 'ip', 'key', 'injection'
  value: string; // matched substring
  confidence: number; // 0 to 1
  position?: { start: number; end: number };
}

export interface DetectorResult {
  detected: boolean;
  score: number; // 0 to 1
  category: string; // e.g. 'profanity', 'spam', 'pii', 'toxic', 'hate', etc.
  matches?: MatchDetails[];
}

export interface DetectorContext {
  normalized?: NormalizationResult;
  [key: string]: unknown;
}

export interface Detector {
  id: string; // Identifier used in request checks e.g. 'profanity', 'pii'
  name: string;
  version: string;
  priority(): number; // Execution priority (lower is run first)
  isEnabled(): boolean;
  detect(text: string, context?: DetectorContext): Promise<DetectorResult | null>;
}

export interface ProviderCategoryResult {
  name: string;
  score: number;
}

export interface ProviderResponse {
  safe: boolean;
  categories: ProviderCategoryResult[];
}

export interface AIProvider {
  id: string;
  isEnabled(): boolean;
  moderate(text: string): Promise<ProviderResponse>;
}

export type PolicyName = 'strict' | 'default' | 'relaxed';

export interface CategoryPolicy {
  action: 'ALLOW' | 'FLAG' | 'BLOCK';
  threshold: number; // threshold score (0.0 to 1.0) above which action is triggered
}

export interface PolicyConfig {
  name: PolicyName;
  categories: {
    [category: string]: CategoryPolicy;
  };
  defaultAction: 'ALLOW' | 'FLAG' | 'BLOCK';
  defaultThreshold: number;
}

export interface ModerationRequest {
  text: string;
  checks?: string[]; // optional array of detector ids to run
  policy?: PolicyName;
}

export interface ModerationResponse {
  safe: boolean;
  severity: number;
  risk: number; // 0 to 100
  action: 'ALLOW' | 'FLAG' | 'BLOCK';
  categories: Array<{ name: string; score: number }>;
  matches: MatchDetails[];
  provider: string;
  processingTimeMs: number;
  normalizedText: string;
}

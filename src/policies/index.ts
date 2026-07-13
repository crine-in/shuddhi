import { CategoryPolicy, PolicyConfig, PolicyName } from '../types/index.js';

export const POLICIES: Record<PolicyName, PolicyConfig> = {
  strict: {
    name: 'strict',
    defaultAction: 'BLOCK',
    defaultThreshold: 0.1,
    categories: {
      profanity: { action: 'BLOCK', threshold: 0.1 },
      pii: { action: 'BLOCK', threshold: 0.1 },
      spam: { action: 'BLOCK', threshold: 0.3 },
      unicode: { action: 'BLOCK', threshold: 0.1 },
      promptInjection: { action: 'BLOCK', threshold: 0.1 },
      toxicity: { action: 'BLOCK', threshold: 0.2 },
      hate: { action: 'BLOCK', threshold: 0.1 },
      threats: { action: 'BLOCK', threshold: 0.1 },
      violence: { action: 'BLOCK', threshold: 0.1 },
      sexual: { action: 'BLOCK', threshold: 0.1 },
      selfharm: { action: 'BLOCK', threshold: 0.1 },
    },
  },
  default: {
    name: 'default',
    defaultAction: 'BLOCK',
    defaultThreshold: 0.5,
    categories: {
      profanity: { action: 'BLOCK', threshold: 0.5 },
      pii: { action: 'BLOCK', threshold: 0.5 },
      spam: { action: 'FLAG', threshold: 0.6 },
      unicode: { action: 'BLOCK', threshold: 0.5 },
      promptInjection: { action: 'BLOCK', threshold: 0.5 },
      toxicity: { action: 'BLOCK', threshold: 0.5 },
      hate: { action: 'BLOCK', threshold: 0.4 },
      threats: { action: 'BLOCK', threshold: 0.4 },
      violence: { action: 'BLOCK', threshold: 0.4 },
      sexual: { action: 'BLOCK', threshold: 0.4 },
      selfharm: { action: 'BLOCK', threshold: 0.4 },
    },
  },
  relaxed: {
    name: 'relaxed',
    defaultAction: 'FLAG',
    defaultThreshold: 0.8,
    categories: {
      profanity: { action: 'FLAG', threshold: 0.8 },
      pii: { action: 'FLAG', threshold: 0.8 },
      spam: { action: 'ALLOW', threshold: 0.8 },
      unicode: { action: 'FLAG', threshold: 0.8 },
      promptInjection: { action: 'FLAG', threshold: 0.8 },
      toxicity: { action: 'FLAG', threshold: 0.8 },
      hate: { action: 'BLOCK', threshold: 0.7 },
      threats: { action: 'BLOCK', threshold: 0.7 },
      violence: { action: 'BLOCK', threshold: 0.7 },
      sexual: { action: 'BLOCK', threshold: 0.7 },
      selfharm: { action: 'BLOCK', threshold: 0.7 },
    },
  },
};

/**
 * Resolves the configuration for a given policy name.
 */
export function getPolicy(name: PolicyName = 'default'): PolicyConfig {
  return POLICIES[name] || POLICIES.default;
}

export interface EvaluationResult {
  safe: boolean;
  action: 'ALLOW' | 'FLAG' | 'BLOCK';
  severity: number;
  risk: number;
}

/**
 * Evaluates the results from all detectors against the chosen policy config.
 */
export function evaluatePolicy(
  categoryScores: Record<string, number>,
  policyName: PolicyName = 'default',
): EvaluationResult {
  const policy = getPolicy(policyName);
  let finalAction: 'ALLOW' | 'FLAG' | 'BLOCK' = 'ALLOW';
  let maxScore = 0;

  for (const [category, score] of Object.entries(categoryScores)) {
    if (score > maxScore) {
      maxScore = score;
    }

    const catPolicy: CategoryPolicy = policy.categories[category] || {
      action: policy.defaultAction,
      threshold: policy.defaultThreshold,
    };

    if (score >= catPolicy.threshold) {
      if (catPolicy.action === 'BLOCK') {
        finalAction = 'BLOCK';
      } else if (catPolicy.action === 'FLAG' && finalAction !== 'BLOCK') {
        finalAction = 'FLAG';
      }
    }
  }

  const safe = finalAction === 'ALLOW';
  // Risk is simply mapped from 0-1 to 0-100
  const risk = Math.round(maxScore * 100);

  return {
    safe,
    action: finalAction,
    severity: Number(maxScore.toFixed(2)),
    risk,
  };
}

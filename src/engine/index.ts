import { config } from '../config/index.js';
import { getLocalDetectors } from '../detectors/index.js';
import { normalizeText } from '../normalization/index.js';
import { evaluatePolicy } from '../policies/index.js';
import { getActiveProvider } from '../providers/index.js';
import { MatchDetails, ModerationRequest, ModerationResponse, PolicyName } from '../types/index.js';

// Map shorthand request checks to standardized category IDs
const CHECK_MAPPING: Record<string, string> = {
  prof: 'profanity',
  profanity: 'profanity',
  pii: 'pii',
  spam: 'spam',
  unicode: 'unicode',
  prompt: 'promptInjection',
  injection: 'promptInjection',
  promptInjection: 'promptInjection',
  tox: 'toxicity',
  toxicity: 'toxicity',
  hate: 'hate',
  threats: 'threats',
  violence: 'violence',
  sexual: 'sexual',
  selfharm: 'selfharm',
};

const AI_CATEGORIES = ['toxicity', 'hate', 'threats', 'violence', 'sexual', 'selfharm'];

export class ModerationEngine {
  async moderate(request: ModerationRequest): Promise<ModerationResponse> {
    const startTime = Date.now();
    const { text, checks, policy = 'default' } = request;

    // 1. Run the Normalization Pipeline
    const normalizationResult = normalizeText(text);

    // 2. Resolve which checks to run
    const hasChecksFilter = Array.isArray(checks) && checks.length > 0;
    const requestedCategories = new Set<string>();

    if (hasChecksFilter) {
      for (const check of checks) {
        const mapped = CHECK_MAPPING[check.toLowerCase()];
        if (mapped) {
          requestedCategories.add(mapped);
        }
      }
    }

    // 3. Select local detectors
    const allLocalDetectors = getLocalDetectors();
    const localToRun = allLocalDetectors.filter((detector) => {
      if (!hasChecksFilter) return true;
      return requestedCategories.has(detector.id);
    });

    // 4. Decide if AI Provider is required
    const runAI =
      (hasChecksFilter && [...requestedCategories].some((cat) => AI_CATEGORIES.includes(cat))) ||
      (!hasChecksFilter && config.runAiByDefault);

    // 5. Execute local detectors in parallel
    const detectorPromises = localToRun.map((detector) =>
      detector.detect(text, { normalized: normalizationResult }),
    );
    const detectorResults = await Promise.all(detectorPromises);

    // Collect scores and matches from local detectors
    const categoryScores: Record<string, number> = {};
    const matches: MatchDetails[] = [];

    // Initialize all local detector categories to 0
    for (const d of allLocalDetectors) {
      if (!hasChecksFilter || requestedCategories.has(d.id)) {
        categoryScores[d.id] = 0.0;
      }
    }

    for (const result of detectorResults) {
      if (result) {
        categoryScores[result.category] = result.score;
        if (result.matches && result.matches.length > 0) {
          matches.push(...result.matches);
        }
      }
    }

    // 6. Execute AI Provider if required
    let activeProviderId = 'none';
    if (runAI) {
      const activeProvider = getActiveProvider();
      activeProviderId = activeProvider.id;

      // Initialize all AI categories to 0
      for (const cat of AI_CATEGORIES) {
        if (!hasChecksFilter || requestedCategories.has(cat)) {
          categoryScores[cat] = 0.0;
        }
      }

      try {
        const providerResult = await activeProvider.moderate(text);
        for (const catRes of providerResult.categories) {
          // Only map scores if they were requested or if running all checks
          if (!hasChecksFilter || requestedCategories.has(catRes.name)) {
            // Take the max if multiple rules trigger the same category
            categoryScores[catRes.name] = Math.max(
              categoryScores[catRes.name] || 0.0,
              catRes.score,
            );
          }
        }
      } catch (error) {
        console.error('Moderation Engine AI Provider execution failed:', error);
        // In case of error in production, mark AI categories with a warning or fallback
        // We will default them to 0.0 but log the event.
      }
    }

    // 7. Evaluate aggregated results against the Policy
    const evaluation = evaluatePolicy(categoryScores, policy);

    // 8. Compile the categories list response
    const categoriesResponse = Object.entries(categoryScores)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);

    const processingTimeMs = Date.now() - startTime;

    return {
      safe: evaluation.safe,
      severity: evaluation.severity,
      risk: evaluation.risk,
      action: evaluation.action,
      categories: categoriesResponse,
      matches,
      provider: activeProviderId,
      processingTimeMs,
      normalizedText: normalizationResult.whitespaceNormalized,
    };
  }
}
export const moderationEngine = new ModerationEngine();

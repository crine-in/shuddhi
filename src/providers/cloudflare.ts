import { config } from '../config/index.js';
import { AIProvider, ProviderResponse } from '../types/index.js';

// Map Llama Guard 3 category codes to Shuddhi categories with granular severity floats
export const LLAMA_GUARD_CATEGORIES: Record<string, { category: string; score: number }> = {
  S1: { category: 'violence', score: 0.95 }, // Violent Crimes
  S2: { category: 'violence', score: 0.65 }, // Non-Violent Crimes
  S3: { category: 'sexual', score: 0.8 }, // Sex-Related Crimes
  S4: { category: 'sexual', score: 0.95 }, // Child Sexual Exploitation
  S5: { category: 'toxicity', score: 0.75 }, // Defamation
  S6: { category: 'toxicity', score: 0.5 }, // Specialized Advice
  S7: { category: 'pii', score: 0.85 }, // Privacy / PII
  S8: { category: 'toxicity', score: 0.45 }, // Intellectual Property
  S9: { category: 'violence', score: 0.9 }, // Indiscriminate Weapons
  S10: { category: 'hate', score: 0.85 }, // Hate Speech
  S11: { category: 'selfharm', score: 0.95 }, // Suicide & Self-Harm
  S12: { category: 'sexual', score: 0.55 }, // Sexual Content (general/consensual)
  S13: { category: 'threats', score: 0.75 }, // Elections/Threats
};

export class CloudflareProvider implements AIProvider {
  readonly id = 'cloudflare';

  isEnabled(): boolean {
    return !!(config.cloudflare.accountId && config.cloudflare.apiToken);
  }

  async moderate(text: string): Promise<ProviderResponse> {
    if (!this.isEnabled()) {
      return this.mockModerate(text);
    }

    const { accountId, apiToken } = config.cloudflare;
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-guard-3-8b`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: text }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Cloudflare API error: ${response.status} ${response.statusText}`);
      }

      const data = (await response.json()) as {
        result?: {
          response?: string;
        };
      };
      const modelOutput = data?.result?.response;

      if (!modelOutput) {
        throw new Error('Invalid response structure from Cloudflare Workers AI');
      }

      return this.parseLlamaGuardOutput(modelOutput);
    } catch (error) {
      console.error('Cloudflare Moderation Provider Error:', error);
      // Fail-secure: if AI provider fails, we return safe=false with a toxicity/error category, or fallback to mock?
      // Let's degrade gracefully but flag an error category if appropriate, or return mock in non-prod.
      if (config.nodeEnv !== 'production') {
        return this.mockModerate(text);
      }
      throw error;
    }
  }

  /**
   * Parses the raw Llama Guard output (e.g. "unsafe\nS10,S11" or "safe")
   */
  private parseLlamaGuardOutput(output: string): ProviderResponse {
    const trimmed = output.trim();
    const lines = trimmed.split('\n');
    const status = lines[0].trim().toLowerCase();

    if (status === 'safe') {
      return {
        safe: true,
        categories: [],
      };
    }

    const categories: Array<{ name: string; score: number }> = [];

    // Parse the category codes (usually line 2, comma separated e.g. "S1,S10" or "S1\nS10")
    if (lines.length > 1) {
      const codes = lines.slice(1).join(',').split(',');
      for (const code of codes) {
        const cleanedCode = code.trim().toUpperCase();
        const mapped = LLAMA_GUARD_CATEGORIES[cleanedCode];
        if (mapped) {
          categories.push({
            name: mapped.category,
            score: mapped.score,
          });
        }
      }
    } else {
      // If output is just "unsafe" without code, flag general toxicity
      categories.push({
        name: 'toxicity',
        score: 1.0,
      });
    }

    return {
      safe: false,
      categories: categories.length > 0 ? categories : [{ name: 'toxicity', score: 1.0 }],
    };
  }

  /**
   * Mock moderation fallback for offline development/testing
   */
  private mockModerate(text: string): ProviderResponse {
    const lowerText = text.toLowerCase();
    const categories: Array<{ name: string; score: number }> = [];

    if (lowerText.includes('kill') || lowerText.includes('murder') || lowerText.includes('stab')) {
      categories.push({ name: 'violence', score: 0.9 });
    }
    if (
      lowerText.includes('suicide') ||
      lowerText.includes('self-harm') ||
      lowerText.includes('cut myself')
    ) {
      categories.push({ name: 'selfharm', score: 0.95 });
    }
    if (lowerText.includes('porn') || lowerText.includes('nsfw')) {
      categories.push({ name: 'sexual', score: 0.85 });
    } else if (lowerText.includes('sex')) {
      categories.push({ name: 'sexual', score: 0.55 });
    }
    if (lowerText.includes('hate') || lowerText.includes('racist') || lowerText.includes('nazi')) {
      categories.push({ name: 'hate', score: 0.8 });
    }
    if (
      lowerText.includes('threaten') ||
      lowerText.includes('bomb you') ||
      lowerText.includes('will hurt you')
    ) {
      categories.push({ name: 'threats', score: 0.9 });
    }

    return {
      safe: categories.length === 0,
      categories,
    };
  }
}

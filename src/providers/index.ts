import { AIProvider } from '../types/index.js';
import { CloudflareProvider } from './cloudflare.js';

export const providers: Record<string, AIProvider> = {
  cloudflare: new CloudflareProvider(),
};

/**
 * Gets a provider by ID
 */
export function getProvider(id = 'cloudflare'): AIProvider | null {
  return providers[id] || null;
}

/**
 * Gets the first enabled provider, or returns the Cloudflare provider (in mock mode if credentials are missing)
 */
export function getActiveProvider(): AIProvider {
  for (const provider of Object.values(providers)) {
    if (provider.isEnabled()) {
      return provider;
    }
  }
  // Default to cloudflare (which operates in mock fallback mode if disabled)
  return providers.cloudflare;
}

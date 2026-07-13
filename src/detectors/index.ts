import { Detector } from '../types/index.js';
import { PiiDetector } from './pii/index.js';
import { ProfanityDetector } from './profanity/index.js';
import { PromptInjectionDetector } from './promptInjection/index.js';
import { SpamDetector } from './spam/index.js';
import { UnicodeAbuseDetector } from './unicode/index.js';

// Registry of all built-in local detectors
export const detectors: Detector[] = [
  new ProfanityDetector(),
  new PiiDetector(),
  new SpamDetector(),
  new UnicodeAbuseDetector(),
  new PromptInjectionDetector(),
];

/**
 * Gets all enabled local detectors, sorted by their priority (lower priority number runs first)
 */
export function getLocalDetectors(): Detector[] {
  return [...detectors].filter((d) => d.isEnabled()).sort((a, b) => a.priority() - b.priority());
}

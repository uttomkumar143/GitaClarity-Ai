import { evaluateSafetyShield } from '../core/safetyShield';
import type { SafetyResult } from '../types/gita';

/**
 * Deterministic multilingual crisis Safety Gate (delegates directly to shared
 * `src/core/safetyShield.ts` so frontend and Worker stay 100% identical).
 * Halts normal scripture matching on Tier 1 self-harm & Tier 1B emergency situations.
 */
export function evaluateSafetyGate(rawText: string): SafetyResult {
  const res = evaluateSafetyShield(rawText || '');
  if (!res.triggered) {
    return { triggered: false, category: null, matchedTerm: null, context: res.context };
  }
  return {
    triggered: true,
    category: res.category === 'distress' ? null : res.category,
    matchedTerm: res.matchedTerm,
    context: res.context,
  };
}

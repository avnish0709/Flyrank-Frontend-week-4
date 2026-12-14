import { AVAILABLE_MODELS } from '../config/ai';
import type { MyUIMessage } from '../types/ai';

export interface TokenUsageSummary {
  usedTokens: number;
  draftTokens: number;
  projectedTokens: number;
  remainingTokens: number;
  contextWindow: number;
  usagePercent: number;
  status: 'normal' | 'warning' | 'critical';
}

const DEFAULT_CONTEXT_WINDOW = 200_000;

/**
 * Estimates token count for a draft prompt (~4 characters per token).
 */
export function estimateDraftTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.ceil(trimmed.length / 4);
}

/**
 * Computes session token usage and remaining context window for the active model.
 */
export function calculateTokenUsage(
  messages: MyUIMessage[] = [],
  selectedModelId: string,
  draftInput = ''
): TokenUsageSummary {
  const model = AVAILABLE_MODELS.find((m) => m.id === selectedModelId);
  const contextWindow = model?.contextWindow ?? DEFAULT_CONTEXT_WINDOW;
  const safeMessages = Array.isArray(messages) ? messages : [];

  const usedTokens = safeMessages.reduce((sum, message) => {
    const tokens = message.metadata?.totalTokens;
    return typeof tokens === 'number' && Number.isFinite(tokens) ? sum + tokens : sum;
  }, 0);

  const draftTokens = estimateDraftTokens(draftInput);
  const projectedTokens = usedTokens + draftTokens;
  const remainingTokens = Math.max(0, contextWindow - projectedTokens);
  const usagePercent = Math.min(100, (projectedTokens / contextWindow) * 100);

  let status: TokenUsageSummary['status'] = 'normal';
  if (usagePercent >= 90) {
    status = 'critical';
  } else if (usagePercent >= 75) {
    status = 'warning';
  }

  return {
    usedTokens,
    draftTokens,
    projectedTokens,
    remainingTokens,
    contextWindow,
    usagePercent,
    status,
  };
}

/**
 * Formats a token count with locale separators.
 */
export function formatTokenCount(tokens: number): string {
  return tokens.toLocaleString();
}

import React from 'react';
import type { MyUIMessage } from '../types/ai';
import { calculateTokenUsage, formatTokenCount } from '../utils/tokens';

interface TokenUsageBarProps {
  messages: MyUIMessage[];
  selectedModel: string;
  draftInput: string;
}

export const TokenUsageBar: React.FC<TokenUsageBarProps> = ({
  messages,
  selectedModel,
  draftInput,
}) => {
  const {
    usedTokens,
    draftTokens,
    projectedTokens,
    remainingTokens,
    contextWindow,
    usagePercent,
    status,
  } = calculateTokenUsage(messages, selectedModel, draftInput);

  const clampedPercent = Math.min(100, Math.max(0, usagePercent));
  const displayPercent =
    clampedPercent > 0 && clampedPercent < 1
      ? clampedPercent.toFixed(1)
      : Math.round(clampedPercent).toString();

  return (
    <div
      className={`token-usage-box token-usage-${status}`}
      title={`Context window: ${formatTokenCount(projectedTokens)} / ${formatTokenCount(contextWindow)} tokens`}
    >
      <div className="token-session-group">
        <span className="token-session-label">
          Session: <span className="token-session-percent">{displayPercent}%</span>
        </span>

        <div
          className="token-progress-track"
          role="progressbar"
          aria-valuenow={Math.round(clampedPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="token-progress-fill"
            style={{ width: `${clampedPercent}%` }}
          />
          <div
            className="token-progress-marker"
            style={{ left: `${clampedPercent}%` }}
          />
        </div>
      </div>

      <div className="token-usage-metrics">
        <span className="token-metric-used">
          <strong>{formatTokenCount(usedTokens)}</strong> used
          {draftTokens > 0 && (
            <span className="token-metric-draft"> (+{formatTokenCount(draftTokens)} draft)</span>
          )}
        </span>
        <span className="token-metric-sep">·</span>
        <span className="token-metric-remaining">
          <strong>{formatTokenCount(remainingTokens)}</strong> left
        </span>
      </div>
    </div>
  );
};

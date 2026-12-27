import profile from './global-lead-lag-print-keywords.json' with { type: 'json' };
import type { GlobalLeadLagInput } from './global-lead-lag.ts';

export function publicationKeywords(data: GlobalLeadLagInput, sourceKey?: string) {
  if (sourceKey !== profile.key || data.inputKind !== 'display-proxy' ||
      data.frame[0] !== profile.frame[0] || data.frame[1] !== profile.frame[1] ||
      data.display.keywords.length !== profile.textSignature.length) return null;

  const exactPrintWords = data.display.keywords.every((word, index) => {
    const frozen = profile.textSignature[index];
    return frozen !== undefined && word.text === frozen.text && word.x === frozen.x &&
      word.y === frozen.y && word.size === frozen.size && word.align === undefined;
  });
  return exactPrintWords ? profile.layers : null;
}

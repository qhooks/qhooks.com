import type { PairQuote } from './qx-quick-launch-core.locks2-a615ee3622.mjs';
export function readGuidedQuoteUsd(
  chainId: string | number,
  quote: PairQuote,
  request: (method: string, params: unknown[]) => Promise<string>,
  options?: { readUsd?: (symbol: string) => Promise<number> },
): Promise<number | null>;

/** Types for the existing indexed quote readers consumed by the app. */
export interface PairQuote {
  index: number;
  symbol: string;
  address: string;
  decimals: number;
  risk: string;
  usdPool: string | null;
}
export function pairQuotes(chainId: string | number): PairQuote[];
export function pairsFactory(chainId: string | number): string | null;
export function pairStartAtCall(index: number, steps: number): string;

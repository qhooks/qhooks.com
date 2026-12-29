export function averageDisposal(held: number, costed: number, cost: number, amount: number, proceeds: number | null): {
  take: number; fraction: number; quantity: number; basis: number; received: number | null; gain: number | null;
};
export function networkFees(events: readonly { tx?: string; gasEth?: number | null; networkFeeUsd?: number | null }[]): {
  eth: number | null; usd: number | null;
};

export function eventOrder(a: {
  block: number; transactionIndex?: number | null; logIndex?: number | null; ts?: number | null;
}, b: {
  block: number; transactionIndex?: number | null; logIndex?: number | null; ts?: number | null;
}): number;
export function unknownOrderTokens(profile: {
  trades?: readonly { token: string; block: number; logIndex?: number | null; side?: string }[];
  transfers?: readonly { token: string; block: number; logIndex?: number | null; dir?: string }[];
}): Set<string>;

export function completeHistory(coverage: unknown): boolean;

export function withHistoryCoverage<T>(profile: T): T;

export function averagePosition(events: readonly { side: string; amount: number; usd: number | null }[]): {
  held: number; cost: number; realized: number | null; average: number | null;
  bought: number; sold: number; spent: number; received: number; partial: boolean;
};
export function executionAverage(events: readonly { kind?: string; side?: string; amount: number; usd: number | null }[], side: string): {
  average: number | null; quantity: number; missing: number;
};

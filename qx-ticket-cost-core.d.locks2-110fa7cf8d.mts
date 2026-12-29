export function solFaceCosts(order: Record<string, unknown>, owner: string, solUsd: number | undefined): {
  feeLines: Record<string, unknown>;
  costsKnown: boolean;
  additionalFeesUsd: number | undefined;
};

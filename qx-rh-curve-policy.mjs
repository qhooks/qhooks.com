// Shared quote admission. Timestamps are observations, never request completion times.
export const SELL_PAUSED = "Selling on this launchpad's curve is paused while its route is fixed. Buys still work.";
export const ORDERS_PAUSED = 'Orders on launchpad curves come back when direct curve selling is live.';
export const freshAt = (at, now = Date.now(), maxAge = 15000) => Number.isSafeInteger(at) && at > 0 && at <= now && now - at < maxAge;
export function curveSellGate(curve, quote, now = Date.now()) {
  const live = curve && !curve.error && curve.phase === 0 && freshAt(curve.at, now);
  if (!live) return {error: 'refreshing', code: 'refreshing', message: 'Refreshing'};
  try {
    const at = quote?.at ?? quote?.observedAt;
    const expected = BigInt(curve.amountOut), actual = BigInt(quote?.buyAmount || 0);
    const delta = actual > expected ? actual - expected : expected - actual;
    if (expected > 0n && actual > 0n && freshAt(at, now, 30000) &&
        quote.sources?.length && quote.sources.every(s => /^pons/i.test(String(s))) && delta * 10000n <= expected * 150n)
      return {...quote, curveQuote: curve};
  } catch {}
  return {error: 'curve_sell_unavailable', code: 'curve_sell_unavailable', message: SELL_PAUSED};
}

// Main flips this only after the wording has been approved.
export const CURVE_DIRECT_SELL_LINE_ON = false;
export const CREATOR_TAX_REASON = 'This token charges a creator tax on sells; the amount shown already includes it.';
export const curveDirectSellLine = q => CURVE_DIRECT_SELL_LINE_ON && q?.route === 'curve-wallet' ? 'Sells go straight to the launchpad: no QHooks fee or cashback on this sell.' : '';
export const creatorTaxDetails = bps => Number(bps) > 0 ? 'Creator tax '+(Number(bps)/100)+'% (included in the amount shown).' : '';

// The portfolio's quote-side floor. Missing depth cannot establish an empty pool.
// A spot price can still be shown. A balance needs enough backing for that amount,
// while rankings and automated price decisions need a market above the floor.
export const THIN_USD = 100;

const amount = value => {
  if (typeof value === 'string' && value.trim()) value = Number(value);
  return Number.isFinite(value) && value >= 0 ? value : null;
};
const identity = id => typeof id === 'string' && /^0x/i.test(id) ? id.toLowerCase() : id;
const poolId = pool => identity(pool?.address ?? pool?.market ?? pool?.poolId ?? pool?.id);

// Quote reserve for v2, virtual quote reserve for a concentrated pool.
// The latter is an upper bound at this tick, not a guaranteed sale price.
export function quoteDepth({ tokenIs0, quoteDecimals, reserve, sqrt, liquidity }) {
  if (reserve != null) return amount(Number(reserve) / 10 ** quoteDecimals);
  if (!(sqrt > 0) || liquidity == null) return null;
  const root = Number(sqrt) / 2 ** 96;
  const units = tokenIs0 ? Number(liquidity) * root : Number(liquidity) / root;
  return amount(units / 10 ** quoteDecimals);
}

function graduatedDepth(row, id) {
  const curve = row.curve;
  const evidence = curve?.priceEvidence;
  if (!id || curve?.phase !== 'pool' || evidence?.kind !== 'v4-pool-state' || identity(evidence.poolId) !== id ||
      identity(evidence.key?.currency1) !== identity(row.address) || !/^0x0{40}$/i.test(evidence.key?.currency0) ||
      !(curve.priceQuote > 0) || !(row.priceUsd > 0)) return null;
  const depth = quoteDepth({
    tokenIs0: false, quoteDecimals: curve.quote?.decimals, sqrt: evidence.sqrtPriceX96, liquidity: evidence.liquidity
  });
  return depth === null ? null : amount(depth * (row.priceUsd / curve.priceQuote));
}

function measured(row) {
  const appLiquidity = Object.hasOwn(row ?? {}, 'price') && !Object.hasOwn(row, 'priceUsd') ? row.liquidity : null;
  const reported = amount(row?.liquidityUsd ?? row?.liquidity?.usd ?? appLiquidity);
  if (reported === null) return null;
  // Our terminal readers publish twice the quote side. Provider totals without
  // a side breakdown are only an upper bound, so don't guess a reserve split.
  return /^(?:v[34]_active_virtual|v2|aerodrome_stable)_quote_(?:reserve_)?depth$/.test(row.liquidityKind)
    ? reported / 2 : reported;
}

export function poolDepthUsd(row) {
  if (!row || row.valuationAssumption === 'configured_1_usd_reference' || row.priceSource === 'own-curve-state') return null;
  // Normalized app tokens carry explicit null when the displayed liquidity
  // belongs to another pool, or the price is a launch curve estimate.
  if (row.priceDepthUsd === null && Object.hasOwn(row, 'price') && !Object.hasOwn(row, 'priceUsd')) return null;
  const id = identity(row.pricePoolId ?? row.bestMarket ?? row.pool);
  const pools = [row.pools, row.markets, row.meta?.pools].find(Array.isArray) ?? [];
  const main = pools.find(p => p?.main || p?.label === 'launch');
  const selected = id ? pools.find(p => poolId(p) === id) : main ?? (pools.length === 1 ? pools[0] : null);
  if (selected?.kind === 'curve' || row.curve?.phase === 'curve' || row.venue?.kind === 'pons-curve' ||
      ['bonding', 'curve'].includes(row.lifecycle?.stage)) return null;
  if (row.priceDepthUsd != null) return amount(row.priceDepthUsd);
  const graduated = graduatedDepth(row, id);
  if (graduated !== null) return graduated;
  const same = !id || !row.liquidityPoolId || identity(row.liquidityPoolId) === id;
  if (same && row.liquidityPoolId && measured(row) !== null) return measured(row);
  return measured(selected) ?? (same ? measured(row) : null);
}

export function thinPool(row) {
  const depth = poolDepthUsd(row);
  return depth !== null && depth < THIN_USD;
}

export function unsupportedValue(row, valueUsd) {
  if (row?.noMarket || row?.thinMarket) return true;
  const depth = poolDepthUsd(row);
  return depth !== null && depth < THIN_USD && valueUsd > depth;
}

// Preserve the observed spot, identity, supply, liquidity, trades and field names.
// These are summary estimates. Never rewrite actual trade proceeds or ledger costs.
export function marketFigures(row) {
  if (!thinPool(row)) return row;
  const out = { ...row };
  for (const key of ['mcapUsd', 'marketCapUsd', 'fdvUsd', 'capAt', 'volume24Usd', 'volume24h', 'mcap', 'fdv', 'volume24']) {
    if (Object.hasOwn(out, key)) out[key] = null;
  }
  if (out.volumeUsd != null) {
    out.volumeUsd = typeof out.volumeUsd === 'object'
      ? Object.fromEntries(Object.keys(out.volumeUsd).map(key => [key, null])) : null;
  }
  return out;
}

// Keep quantity and historical costs available to Sell and the position ledger.
// Match the existing portfolio no-market contract, including retained prices.
export function guardHolding(token) {
  if (!token || (token.noMarket && !token.thinMarket)) return token;
  const units = token.units ?? (Number.isInteger(token.decimals) ? Number(token.balance) / 10 ** token.decimals : null);
  const value = token.valueUsd ?? units * (token.priceUsd ?? token.lastKnownPriceUsd);
  if (!unsupportedValue(token, value)) return token;
  Object.assign(token, {
    noMarket: true, thinMarket: true, priceStatus: 'no-price', priceUsd: null, valueUsd: null,
    pricesRefreshing: false, change24: null, priceSource: null, pricePoolId: null, priceEvidence: null,
    lastKnownPriceUsd: null, lastKnownPriceAt: null, lastKnownPriceSource: null, lastKnownPricePoolId: null
  });
  if (token.cost) token.cost = { ...token.cost, pnlUsd: null, pnlQuote: null, unrealizedQuote: null };
  return token;
}

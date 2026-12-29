const COIN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;
export function perpsCopyTarget(entry) {
  const coin = entry?.perp;
  if (typeof coin !== 'string' || !COIN.test(coin)) return null;
  return '/perps?' + new URLSearchParams({ coin, from: 'competition' });
}
// An explicit invalid or ambiguous selection must ask, never select a default market.
export function readPerpsMarketIntent(search) {
  const query = new URLSearchParams(search),
    coins = query.getAll('coin'),
    markets = query.getAll('market');
  if (!coins.length && !markets.length) return null;
  if (coins.length > 1 || markets.length > 1) return '!invalid';
  const values = [...coins, ...markets];
  if (values.some((v) => !COIN.test(v)) || new Set(values.map((v) => v.toLowerCase())).size > 1) return '!invalid';
  return values[0];
}

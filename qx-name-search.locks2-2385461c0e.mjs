// Coins by name or address, asked by the visitor's own browser. DexScreener turns our server away most of the time (one
// shared address for all of Cloudflare), so "buy popcat" found only copies on other chains (2026-12-27). Read-only, no keys.
// A copy can show any pool size it likes: one POPCAT claimed 212 million dollars with 45 dollars traded in a day. What it
// does not have is people trading it. So the order is money traded times number of trades, over all pools of a coin.
import {nameQuery} from './qx-coin-name.mjs';
const CHAINS = {monad: '143', base: '8453', ethereum: '1', arbitrum: '42161', bsc: '56', robinhood: '4663', elysium: '99901', solana: 'solana'};
export const NAME_CHAINS = Object.freeze(Object.values(CHAINS));
const ADDRESS = /^(?:0x[\da-f]{40}|[1-9A-HJ-NP-Za-km-z]{32,44})$/i;
const num = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const busy = row => (row.volume24Usd ?? 0) * (row.trades24 ?? 1);
/** Few trades or hardly any money in a day: worth saying before someone buys it by its name. */
export const quiet = row => row.trades24 != null && (row.trades24 < 10 || row.volume24Usd != null && row.volume24Usd < 100);

export function nameRows(body, query) {
  const q = query.toLowerCase(), wanted = ADDRESS.test(query) ? query : '', coins = new Map(), pools = new Set();
  for (const pair of Array.isArray(body?.pairs) ? body.pairs : []) {
    const chainId = CHAINS[pair?.chainId], token = pair?.baseToken, raw = text(token?.address, 64);
    if (!chainId || !ADDRESS.test(raw) || pools.has(chainId + pair.pairAddress)) continue;
    if (pair.pairAddress) pools.add(chainId + pair.pairAddress);
    const match = wanted ? (chainId === 'solana' ? raw === wanted : raw.toLowerCase() === wanted.toLowerCase())
      : [token.symbol, token.name].some(word => text(word, 80).toLowerCase().includes(q));
    if (!match) continue;
    const address = chainId === 'solana' ? raw : raw.toLowerCase(), key = chainId + ':' + address;
    const day = pair.txns?.h24, pool = {volume24Usd: num(pair.volume?.h24) ?? 0, trades24: day ? (num(day.buys) ?? 0) + (num(day.sells) ?? 0) : null,
      priceUsd: num(pair.priceUsd), liquidityUsd: num(pair.liquidity?.usd), fdvUsd: num(pair.fdv), at: num(pair.pairCreatedAt)};
    const coin = coins.get(key) ?? {chainId, address, symbol: text(token.symbol, 40), name: text(token.name, 80), copy: false,
      volume24Usd: 0, trades24: null, createdAt: null, main: -1};
    coin.volume24Usd += pool.volume24Usd;
    if (pool.trades24 != null) coin.trades24 = (coin.trades24 ?? 0) + pool.trades24;
    if (pool.at && (!coin.createdAt || pool.at < coin.createdAt)) coin.createdAt = pool.at;
    // Price and size come from the pool people really use.
    if (busy(pool) > coin.main) Object.assign(coin, {main: busy(pool), priceUsd: pool.priceUsd, liquidityUsd: pool.liquidityUsd, fdvUsd: pool.fdvUsd});
    coins.set(key, coin);
  }
  return [...coins.values()].map(({main, ...coin}) => coin).sort((a, b) => busy(b) - busy(a));
}

const memo = new Map();
let blockedUntil = 0, wait = 0;
export function resetNameSearch() { memo.clear(); blockedUntil = wait = 0; }
/** Rows, or null when the service did not answer. */
export async function nameSearch(input, {fetcher = globalThis.fetch, now = Date.now, signal} = {}) {
  const query = nameQuery(String(input || '')).slice(0, 64), key = ADDRESS.test(query) && !/^0x/i.test(query) ? query : query.toLowerCase();
  if (query.length < 2 || signal?.aborted) return null;
  const hit = memo.get(key);
  if (hit && now() - hit.at < 60000) return hit.rows;
  if (now() < blockedUntil) return null;
  const control = new AbortController(), stop = () => control.abort(), timer = setTimeout(stop, 4000);
  signal?.addEventListener?.('abort', stop, {once: true});
  try {
    // Some tickers carry the dollar sign themselves ($WIF), and the service lists those only when it is asked with it.
    const asked = ADDRESS.test(query) || query.length > 12 ? [query] : [query, '$' + query];
    const answers = await Promise.all(asked.map(async q => {
      const r = await fetcher('https://api.dexscreener.com/latest/dex/search?q=' + encodeURIComponent(q),
        {headers: {accept: 'application/json'}, credentials: 'omit', referrerPolicy: 'no-referrer', signal: control.signal});
      if (!r.ok) throw Error('refused');
      const body = await r.json();
      if (!Array.isArray(body?.pairs)) throw Error('unreadable');
      return body.pairs;
    }));
    const body = {pairs: answers.flat()};
    const rows = nameRows(body, query);
    wait = 0;
    memo.set(key, {at: now(), rows});
    if (memo.size > 40) memo.delete(memo.keys().next().value);
    return rows;
  } catch {
    if (!signal?.aborted) { wait = Math.min(wait ? wait * 2 : 5000, 120000); blockedUntil = now() + wait; }
    return null;
  } finally { clearTimeout(timer); signal?.removeEventListener?.('abort', stop); }
}

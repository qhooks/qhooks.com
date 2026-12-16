// Every QFeeRouter a chain has had (FR2SWITCH 2026-11-26). Trades go to the first; readers of cashback, referrals and
// trade history read all of them (Robinhood Chain: QFeeRouterV2 0x352a…8bcd now, the shared 0x79d2…8bff before).
// No other imports than chains.mjs, so server and page code can both use it.
import {chainById, BUILT} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
export const SHARED_FEE_ROUTER = '0x79d211f5137d22b0fe3bfda81fbb8b7f53248bff';
const A = /^0x[0-9a-f]{40}$/i;
/// The router new trades go to on this chain.
export function feeRouterOf(chainId) {
  const a = chainById(String(chainId))?.extras?.feeRouter;
  return typeof a === 'string' && A.test(a) ? a.toLowerCase() : SHARED_FEE_ROUTER;
}
/// [current, ...previous] for this chain, lowercase, no duplicates.
export function feeRoutersOf(chainId) {
  const x = chainById(String(chainId))?.extras, prev = x?.feeRoutersPrev, oneTap = x?.feeRoutersOneTap; // one-tap: QFeeRouterV2For (cashback credited to the buyer there)
  return [...new Set([feeRouterOf(chainId), ...[...(Array.isArray(prev) ? prev : []), ...(Array.isArray(oneTap) ? oneTap : [])].filter(a => typeof a === 'string' && A.test(a)).map(a => a.toLowerCase())])];
}
/// Is `a` any fee router of this chain (current or previous)?
export const isFeeRouterOf = (chainId, a) => typeof a === 'string' && feeRoutersOf(chainId).includes(a.toLowerCase());

// SwappedFor has payer/user/input indexed; output is the first DATA word.
export const SWAPPED_FOR_TOPIC = '0x812b7c56cd381c49c6ee30dc410b10a72d6e2424f2b3f700fb95067c0f1c4831';
export const SWAPPED_TOPIC = '0x245fac6408e23570093e5026dd349414cea3ea645cc618c1d7c70d234be90c21';
export const hasOneTapRouters = chainId => !!chainById(String(chainId))?.extras?.feeRoutersOneTap?.length;
export const swapTopicsOf = chainId => hasOneTapRouters(chainId) ? [SWAPPED_TOPIC, SWAPPED_FOR_TOPIC] : [SWAPPED_TOPIC];
// Normalize to the existing Swapped layout so all amount and fee semantics stay shared.
// With a chain id, accept only that chain's routers and configured event families.
export function normalizedSwapLog(log, chainId) {
  if (!log || log.removed || (chainId != null && !isFeeRouterOf(chainId, log.address))) return null;
  const topic = log.topics?.[0]?.toLowerCase(), delegated = topic === SWAPPED_FOR_TOPIC;
  if (topic !== SWAPPED_TOPIC && !delegated) return null;
  if (delegated && (chainId != null ? !hasOneTapRouters(chainId) : !BUILT.some(c => hasOneTapRouters(c.id) && isFeeRouterOf(c.id, log.address)))) return null;
  if (!delegated) return log;
  if (log.topics?.length !== 4 || !log.topics.slice(1).every(t => /^0x[0-9a-f]{64}$/i.test(t)) ||
      !/^0x[0-9a-f]{320}$/i.test(log.data || '')) return null;
  return {...log, topics: [SWAPPED_TOPIC, log.topics[2], log.topics[3], '0x' + log.data.slice(2, 66)], data: '0x' + log.data.slice(66)};
}
// Wallet-filtered reads require a separate topic2=user filter, in the same RPC batch.
export function swapLogFilters(chainId, users, range = {}) {
  const routers = feeRoutersOf(chainId), address = routers.length > 1 ? routers : routers[0];
  return [{address, ...range, topics: [SWAPPED_TOPIC, users]}, ...(hasOneTapRouters(chainId) ?
    [{address, ...range, topics: [[SWAPPED_FOR_TOPIC], null, users]}] : [])];
}

// Pool history keeps its existing two reads on chains without delegated routers.
// On one-tap chains add router evidence to the same JSON-RPC batch, not a read per trade.
export function poolHistoryLogs(batch, chainId, calls, range) {
  return batch(chainId, hasOneTapRouters(chainId) ? [...calls, ['eth_getLogs', [{
    address: feeRoutersOf(chainId), ...range, topics: [swapTopicsOf(chainId)]
  }]]] : calls);
}

// Router events follow their pool Swap logs. The nearest matching router event in
// the same transaction identifies that swap; direct trades retain sender attribution.
export function poolHistoryTrader(chainId, swap, token, routerLogs, sender) {
  const fallback = sender?.toLowerCase() || null;
  if (!hasOneTapRouters(chainId) || !Array.isArray(routerLogs)) return fallback;
  let after;
  try { after = BigInt(swap.logIndex); } catch { return fallback; }
  const hash = String(swap.transactionHash).toLowerCase(), currency = String(token).toLowerCase();
  let next = null;
  for (const raw of routerLogs) {
    if (String(raw?.transactionHash).toLowerCase() !== hash) continue;
    const log = normalizedSwapLog(raw, chainId);
    if (!log || !log.topics?.[2] || !log.topics?.[3]) continue;
    if (![log.topics[2], log.topics[3]].some(t => '0x' + t.slice(-40).toLowerCase() === currency)) continue;
    let index;
    try { index = BigInt(log.logIndex); } catch { continue; }
    if (index <= after || (next && index >= next.index)) continue;
    next = {index, log, delegated: raw.topics[0].toLowerCase() === SWAPPED_FOR_TOPIC};
  }
  return next?.delegated ? '0x' + next.log.topics[1].slice(-40).toLowerCase() : fallback;
}

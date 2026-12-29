// Same rollback-compatible journal as app/src/ticket/move.ts. No database rows or remote storage.
const key = owner => 'qhooks:move-transfer:v2:' + owner.toLowerCase();
const prefixes = { 8453: 'base', 1: 'eth', 42161: 'arb', 56: 'bnb', 4663: 'rh', 99901: 'ely', 143: 'mon', 43114: 'avax', 57073: 'ink' };
const assetKey = asset => asset.key ?? prefixes[asset.chainId] + '-' + asset.symbol.toLowerCase();
const same = (a, b) => a?.request?.planHash === b?.request?.planHash && a?.createdAt === b?.createdAt;
export function readMove(owner) {
  try {
    const saved = JSON.parse(localStorage.getItem(key(owner)) ?? 'null');
    if (saved?.request?.request?.sourceWallet?.toLowerCase() === owner.toLowerCase() && typeof saved.hash === 'string') return saved;
  } catch {}
}
function write(owner, record) {
  localStorage.setItem(key(owner), JSON.stringify(record));
  if (!same(readMove(owner), record)) throw Error('Could not save this transfer. Nothing was sent.');
}
export function claimMove(owner, route, quote, now = Date.now()) {
  if (readMove(owner)) throw Error('Check the earlier transfer before starting another.');
  const requestId = quote.requestId ?? quote.steps?.at(-1)?.requestId ??
    quote.steps?.at(-1)?.items?.[0]?.check?.endpoint?.match(/requestId=(0x[\da-f]+)/i)?.[1];
  if (!/^0x[\da-f]{1,128}$/i.test(requestId || '')) throw Error('The transfer identifier is missing. Get a fresh quote.');
  const request = { version: 2, provider: 'relay', source: assetKey(route.from), destination: assetKey(route.to),
    sourceWallet: owner.toLowerCase(), destinationWallet: owner.toLowerCase(), amount: String(route.amount), slippageBps: 100 };
  const minimum = quote.details?.currencyOut?.minimumAmount ?? quote.details?.currencyOut?.amount;
  if (!/^\d+$/.test(String(minimum))) throw Error('The minimum received amount is not known. Get a fresh quote.');
  const record = { arrived: false, hash: '', createdAt: now, awaitingHash: true, sourceNonce: 'awaiting-hash',
    sourceChainId: route.from.chainId, recoveryVersion: 3,
    request: { provider: 'relay', request, minimumAmount: String(minimum),
      planHash: 'legacy:' + requestId, sourceHash: '' },
    legacy: { requestId, from: { ...route.from, balance: null }, to: { ...route.to, balance: null } } };
  // Strip display-only BigInts. Exact reviewed amounts are already decimal strings.
  const saved = JSON.parse(JSON.stringify(record, (_key, value) => typeof value === 'bigint' ? String(value) : value));
  write(owner, saved);
  return saved;
}
export function updateMove(owner, expected, hash, requestId) {
  const current = readMove(owner);
  if (!same(current, expected)) throw Error('Check the earlier transfer before starting another.');
  const value = { ...current, hash: hash || current.hash, awaitingHash: !(hash || current.hash),
    request: { ...current.request, sourceHash: hash || current.hash },
    legacy: { ...current.legacy, requestId: requestId || current.legacy?.requestId } };
  write(owner, value);
  return value;
}
export function clearMove(owner, expected) {
  if (!same(readMove(owner), expected)) return false;
  localStorage.removeItem(key(owner));
  return true;
}
export async function lockMove(owner, run) {
  const locks = globalThis.navigator?.locks;
  if (!locks) return run();
  return locks.request('qhooks:payment:move:' + owner.toLowerCase(), { ifAvailable: true }, lock => {
    if (!lock) throw Error('A payment is already in progress. Check the other window before continuing.');
    return run();
  });
}

// An approval without a receipt. A wallet can speed up or cancel a transaction, and then its old hash never gets one. That a
// node does not know the hash proves nothing: the transaction can still wait elsewhere and land later. A wallet's transactions
// carry numbers that are used in order, so an approval is settled once its number is used, whichever transaction used it.
const SPREADS_MS = 60000;
const count = value => typeof value === 'string' && /^0x[0-9a-f]{1,16}$/i.test(value) ? BigInt(value) : null;
const numberOf = (known, owner) => typeof known?.from === 'string' && known.from.toLowerCase() === owner.toLowerCase()
  && count(known.nonce) !== null ? known.nonce : undefined;

/** settled: its number is used, and the allowance now is the answer. waiting: it can still land. unseen: no node knows it and
    nothing of this wallet is waiting, but it can still land. The wallet's next approval then takes its place or lands after it,
    so that one has to be confirmed before the allowance counts. `at` and `nonce` belong in the saved entry. */
export async function approvalFate({hash, owner, at, nonce}, read, now = Date.now()) {
  // An entry from before times were saved gets its minute from the first look.
  const since = at > 0 ? at : now;
  try {
    const [known, mined, queued] = await Promise.all([
      read('eth_getTransactionByHash', [hash]),
      read('eth_getTransactionCount', [owner, 'latest']),
      read('eth_getTransactionCount', [owner, 'pending'])
    ]);
    const entry = {at: since, nonce: numberOf(known, owner) ?? nonce}, used = count(mined), own = count(entry.nonce);
    if (known !== null || used === null) return {state: 'waiting', ...entry};
    if (own !== null && used > own) return {state: 'settled', ...entry};
    return {state: now - since >= SPREADS_MS && used === count(queued) ? 'unseen' : 'waiting', ...entry};
  } catch {
    return {state: 'waiting', at: since, nonce};
  }
}

/** The number of an approval that was just sent, while `wanted`. A new broadcast needs a moment to reach the node. */
export async function approvalNumber({hash, owner}, read, wanted = () => true, wait = ms => new Promise(done => setTimeout(done, ms))) {
  for (let i = 0; i < 3 && wanted(); i++) {
    if (i) await wait(1000);
    const known = await Promise.resolve().then(() => read('eth_getTransactionByHash', [hash])).catch(() => null);
    if (known) return numberOf(known, owner);
  }
}

const APPROVAL = '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925';
const topic = address => '0x' + address.slice(2).toLowerCase().padStart(64, '0');
/** What this transaction approved, as the coin logged it, or null. The allowance can be lower by now: an order may have used it. */
export function grantedAmount(receipt, {owner, token, spender}) {
  const logs = Array.isArray(receipt?.logs) ? receipt.logs : [], wanted = [APPROVAL, topic(owner), topic(spender)].join();
  const log = logs.filter(row => String(row?.address).toLowerCase() === token.toLowerCase() && Array.isArray(row.topics)
    && row.topics.join().toLowerCase() === wanted).pop();
  return /^0x[0-9a-f]{64}$/i.test(log?.data) ? BigInt(log.data) : null;
}

// A new approval replaces the one that open orders rely on. This note stays until the allowance was read afterwards, also when
// the page closes in between, so that the orders can offer to restore it.
const checkKey = (owner, chain, token) => 'qhooks.order-approval.check.v1:' + [owner, chain, token].join(':').toLowerCase();
export function approvalUnchecked(storage, owner, chain, token) {
  try { return storage?.getItem(checkKey(owner, chain, token)) === '1'; } catch { return false; }
}
export function markApproval(storage, owner, chain, token, unchecked) {
  try {
    if (unchecked) storage?.setItem(checkKey(owner, chain, token), '1');
    else storage?.removeItem(checkKey(owner, chain, token));
  } catch { /* Storage is blocked. The open ticket still says it. */ }
}

/** The approval did not leave enough for the orders that were already open. */
export function shortApproval(cause) {
  const waiting = cause?.mayHaveSubmitted === true;
  const error = Error(waiting
    ? 'Your approval is still confirming. Until it does, another open order of yours cannot fill. Check your wallet activity.'
    : 'Another open order of yours needs more spending permission than it has now, so it cannot fill. '
      + 'Choose Restore permission to fix it.');
  // `cause` would let the wallet's refusal speak instead of this sentence.
  return Object.assign(error, {ownWords: true, detail: cause, ...(waiting && {mayHaveSubmitted: true})});
}

/** A confirmed transaction needs a new approval when its permission is too small. */
export function insufficientApproval() {
  return Object.assign(Error('The approval was not enough. Your orders still need more spending permission. '
    + 'Try again and approve the full amount.'), {ownWords: true, approvalFinished: true});
}

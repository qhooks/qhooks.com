import { connectedAddress, ethCall, calldata, send, rpc } from "/qx-chain.locks2-da3676d6b7.mjs";
import { PERMIT2 } from './qx-order-policy.orders-1193e6f479.mjs';
import { tradePrefs } from './qx-trade-prefs.mjs';
import { oneClickPlan, withOneClick } from './qx-instant-bridge.mjs';
import { getWalletHub } from "/wallet-hub.mjs";
import { waitTransactionReceipt, pendingTransaction } from './qx-transaction-receipt.mjs';
import { approvalReceiptMatches } from './qx-order-approval-receipt.locks2-2af3e3c30c.mjs';
import {
  approvalFate,
  approvalNumber,
  approvalUnchecked,
  grantedAmount,
  markApproval,
  shortApproval,
  insufficientApproval,
} from './qx-order-approval-recovery.locks2-08965906c5.mjs';
import { withOrderApprovalLock } from './qx-order-approval-lock.locks2-876d32bb89.mjs';
import { readOwnedOrders } from './qx-orders-read.locks2-7cfebfd1d9.mjs';
import { orderHoldsCoins } from './qx-order-state.locks2-db0a2c1df5.mjs';
export const MAX_ORDER_APPROVAL = (1n << 256n) - 1n;
const key = (owner, chain, token) =>
  'qhooks.order-approval.pending.v1:' + owner.toLowerCase() + ':' + chain + ':' + token.toLowerCase();
const memory = new Map();
function saved(owner, chain, token) {
  const k = key(owner, chain, token);
  let p = memory.get(k);
  if (!p)
    try {
      p = JSON.parse(localStorage.getItem(k) || 'null');
    } catch {}
  return typeof p?.hash === 'string' &&
    /^0x[0-9a-f]{64}$/i.test(p.hash) &&
    typeof p?.amount === 'string' &&
    /^\d+$/.test(p.amount)
    ? p
    : null;
}
function remember(owner, chain, token, value) {
  const k = key(owner, chain, token);
  if (value) memory.set(k, value);
  else memory.delete(k);
  try {
    if (value) localStorage.setItem(k, JSON.stringify(value));
    else localStorage.removeItem(k);
  } catch {}
}
export async function orderAllowance(chain, token, owner) {
  const value = await ethCall(
    chain,
    token,
    calldata('0xdd62ed3e', ['address', 'address'], [owner, PERMIT2]),
    undefined,
    { purpose: 'transaction', signal: AbortSignal.timeout(8000) },
  );
  if (typeof value !== 'string' || !/^0x[0-9a-f]{1,64}$/i.test(value))
    throw Error('Your trading approval could not refresh.');
  return BigInt(value);
}
const storage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};
const mark = (owner, chain, token, unchecked) => markApproval(storage(), owner, chain, token, unchecked);
// `openOrders` reads what the open orders need. It is asked only when a later approval may have left them short.
export async function orderApprovalState(chain, token, owner, requiredAmount = 1n, openOrders) {
  const entry = saved(owner, chain, token);
  // An approval that no node knows needs a new one, not more waiting.
  const pending = entry?.unseen ? null : entry;
  let allowance;
  try {
    allowance = await orderAllowance(chain, token, owner);
  } catch (error) {
    if (!pending) throw error;
    return { mode: tradePrefs(owner).orderApproval, enabled: false, allowance: null, pending, refreshing: true };
  }
  let short = false;
  if (!pending && openOrders && approvalUnchecked(storage(), owner, chain, token)) {
    short = allowance < (await openOrders());
    if (!short && !entry) mark(owner, chain, token, false);
  }
  return {
    mode: tradePrefs(owner).orderApproval,
    enabled: !entry && allowance >= BigInt(requiredAmount),
    allowance,
    pending,
    short,
  };
}
// Confirm the approval itself; later fills may already have reduced the allowance. True when an earlier approval may still land:
// the next one then has to be confirmed, whatever the allowance says now.
async function settlePending(chain, token, owner, onStatus, assert, needs) {
  let pending = saved(owner, chain, token);
  if (!pending) return false;
  const guard = () => {
    assert();
    if (connectedAddress() !== owner) throw Error('Your wallet changed. Reopen trading access.');
  };
  guard();
  const read = (method, params) =>
    rpc(chain, method, params, { purpose: 'transaction', signal: AbortSignal.timeout(10000) });
  const missing = await read('eth_getTransactionReceipt', [pending.hash]).then(
    (value) => value === null,
    () => false,
  );
  if (missing) {
    const { state, at, nonce } = await approvalFate({ ...pending, owner }, read),
      unseen = state === 'unseen';
    guard();
    // A requested amount does not prove what the wallet sent.
    if (state === 'settled') {
      remember(owner, chain, token, null);
      return false;
    }
    pending = { ...pending, at, nonce, unseen };
    remember(owner, chain, token, pending);
    if (unseen) return true;
  }
  guard();
  let receipt;
  try {
    receipt = await waitTransactionReceipt(chain, pending.hash, { rpc, onStatus, assert: guard });
  } catch (error) {
    if (error.code === 'transaction_reverted') remember(owner, chain, token, null);
    throw error;
  }
  guard();
  if (!approvalReceiptMatches(receipt, { hash: pending.hash, owner, token, spender: PERMIT2 })) {
    let reached = false;
    try {
      reached = (await orderAllowance(chain, token, owner)) >= (needs ?? BigInt(pending.amount));
    } catch (cause) {
      throw Object.assign(pendingTransaction(chain, pending.hash), { cause });
    }
    guard();
    if (!reached) {
      remember(owner, chain, token, null);
      mark(owner, chain, token, true);
      throw insufficientApproval();
    }
  }
  remember(owner, chain, token, null);
  return false;
}
async function approve(chain, token, amount, onStatus, assert, bounded = false, needs = amount) {
  const owner = connectedAddress(),
    mode = tradePrefs(owner).orderApproval;
  if (!owner) throw Error('Connect your wallet first');
  const guard = () => {
    assert();
    if (connectedAddress() !== owner || tradePrefs(owner).orderApproval !== mode)
      throw Error('Your trading approval preference changed. Review it again.');
  };
  guard();
  const renew = await settlePending(chain, token, owner, onStatus, guard, needs);
  guard();
  const current = await orderAllowance(chain, token, owner);
  guard();
  if (!renew && current >= amount && (!bounded || current !== MAX_ORDER_APPROVAL)) return current;
  let submitted = null;
  const read = (method, params) =>
    rpc(chain, method, params, { purpose: 'transaction', signal: AbortSignal.timeout(10000) });
  const latest = () => saved(owner, chain, token)?.hash === submitted;
  const onSubmitted = (hash) => {
    submitted = hash;
    remember(owner, chain, token, { hash, amount: String(amount), at: Date.now() });
    mark(owner, chain, token, true);
    void approvalNumber({ hash, owner }, read, latest)
      .then((nonce) => {
        if (nonce && latest()) remember(owner, chain, token, { ...saved(owner, chain, token), nonce });
      })
      .catch(() => {});
  };
  const receipt = await send(
    chain,
    { to: token, data: calldata('0x095ea7b3', ['address', 'uint256'], [PERMIT2, amount]) },
    onStatus,
    guard,
    { onSubmitted },
  );
  guard();
  const pending = { hash: submitted || receipt.transactionHash, amount: String(amount) };
  if (!approvalReceiptMatches(receipt, { hash: pending.hash, owner, token, spender: PERMIT2 })) {
    const after = await orderAllowance(chain, token, owner);
    guard();
    remember(owner, chain, token, null);
    if (after < needs) throw insufficientApproval();
  }
  remember(owner, chain, token, null);
  // Wallets let people lower the amount while they approve. Null when the coin did not log what was approved.
  return grantedAmount(receipt, { owner, token, spender: PERMIT2 });
}
// The node that answers can be a moment behind the one that confirmed.
async function allowanceFor(chain, token, owner, needs) {
  let value = await orderAllowance(chain, token, owner);
  for (let i = 0; value < needs && i < 2; i++) {
    await new Promise((done) => setTimeout(done, 700));
    value = await orderAllowance(chain, token, owner);
  }
  return value;
}
// `others` is what the orders that were open before need, `needs` includes the new one, `approved` is what ensureOrderAllowance gave.
export async function orderApprovalCovers(chain, token, others, needs, approved) {
  const owner = connectedAddress(),
    known = typeof approved === 'bigint' && approved >= needs;
  const value = known ? approved : await allowanceFor(chain, token, owner, needs);
  if (value < others) {
    mark(owner, chain, token, true);
    throw shortApproval();
  }
  mark(owner, chain, token, false);
  return value >= needs;
}
// For open orders that a later approval left short, and nothing else.
export async function restoreOrderApproval(chain, token, openOrders, onStatus = () => {}, assert = () => {}) {
  const owner = connectedAddress();
  if (!owner) throw Error('Connect your wallet first');
  const start = await prepareOrderWallet(owner, chain, onStatus, assert);
  return withOrderApprovalLock(owner, chain, token, async () => {
    const open = await openOrders();
    assert();
    if (open)
      await withOneClick(oneClickPlan(owner, start?.entry, null), () =>
        approve(chain, token, open, onStatus, assert, true),
      );
    const currentOpen = await openOrders();
    assert();
    await orderApprovalCovers(chain, token, currentOpen, currentOpen);
  });
}
export async function prepareOrderWallet(owner, chain, onStatus = () => {}, assert = () => {}) {
  assert();
  const hub = getWalletHub(window),
    start = hub.snapshot().current;
  if (!owner || start?.owner?.toLowerCase() !== owner) throw Error('Connect the wallet that reviewed this order.');
  if (String(start.chainId) === String(chain)) return start;
  if (typeof hub.switchChain !== 'function') throw Error('Switch your wallet to the order network first.');
  onStatus('Switching to the order network…');
  assert();
  await hub.switchChain(String(chain));
  assert();
  const until = Date.now() + 6000;
  for (;;) {
    assert();
    const current = hub.snapshot().current;
    if (current?.owner && current.owner.toLowerCase() !== owner)
      throw Error('Your wallet changed. Review this order again.');
    if (
      current?.owner?.toLowerCase() === owner &&
      String(current.chainId) === String(chain) &&
      current.entry?.provider?.request &&
      (start.entry?.rdns !== 'io.qhooks.privy' || current.entry.provider !== start.entry.provider)
    )
      return current;
    if (Date.now() >= until) throw Error('Your wallet is still switching networks. Try again when it is ready.');
    await new Promise((r) => setTimeout(r, 50));
  }
}
export async function checkOrderApproval(chain, token, onStatus = () => {}, assert = () => {}, requiredAmount) {
  const owner = connectedAddress(),
    hub = getWalletHub(window),
    provider = hub.snapshot().current?.entry?.provider;
  const guard = () => {
    assert();
    if (!owner || connectedAddress() !== owner || hub.snapshot().current?.entry?.provider !== provider)
      throw Error('Your wallet changed. Reopen trading access.');
  };
  guard();
  await settlePending(chain, token, owner, onStatus, guard, requiredAmount);
  guard();
}
async function openOrderAmount(chain, token, owner) {
  const rows = await readOwnedOrders(owner, { required: true });
  const amounts = new Map();
  for (const row of rows) {
    if (!orderHoldsCoins(row) || String(row.chainId) !== String(chain) ||
      row.order.tokenIn.toLowerCase() !== token.toLowerCase() || row.order.trader.toLowerCase() !== owner.toLowerCase()) continue;
    const amount = BigInt(row.order.amountIn);
    const key = String(row.reservationKey || row.order.nonce);
    if (amount > (amounts.get(key) || 0n)) amounts.set(key, amount);
  }
  return [...amounts.values()].reduce((sum, amount) => sum + amount, 0n);
}
export async function enableOrderTrading(
  chain,
  token,
  onStatus = () => {},
  assert = () => {},
  requiredAmount = MAX_ORDER_APPROVAL,
  openOrders,
) {
  const owner = connectedAddress(),
    hub = getWalletHub(window),
    initial = hub.snapshot().current,
    pref = tradePrefs(owner);
  const before = () => {
    assert();
    const c = hub.snapshot().current;
    if (
      !owner ||
      connectedAddress() !== owner ||
      c?.owner?.toLowerCase() !== owner ||
      tradePrefs(owner).orderApproval !== 'once' ||
      tradePrefs(owner).mode !== pref.mode ||
      tradePrefs(owner).capUsd !== pref.capUsd ||
      c?.entry?.rdns !== initial?.entry?.rdns ||
      c?.entry?.uuid !== initial?.entry?.uuid
    )
      throw Error('Trading access changed. Review it again.');
  };
  before();
  const start = await prepareOrderWallet(owner, chain, onStatus, before),
    provider = start?.entry?.provider;
  const guard = () => {
    before();
    const c = hub.snapshot().current;
    if (c?.entry?.provider !== provider || String(c.chainId) !== String(chain))
      throw Error('Your wallet changed. Review trading access again.');
  };
  guard();
  // This explicit Enable button authorizes the token allowance, not an order. Trade caps still apply to placement.
  const approved = await withOneClick(oneClickPlan(owner, start?.entry, null), () =>
    approve(chain, token, MAX_ORDER_APPROVAL, onStatus, guard, false, BigInt(requiredAmount)),
  );
  const currentOpen = await (openOrders ? openOrders() : openOrderAmount(chain, token, owner));
  guard();
  // A fill may consume part of the confirmed grant. Current open orders still need a fresh allowance check.
  await orderApprovalCovers(chain, token, currentOpen, currentOpen);
  if (!(await orderApprovalCovers(chain, token, currentOpen, BigInt(requiredAmount), approved))) throw insufficientApproval();
  guard();
}
export async function ensureOrderAllowance(chain, token, spender, amount, onStatus = () => {}, assert = () => {}) {
  if (spender.toLowerCase() !== PERMIT2) throw Error('This trading approval does not match Permit2.');
  const owner = connectedAddress();
  if (!owner) throw Error('Connect your wallet first');
  assert();
  const renew = await settlePending(chain, token, owner, onStatus, assert, amount);
  assert();
  const mode = tradePrefs(owner).orderApproval;
  if (mode === 'bounded') return approve(chain, token, amount, onStatus, assert, true);
  const allowance = await orderAllowance(chain, token, owner);
  assert();
  if (connectedAddress() !== owner || tradePrefs(owner).orderApproval !== mode)
    throw Error('Your trading approval preference changed. Review it again.');
  // Some coins lower even an unlimited approval with every trade. What counts is whether it covers these orders.
  if (renew || allowance < amount)
    throw Object.assign(Error('Enable trading for this token first.'), { code: 'order_enable_required' });
  return allowance;
}

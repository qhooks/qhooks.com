import {shortApproval} from './qx-order-approval-recovery.locks2-08965906c5.mjs';
import {
  pendingSubmission,
  checkSubmission,
  rememberSubmission,
  forgetSubmission,
  submissionRefused,
  acknowledgeSubmission,
  submissionMessage,
  SUBMISSION_WORDS
} from './qx-order-submission.locks2-0077ac421a.mjs';
import {orderReservationAmount} from './qx-order-reservation.locks2-b077429b7d.mjs';
import {withOrderApprovalLock, withOrderSignature} from './qx-order-approval-lock.locks2-876d32bb89.mjs';
import {orderHoldsCoins} from './qx-order-state.locks2-db0a2c1df5.mjs';
import {requireSafeOrder, ORDERS_SAFETY_PAUSED, revokeKnownOrders} from './qx-order-safety.orders-5afe151042.locks2-b80fb407bc.mjs';
import {PERMIT2, orderRequestAllowed} from './qx-order-policy.orders-1193e6f479.mjs';
const openAmount = (rows, chain, token) => {
  const amounts = new Map();
  for (const row of rows)
    if (orderHoldsCoins(row) && String(row.chainId) === String(chain) && row.order.tokenIn === token) {
      const amount = BigInt(row.order.amountIn),
        key = String(row.reservationKey || row.order.nonce);
      if (amount > (amounts.get(key) || 0n)) amounts.set(key, amount);
    }
  return [...amounts.values()].reduce((a, b) => a + b, 0n);
};
export async function safeCapabilities(chain, token, owner) {
  const r = await fetch(
      '/api/orders/capabilities?' + new URLSearchParams({chain: String(chain), token, wallet: owner || ''}),
      {cache: 'no-store'}
    ),
    v = r.ok ? await r.json() : null;
  if (v?.version !== 3 || !v.orderTypes?.limit) throw Error(v?.reasons?.orders || ORDERS_SAFETY_PAUSED);
  return v;
}
export async function checkPreparedSubmission(m, owner, d = {}, assert = () => {}) {
  let store;
  try {
    store = d.storage ?? globalThis.localStorage;
  } catch {
    /* Use the open ticket when storage is blocked. */
  }
  const memory = d.pendingOrder;
  const sent =
    pendingSubmission(store, owner, Number(m.chainId), m.token) ||
    (memory?.owner === owner && memory.chain === Number(m.chainId) && memory.token === m.token ? memory : undefined);
  if (sent) {
    const state = await checkSubmission(store, sent, () => d.myOrders(owner, {required: true}));
    assert();
    if (state === 'found' || state === 'missing') d.onSubmission?.(undefined, sent);
    if (state !== 'missing') {
      throw Object.assign(Error(submissionMessage(state, sent)), {
        mayHaveSubmitted: state !== 'found',
        orderSubmission: true,
        pendingOrder: sent
      });
    }
    throw Error(SUBMISSION_WORDS.missing);
  }
  return store;
}

export async function placePrepared(
  {market: m, owner, request, assertContext = () => {}, onStatus = () => {}},
  deps = {}
) {
  const d = deps,
    same = () => {
      assertContext();
      if (d.connectedAddress() !== owner) throw Error('Your wallet changed. Review this order again.');
    };
  same();
  return withOrderApprovalLock(owner, m.chainId, request.side === 'buy' ? m.quote : m.token, async () => {
    const store = await checkPreparedSubmission(m, owner, d, same);
    const prepare = async () => {
      try {
        return await d.post('/api/orders/prepare', {
          referrer: d.savedReferrer?.() || '',
          ...request,
          quoteToken: m.quote,
          quoteSymbol: m.quoteSymbol,
          chainId: Number(m.chainId),
          token: m.token,
          trader: owner
        });
      } catch (error) {
        if (error.body?.error === 'order_approval_required') return error.body;
        throw error;
      }
    };
    let prepared = await prepare();
    if (prepared?.error === 'order_approval_required') {
      const a = prepared.approval,
        token = request.side === 'buy' ? m.quote : m.token;
      if (
        a?.needed !== true ||
        a.token !== token ||
        a.trader !== owner ||
        a.spender !== PERMIT2 ||
        a.chainId !== Number(m.chainId) ||
        !/^[1-9]\d{0,77}$/.test(a.amount) ||
        BigInt(a.amount) >= 1n << 256n
      ) {
        throw Error('Review permission for this order again.');
      }
      same();
      if ((await d.erc20(m.chainId, token, owner)).balance < BigInt(a.amount))
        throw Error('Review your token balance.');
      await d.ensureAllowance(m.chainId, token, PERMIT2, BigInt(a.amount), onStatus, same);
      same();
      prepared = await prepare();
    }
    same();
    if (
      prepared?.version !== 3 ||
      prepared.fees?.draft !== false ||
      !prepared.group ||
      !Array.isArray(prepared.orders) ||
      !prepared.orders.length ||
      prepared.orders.length > 5
    )
      throw Error(ORDERS_SAFETY_PAUSED);
    for (const leg of prepared.orders) {
      requireSafeOrder(m.chainId, leg.order);
      requireRequestedFloor(leg, request);
      if (
        leg.order.trader !== owner ||
        leg.order.tokenIn !== (request.side === 'buy' ? m.quote : m.token) ||
        leg.order.tokenOut !== (request.side === 'buy' ? m.token : m.quote) ||
        BigInt(leg.order.amountIn) > BigInt(request.amount.value) ||
        ![leg.order.tokenIn, leg.order.tokenOut].includes(m.token) ||
        JSON.stringify(leg.order) !== JSON.stringify(leg.typedData?.message?.witness) ||
        !orderRequestAllowed(
          {method: 'eth_signTypedData_v4', params: [owner, JSON.stringify(leg.typedData)]},
          m.chainId,
          owner
        )
      )
        throw Error('Prepare this order again.');
    }
    const max = orderReservationAmount(prepared.orders, prepared.group);
    const token = prepared.orders[0].order.tokenIn;
    if (prepared.orders.some((l) => l.order.tokenIn !== token)) throw Error('Prepare this order again.');
    const existing = openAmount(await d.myOrders(owner, {required: true}), m.chainId, token);
    same();
    const held = (await d.erc20(m.chainId, token, owner)).balance;
    same();
    if (held < existing + max)
      throw Error('Your open orders already reserve these tokens. Lower the amount or cancel an order.');
    let approved = await d.ensureAllowance(m.chainId, token, PERMIT2, existing + max, onStatus, same);
    same();
    // An order from another device can arrive while this wallet is asked. The approval above must not leave it short.
    const now = openAmount(await d.myOrders(owner, {required: true}), m.chainId, token);
    same();
    const fits = held >= now + max, needs = fits ? now + max : now;
    if (now > existing) {
      try {
        approved = await d.ensureAllowance(m.chainId, token, PERMIT2, needs, onStatus, same);
      } catch (error) {
        if (error?.mayHaveSubmitted) throw shortApproval(error);
        await d.approvalCovers(m.chainId, token, now, now);
        throw error;
      }
      same();
    }
    // Wallets let people lower the amount while they approve. The order could then never fill.
    const full = await d.approvalCovers(m.chainId, token, now, needs, approved);
    same();
    if (!fits) throw Error('Your open orders already reserve these tokens. Lower the amount or cancel an order.');
    if (!full)
      throw Error('Your wallet approved less than your open orders and this one need. Try again and approve the full amount.');
    const orders = [];
    for (const leg of prepared.orders) {
      same();
      const signature = await withOrderSignature((check) => d.signTypedData(m.chainId, leg.typedData, check), same);
      same();
      orders.push({
        kind: leg.kind,
        order: leg.order,
        signature,
        hops: leg.hops,
        ...(leg.route ? {route: leg.route} : {})
      });
    }
    same();
    const submitted = rememberSubmission(store, prepared, owner, Number(m.chainId), m.token);
    d.onSubmission?.(submitted);
    try {
      const result = await d.post(
        orders.length > 1 ? '/api/orders/batch' : '/api/orders',
        orders.length > 1
          ? {chainId: Number(m.chainId), group: prepared.group, orders}
          : {...orders[0], chainId: Number(m.chainId), group: prepared.group}
      );
      acknowledgeSubmission(result, prepared);
      forgetSubmission(store, submitted);
      d.onSubmission?.(undefined, submitted);
      return result;
    } catch (error) {
      const uncertain = !submissionRefused(error);
      if (!uncertain) {
        forgetSubmission(store, submitted);
        d.onSubmission?.(undefined, submitted);
      }
      throw Object.assign(uncertain ? Error(SUBMISSION_WORDS.waiting) : error, {
        mayHaveSubmitted: uncertain,
        orderSubmission: uncertain,
        ...(uncertain && {pendingOrder: submitted})
      });
    }
  });
}
export async function prepareBracket(
  {market, owner, amountIn, tp, sl, floorPct = 3, days, onStatus = () => {}, assertContext = () => {}},
  deps
) {
  const bps = Math.round(floorPct * 100);
  if (
    !(amountIn > 0n) ||
    typeof floorPct !== 'number' ||
    !Number.isFinite(floorPct) ||
    floorPct < 0.1 ||
    floorPct > 20 ||
    Math.abs(floorPct * 100 - bps) > 1e-9
  ) {
    throw Error('Review the amount and a floor of 0.1–20 percent (10–2000 whole basis points; 100 bps = 1%).');
  }
  const result = await placePrepared(
    {
      market,
      owner,
      assertContext,
      onStatus,
      request: {
        kind: 'tpsl',
        side: 'sell',
        amount: {unit: 'raw', value: String(amountIn)},
        expiryDays: days,
        slippageBps: bps,
        tpsl: {
          tp: tp ? [{trigger: {unit: 'quote_price', value: String(tp)}, sellPct: 100}] : [],
          sl: sl ? {trigger: {unit: 'quote_price', value: String(sl)}, sellPct: 100} : null,
          slippageBps: bps,
          tpSlippageBps: Math.min(300, bps)
        } // the form's setting is about the stop only
      }
    },
    deps
  );
  return result.placed || [result];
}
export async function revokeRows(
  rows,
  chain,
  owner,
  {
    connectedAddress,
    send,
    onStatus = () => {},
    fetchImpl = (...args) => fetch(...args),
    storage = globalThis.localStorage
  } = {}
) {
  const assert = () => {
    if (connectedAddress() !== owner) throw Error('Your wallet changed.');
  };
  const rpc = async (method, params) => {
    const response = await fetchImpl('/api/rpc/' + chain, {
      method: 'POST',
      headers: {'content-type': 'application/json', 'x-qhooks-read-purpose': 'transaction'},
      body: JSON.stringify({jsonrpc: '2.0', id: 1, method, params})
    });
    const value = await response.json();
    if (!response.ok || value.error || !Object.hasOwn(value, 'result'))
      throw Error('Your order cancellation could not refresh.');
    assert();
    return value.result;
  };
  return revokeKnownOrders({
    rows,
    chain,
    owner,
    storage,
    assert,
    refresh: async () => {
      const response = await fetchImpl('/api/orders/list?trader=' + owner + '&chain=' + chain, {cache: 'no-store'});
      const body = response.ok ? await response.json() : null;
      if (!Array.isArray(body?.orders)) throw Error('Refresh Orders to check for a sale.');
      return body.orders;
    },
    bitmap: async (word) =>
      BigInt(
        await rpc('eth_call', [
          {
            to: PERMIT2,
            data: '0x4fe02b44' + owner.slice(2).padStart(64, '0') + BigInt(word).toString(16).padStart(64, '0')
          },
          'latest'
        ])
      ),
    receipt: (hash) => rpc('eth_getTransactionReceipt', [hash]),
    send: (tx, onSubmitted) => send(chain, tx, onStatus, assert, {onSubmitted})
  });
}

export function rejectLocalTyped(chain, order) {
  requireSafeOrder(chain, order);
  throw Error('Use the server-prepared typed order.');
}

/** The price limit of each signed leg must be the one asked for. The prepared leg names its own trigger price: the coin's
    price may have moved since this ticket opened, and that is no reason to refuse. */
export function requireRequestedFloor(leg, request) {
  const refuse = () => { throw Error('Prepare this order again.'); };
  try {
    const {tdec, qdec} = leg.view;
    if (![tdec, qdec].every(n => Number.isInteger(n) && n >= 0 && n <= 36)) return refuse();
    const side = ['limit', 'twap'].includes(request.kind) ? request.side : 'sell';
    let trigger = request.trigger;
    let slip = request.kind === 'limit' ? 0 : Number(request.slippageBps ?? request.tpsl?.slippageBps ?? 300);
    if (request.kind === 'tpsl') {
      if (leg.kind === 'take_profit' && /^tp[1-4]$/.test(leg.leg)) {
        trigger = request.tpsl?.tp?.[Number(leg.leg.slice(2)) - 1]?.trigger;
        slip = Number(request.tpsl?.tpSlippageBps ?? slip);
      } else if (leg.kind === 'stop' && leg.leg === 'sl') trigger = request.tpsl?.sl?.trigger;
      else return refuse();
    } else if (leg.kind !== request.kind) return refuse();
    if (!Number.isInteger(slip) || slip < 0 || slip > 2000) return refuse();
    const price = trigger?.unit === 'quote_price' ? trigger.value : leg.view.price;
    if (!(Number(price) > 0) || !Number.isFinite(Number(price))) return refuse();
    const match = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(price).trim());
    if (!match || Math.abs(Number(match[3] || 0)) > 324) return refuse();
    const fraction = match[2] || '';
    const exponent = Number(match[3] || 0) - fraction.length + qdec - tdec;
    const numerator = BigInt(match[1] + fraction) * 10n ** BigInt(Math.max(0, exponent));
    const denominator = 10n ** BigInt(Math.max(0, -exponent));
    const [out, input] = side === 'buy' ? [denominator, numerator] : [numerator, denominator];
    const den = input * BigInt(side === 'buy' ? 10000 + slip : 10000);
    const num = out * 10n ** 36n * BigInt(side === 'buy' ? 10000 : 10000 - slip);
    const minimum = (num + den - 1n) / den;
    if (BigInt(leg.order.minOutPerIn) + 1n < minimum) return refuse();
  } catch {
    return refuse();
  }
}

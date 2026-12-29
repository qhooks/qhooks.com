export const ARRIVES_MS = 120000;
export const SUBMISSION_WORDS = {
  waiting:
    'Your last order was sent, but no answer came back. Give it two minutes, then check again before you place another.',
  found: 'Your last order did arrive. You can see it in your orders.',
  missing: 'Nothing is waiting. You can place it again.',
  partial: 'Part of this order is active. Check Orders and cancel the rest before placing another.'
};
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
export const submissionKey = (owner, chain, token) =>
  'qhooks.order-submit.pending.v1:' + owner.toLowerCase() + ':' + chain + ':' + token.toLowerCase();

export function rememberSubmission(store, p, owner, chain, token) {
  const nonces = [...new Set(p.orders.map((leg) => String(leg.order.nonce)))];
  const pending = {owner, chain, token, group: p.group, nonces, at: Date.now()};
  try {
    store?.setItem(submissionKey(owner, chain, token), JSON.stringify(pending));
  } catch {
    /* The ticket keeps the note. */
  }
  return pending;
}

export function pendingSubmission(store, owner, chain, token) {
  try {
    const value = JSON.parse(store?.getItem(submissionKey(owner, chain, token)) || 'null');
    return value &&
      same(value.owner, owner) &&
      value.chain === chain &&
      same(value.token, token) &&
      typeof value.group === 'string' &&
      Number.isFinite(value.at) &&
      Array.isArray(value.nonces) &&
      value.nonces.length
      ? value
      : undefined;
  } catch {
    return undefined;
  }
}

export function forgetSubmission(store, p) {
  try {
    const saved = pendingSubmission(store, p.owner, p.chain, p.token);
    if (
      saved?.group === p.group &&
      saved.nonces.length === p.nonces.length &&
      saved.nonces.every((nonce) => p.nonces.includes(nonce))
    ) {
      store.removeItem(submissionKey(p.owner, p.chain, p.token));
    }
  } catch {
    /* Keep any note that could not be read. */
  }
}

function matchingRows(p, rows) {
  return p.nonces.map((nonce) =>
    rows.find(
      (row) =>
        Number(row.chainId) === p.chain &&
        same(row.order?.trader, p.owner) &&
        String(row.order?.nonce) === nonce &&
        (!row.group || row.group === p.group)
    )
  );
}
const active = (row) => row && (['open', 'sent'].includes(row.status) || row.retryPending === true);
const done = (row) => row && ['filled', 'expired', 'failed', 'closed'].includes(row.status) && !row.retryPending;
// Earlier replies omit this field. Explicit incomplete values from current replies still wait.
const ready = (row) => row && (row.groupReady === undefined ||
  row.groupReady === true || row.groupReady === 1 || row.groupReady === 2);
const received = (row) => done(row) || (active(row) && (row.status !== 'open' || ready(row)));
export function submissionState(p, rows, now = Date.now()) {
  const parts = matchingRows(p, rows);
  const cancelled = (row) => row?.status === 'cancelled' && !row.retryPending;
  if (parts.every(received)) return 'found';
  // The server marks a group ready only once every part is stored. A part that ended or was cancelled later did arrive.
  if (parts.some(ready) && parts.every((row) => received(row) || cancelled(row)) && !parts.every(cancelled)) return 'found';
  if (Math.abs(now - p.at) < ARRIVES_MS) return 'waiting';
  if (parts.every((row) => !row || cancelled(row))) return 'missing';
  // One part traded and the others are closed: nothing is left to cancel, so nothing may hold the next order back.
  if (!parts.some(active)) return 'found';
  return 'partial';
}

export function submissionMessage(state, p) {
  if (state === 'waiting' && typeof p?.refusal === 'string') return p.refusal;
  if (state === 'waiting' && p?.incompleteParts?.length) {
    return 'Your last order is not complete yet. Check Orders before placing another.';
  }
  if (state !== 'partial' || !p) return SUBMISSION_WORDS[state];
  const parts = [];
  if (p.activeParts?.length) parts.push('Part ' + p.activeParts.join(', ') + ' of ' + p.nonces.length + ' is active.');
  if (p.completedParts?.length) parts.push('Part ' + p.completedParts.join(', ') + ' is done.');
  if (p.incompleteParts?.length) parts.push('Part ' + p.incompleteParts.join(', ') + ' is incomplete.');
  return parts.join(' ') + ' Cancel the rest in Orders before placing another.';
}

export async function checkSubmission(store, p, list) {
  const rows = await list(p.owner, String(p.chain));
  const state = submissionState(p, rows);
  const parts = matchingRows(p, rows);
  p.activeParts = parts.flatMap((row, i) => (active(row) && received(row) ? [String(i + 1)] : []));
  p.completedParts = parts.flatMap((row, i) => (done(row) ? [String(i + 1)] : []));
  p.incompleteParts = parts.flatMap((row, i) => (active(row) && !received(row) ? [String(i + 1)] : []));
  if (state === 'found' || state === 'missing') forgetSubmission(store, p);
  return state;
}

export function submissionRefused(error) {
  const body = error?.body;
  const batch = body && typeof body === 'object' && ('failedIndex' in body || 'withdrawn' in body);
  if (batch && (!Number.isInteger(body.failedIndex) || body.failedIndex < 0 ||
      !Number.isInteger(body.withdrawn) || body.withdrawn !== body.failedIndex)) return false;
  return (
    error?.status >= 400 &&
    error.status < 500 &&
    (!error.code || error.code === 'http' || error.code === body?.error) &&
    typeof error.body?.error === 'string' &&
    /^[a-z][a-z0-9_]{0,79}$/.test(error.body.error)
  );
}

export function acknowledgeSubmission(value, p) {
  const hash = (row) =>
    row?.ok !== false && /^0x[0-9a-f]{64}$/i.test(row?.hash || '') && ['open', 'sent', 'filled'].includes(row.status);
  const valid =
    value?.ok === true &&
    ((p.orders.length === 1 && hash(value)) ||
      (value.group === p.group &&
        Array.isArray(value.placed) &&
        value.placed.length === p.orders.length &&
        value.placed.every(hash) &&
        new Set(value.placed.map((row) => row.hash)).size === p.orders.length));
  if (!valid) throw Error('The order reply could not be read. Check Orders before placing another.');
  return value;
}

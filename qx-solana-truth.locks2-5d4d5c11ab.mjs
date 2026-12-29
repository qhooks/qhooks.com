import {base58Encode} from './qx-solana-identity.mjs';

export const validSolSignature = value => typeof value === 'string' && /^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(value);
export const validSolHeight = value => Number.isSafeInteger(value) && value > 0;
export const mintPrecision = value => Number.isInteger(value) && value >= 0 && value <= 36 ? value : null;
export function solPriceImpact(order) {
  const percent = value => value !== null && value !== undefined && value !== '' &&
    ['number', 'string'].includes(typeof value) && Number.isFinite(Number(value));
  if (percent(order?.priceImpact)) return Number(order.priceImpact);
  return percent(order?.priceImpactPct) ? Number(order.priceImpactPct) * 100 : null;
}
/** The first signature is the transaction identity; store no signed bytes. It belongs to whoever pays the network fee:
 * null while that is another account that signs after the person did. */
export function signedSolSignature(encoded) {
  const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  let at = 0, count = 0, shift = 0, byte;
  do {
    if (at >= 3 || at >= bytes.length) throw Error('Invalid signed transaction');
    byte = bytes[at++];
    count |= (byte & 127) << shift;
    shift += 7;
  } while (byte & 128);
  if (count < 1 || count > 16 || at + count * 64 >= bytes.length) throw Error('Invalid signed transaction');
  const signature = bytes.slice(at, at + 64);
  if (!bytes.slice(at, at + count * 64).some(v => v !== 0)) throw Error('The wallet did not sign.');
  return signature.some(v => v !== 0) ? base58Encode(signature) : null;
}
/** Exact owner/mint changes inside this receipt, never two independently read balances. */
export function solReceiptDelta(transaction, signature, owner, mint, decimals, side) {
  if (transaction?.transaction?.signatures?.[0] !== signature || transaction?.meta?.err !== null ||
      mintPrecision(decimals) === null) return null;
  const meta = transaction.meta;
  if (!Array.isArray(meta.preTokenBalances) || !Array.isArray(meta.postTokenBalances)) return null;
  const sum = rows => {
    let total = 0n;
    for (const row of rows) {
      if (row.owner !== owner || row.mint !== mint) continue;
      if (row.uiTokenAmount?.decimals !== decimals || !/^\d+$/.test(row.uiTokenAmount?.amount ?? '')) return null;
      total += BigInt(row.uiTokenAmount.amount);
    }
    return total;
  };
  const before = sum(meta.preTokenBalances), after = sum(meta.postTokenBalances);
  if (before === null || after === null) return null;
  const delta = side === 'sell' ? before - after : after - before;
  return delta > 0n ? delta : null;
}
/** A wallet may add instructions; only the finalized owner's reviewed coin movement is alternative proof. */
export function solTradeReceiptMatches(transaction, signature, trade) {
  if (!trade || !['buy', 'sell'].includes(trade.side) || mintPrecision(trade.decimals) === null) return false;
  const keys = transaction?.transaction?.message?.accountKeys;
  if (!Array.isArray(keys) || !keys.some(key => key.pubkey === trade.owner && key.signer === true)) return false;
  return solReceiptDelta(transaction, signature, trade.owner, trade.mint, trade.decimals, trade.side) !== null;
}
/** Public message identity; signature bytes are never persisted as a transaction. */
export function solMessage(encoded) {
  const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
  let at = 0, count = 0, shift = 0, byte;
  do {
    if (at >= 3 || at >= bytes.length) throw Error('Invalid transaction');
    byte = bytes[at++];
    count |= (byte & 127) << shift;
    shift += 7;
  } while (byte & 128);
  at += count * 64;
  if (!count || at >= bytes.length) throw Error('Invalid transaction');
  return btoa(String.fromCharCode(...bytes.slice(at)));
}
export async function solMessageId(encoded) {
  const bytes = Uint8Array.from(atob(solMessage(encoded)), c => c.charCodeAt(0));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
}
const journalMemory = new WeakMap();
/** Reserve under a browser lock before prompting; unavailable storage retains this tab's receipt. */
export function solanaJournal(storage) {
  let memory = journalMemory.get(storage);
  if (!memory) journalMemory.set(storage, memory = new Map());
  const key = (owner, mint) => 'qhooks:sol-trade:v1:' + owner + ':' + mint;
  let warned = false;
  const releases = new Map();
  const journal = {
    read(owner, mint) {
      const k = key(owner, mint);
      try {
        const text = storage.getItem(k);
        if (text) return JSON.parse(text);
      } catch {}
      return memory.get(k) ?? null;
    },
    save(owner, mint, row) {
      const k = key(owner, mint), previous = journal.read(owner, mint);
      if (previous?.attemptId && previous.attemptId !== row.attemptId) throw Error('Check the earlier trade.');
      memory.set(k, {...row});
      try {
        const text = JSON.stringify(row);
        storage.setItem(k, text);
        if (storage.getItem(k) !== text) throw Error('storage');
        if (validSolSignature(row.signature)) {
          releases.get(k)?.();
          releases.delete(k);
        }
      } catch {
        if (!warned) {
          warned = true;
          globalThis.alert?.('This browser cannot remember payments. Keep this page open until it is done.');
        }
      }
    },
    async reserve(owner, mint, row) {
      const claim = () => {
        if (journal.read(owner, mint)) throw Error('Check the earlier trade.');
        journal.save(owner, mint, row);
        return row;
      };
      if (globalThis.navigator?.locks) return new Promise((resolve, reject) => {
        void navigator.locks.request(key(owner, mint), {ifAvailable: true}, async lock => {
          if (!lock) throw Error('Check the earlier trade in the other tab.');
          const held = new Promise(done => { releases.set(key(owner, mint), done); });
          try { resolve(claim()); } catch (error) { releases.delete(key(owner, mint)); throw error; }
          await held;
        }).catch(reject);
      });
      return claim();
    },
    clear(owner, mint, attemptId) {
      const previous = journal.read(owner, mint);
      if (!previous || (previous.attemptId ?? previous.signature) !== attemptId) return;
      releases.get(key(owner, mint))?.();
      releases.delete(key(owner, mint));
      memory.delete(key(owner, mint));
      try { storage.removeItem(key(owner, mint)); } catch {}
    }
  };
  return journal;
}
export async function readSolSettlement(fetchImpl, signature, lastValidBlockHeight, expectedMessage, {timeoutMs = 5000, trade} = {}) {
  if (!validSolSignature(signature)) throw Error('Invalid Solana signature');
  const controller = new AbortController();
  let timer;
  try {
    return await Promise.race([(async () => {
      const r = await fetchImpl('/api/terminal/sol/settlement', {method: 'POST', signal: controller.signal,
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({signature, lastValidBlockHeight, expectedMessage, trade})});
      const body = await r.json();
      if (!r.ok || body.signature !== signature || !['sent', 'reverted', 'checking'].includes(body.state)) throw Error('Checking');
      return body;
    })(), new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(Error('Checking')); }, timeoutMs); })]);
  } finally { clearTimeout(timer); }
}

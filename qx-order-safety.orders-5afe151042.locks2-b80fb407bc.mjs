import {withdrawalStatus} from './qx-order-state.locks2-db0a2c1df5.mjs';
export const ORDERS_SAFETY_PAUSED='Orders on this chain are paused for a safety upgrade';
export const CANCELLED_HERE='Removed here, but it could still trade. Choose Cancel on the network to make it final.';
export const V3_CHAINS=Object.freeze(['4663','8453','56']);
export const DEFAULT_STOP_SLIP_BPS=300,MAX_STOP_SLIP_BPS=2000;
export const isSafeOrder=(chain,order)=>V3_CHAINS.includes(String(chain))&&String(order?.filler||'').toLowerCase()==='0x9f57ea4801259f12ad68564615a7ddf5a1c820e5'&&typeof order?.upToBalance==='boolean';
export function requireSafeOrder(chain,order){if(!isSafeOrder(chain,order))throw Object.assign(Error(ORDERS_SAFETY_PAUSED),{code:'orders_safety_paused',status:409});return order;}
export function floorWithinTrigger(order,key){
 if(BigInt(order.triggerSqrtPriceX96||0)===0n)return true;
 if(!key||![key.currency0,key.currency1].includes(order.tokenIn)||![key.currency0,key.currency1].includes(order.tokenOut))return false;
 const s=BigInt(order.triggerSqrtPriceX96),q=1n<<192n,scale=10n**36n;
 const num=key.currency0===order.tokenIn?s*s*scale:q*scale,den=key.currency0===order.tokenIn?q:s*s;
 return num>0n&&den>0n&&BigInt(order.minOutPerIn)*10000n*den>=num*8000n;
}
export function nonceRevocations(rows,owner,chain){
 if(!Array.isArray(rows)||rows.length>256||!/^0x[0-9a-f]{40}$/i.test(owner||''))throw Error('Refresh the listed orders before revoking.');
 const words=new Map();for(const r of rows){const o=r?.order;if(String(r.chainId)!==String(chain)||String(o?.trader).toLowerCase()!==owner.toLowerCase()||!/^\d{1,78}$/.test(String(o?.nonce)))throw Error('These orders do not match this wallet and chain.');const n=BigInt(o.nonce);if(n>=(1n<<256n))throw Error('This order nonce is invalid.');const word=n>>8n;words.set(word,(words.get(word)||0n)|(1n<<(n&255n)));}
 return[...words].map(([word,mask])=>({word:String(word),mask:String(mask),to:'0x000000000022d473030f116ddee9f6b43ac78ba3',data:'0x3ff9dcb1'+word.toString(16).padStart(64,'0')+mask.toString(16).padStart(64,'0'),value:'0',kind:'cancel'}));
}
export function nonceWasRevoked(row,owner,storage){try{return storage?.getItem('qhooks.order-revoked.v1:'+owner.toLowerCase()+':'+row.chainId+':'+row.order.nonce)==='1';}catch{return false;}}
export async function retryOrderRead(read) {
  try {
    return await read();
  } catch (error) {
    if (error?.name === 'AbortError' || (error?.status >= 400 && error.status < 500 && error.status !== 408)) throw error;
    return read();
  }
}

const uncertain = message => Object.assign(Error(message), { mayHaveSubmitted: true });
const unresolved = 'Still confirming. Check wallet activity before retrying.';
const recoveryError = 'Check wallet activity before retrying this revocation.';
const storageError = 'Order recovery storage is unavailable. Retry before signing.';
// Cancelling an order twice is harmless, not cancelling it is not: an unanswered request holds back the next one for a while only.
const REQUEST_WAIT = 10 * 60000;
const validHash = hash => /^0x[0-9a-f]{64}$/i.test(hash || '');

// A bit is final for the nonce, but a fill could have consumed it first.
// Compare only this owner's rows on this chain, including paired orders.
async function cancellationResults(rows, { owner, chain, refresh, receipt, assert, invalidations = new Map() }) {
  await assert();
  const current = await retryOrderRead(async () => {
    const list = await refresh?.();
    if (!Array.isArray(list)) throw Error('Refresh Orders to check for a fill.');
    return list;
  }).catch(() => []);
  await assert();
  const byNonce = new Map();
  for (const row of current) {
    if (String(row.chainId) !== String(chain) || String(row.order?.trader).toLowerCase() !== owner.toLowerCase()) continue;
    const nonce = String(row.order.nonce);
    if (!byNonce.has(nonce)) byNonce.set(nonce, []);
    byNonce.get(nonce).push(row);
  }
  const receipts = new Map();
  const results = [];
  for (const original of rows) {
    const nonce = String(original.order.nonce);
    const matches = byNonce.get(nonce) ?? [];
    let filled = original.status === 'filled' ? original : matches.find(r => r.status === 'filled');
    const provenMask = invalidations.get(String(BigInt(nonce) >> 8n)) || 0n;
    const proven = (provenMask & (1n << (BigInt(nonce) & 255n))) !== 0n;
    let unknown = !matches.some(r => r.hash === original.hash)
      || matches.some(r => r.note === 'nonce_consumed') && !proven;
    for (const row of matches) {
      if (filled || row.status !== 'sent') continue;
      if (!receipts.has(row.tx)) {
        const rc = row.tx ? await retryOrderRead(() => receipt(row.tx)).catch(() => null) : null;
        await assert();
        receipts.set(row.tx, rc);
      }
      const rc = receipts.get(row.tx);
      if (rc?.status === '0x1') filled = row;
      else if (rc?.status !== '0x0') unknown = true;
    }
    let status = unknown ? 'unknown' : 'revoked';
    if (filled) status = filled.hash === original.hash ? 'filled' : 'paired';
    results.push({ hash: original.hash, chainId: String(chain), nonce, status });
  }
  return results;
}

export async function revokeKnownOrders(options) {
  const { rows, owner, chain, storage, bitmap, receipt, send, trackCancellation, assert = () => {} } = options;
  const transactions = nonceRevocations(rows, owner, chain);
  const hashes = [];
  const invalidations = new Map();
  async function verifyInvalidation(tx, hash, mask) {
    if (!validHash(hash)) return false;
    const rc = await retryOrderRead(() => receipt(hash)).catch(() => null);
    await assert();
    if (rc?.transactionHash?.toLowerCase() !== hash.toLowerCase() || rc?.status !== '0x1'
      || rc.from?.toLowerCase() !== owner.toLowerCase() || rc.to?.toLowerCase() !== tx.to.toLowerCase()) return false;
    invalidations.set(tx.word, (invalidations.get(tx.word) || 0n) | BigInt(mask));
    return true;
  }
  if (!storage?.getItem || !storage?.setItem || !storage?.removeItem) throw Error(storageError);
  async function invalidate(tx) {
    await assert();
    const key = 'qhooks.order-revoke.pending.v1:' + owner.toLowerCase() + ':' + chain + ':' + tx.word;
    let prior;
    try {
      prior = JSON.parse(storage.getItem(key) || 'null');
    } catch {
      throw Error(recoveryError);
    }
    const readBits = async () => {
      const bits = BigInt(await retryOrderRead(() => bitmap(tx.word)));
      await assert();
      return bits;
    };
    const savedKey = 'qhooks.order-revoke.confirmed.v1:' + owner.toLowerCase() + ':' + chain + ':' + tx.word;
    let saved;
    try { saved = JSON.parse(storage.getItem(savedKey) || 'null'); } catch {}
    if (saved && /^\d+$/.test(String(saved.mask)) && (BigInt(saved.mask) & BigInt(tx.mask)) === BigInt(tx.mask)) {
      await verifyInvalidation(tx, saved.hash, saved.mask);
    }
    const remember = async (mask, hash) => {
      if (await verifyInvalidation(tx, hash, mask)) {
        try { storage.setItem(savedKey, JSON.stringify({mask, hash})); } catch {}
      }
    };
    const bits = await readBits();
    if (prior) {
      if (!/^\d{1,78}$/.test(String(prior.mask)) || BigInt(prior.mask) >= 1n << 256n || BigInt(prior.mask) === 0n) {
        throw Error(recoveryError);
      }
      const mask = BigInt(prior.mask);
      const done = (bits & mask) === mask, waiting = Date.now() - (Number(prior.at) || 0) < REQUEST_WAIT;
      if (!done && !validHash(prior.hash)) {
        if (waiting) throw uncertain('The previous wallet request is unresolved. Check wallet activity before retrying.');
      } else if (!done) {
        const rc = await retryOrderRead(() => receipt(prior.hash));
        await assert();
        if (rc?.status === '0x0') {
          storage.removeItem(key);
          throw Error('The network did not cancel the permission. Review it again before trying to cancel.');
        }
        if (rc || waiting) throw uncertain(unresolved);
      }
      if (done && prior.hash) {
        await remember(prior.mask, prior.hash);
        hashes.push(prior.hash);
      }
      storage.removeItem(key);
    }
    const mask = BigInt(tx.mask);
    if ((bits & mask) === mask) return;
    const intent = { mask: tx.mask, hash: null, at: Date.now() };
    function save() {
      const text = JSON.stringify(intent);
      storage.setItem(key, text);
      if (storage.getItem(key) !== text) throw Error(storageError);
    }
    save();
    try {
      await send(tx, hash => {
        if (!validHash(hash)) throw uncertain('The wallet response is unresolved.');
        intent.hash = hash;
        save();
      });
    } catch (error) {
      // Both senders mark every failure after the wallet was asked, a refusal excepted. Without that mark nothing left this page.
      if (!intent.hash && (error?.mayHaveSubmitted !== true || error?.code === 4001)) {
        storage.removeItem(key);
      }
      throw error;
    }
    await assert();
    if (((await readBits()) & mask) !== mask) throw uncertain(unresolved);
    storage.removeItem(key);
    if (intent.hash) {
      await remember(intent.mask, intent.hash);
      hashes.push(intent.hash);
    }
  }

  const confirmed = new Set();
  try {
    for (const tx of transactions) {
      await invalidate(tx);
      confirmed.add(tx.word);
    }
  } finally {
    // Release the ticket once the bitmap is final. Reconcile completed words
    // even when a later wallet request was declined.
    if (trackCancellation && confirmed.size) {
      const done = rows.filter(row => confirmed.has(String(BigInt(row.order.nonce) >> 8n)));
      trackCancellation(cancellationResults(done, { ...options, assert, invalidations }), done);
    }
  }
  if (trackCancellation) return hashes;
  // Callers without a background observer still need a definite answer.
  const results = await cancellationResults(rows, { ...options, assert, invalidations });
  if (results.some(r => r.status === 'filled' || r.status === 'paired')) {
    throw Object.assign(Error('An order filled. Check Orders for each result.'), { results });
  }
  if (results.some(r => r.status === 'unknown')) {
    throw Object.assign(uncertain('Could not confirm cancellation. Refresh Orders to check for a fill.'), { results });
  }
  return hashes;
}

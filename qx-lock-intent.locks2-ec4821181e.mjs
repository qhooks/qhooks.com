// Public transaction hashes only. A submitted step is always reconciled before another wallet prompt.
const key = (chain, owner) => 'qhooks:timed-intent:' + chain + ':' + owner.toLowerCase();
const memory = new Map();
export function readLockIntent(chain, owner) {
  const k = key(chain, owner);
  try {
    const saved = localStorage.getItem(k);
    if (!saved) {
      memory.delete(k);
      return null;
    }
    const intent = JSON.parse(saved);
    memory.set(k, intent);
    return intent;
  } catch {
    return memory.get(k) || null;
  }
}
export function saveLockIntent(chain, owner, intent) {
  const k = key(chain, owner),
    text = JSON.stringify(intent);
  // Refuse the prompt when a reload would lose which step may already have been sent.
  localStorage.setItem(k, text);
  if (localStorage.getItem(k) !== text) throw Error('Enable browser storage before making a timed lock.');
  memory.set(k, intent);
}
function withIntentLock(chain, owner, task) {
  const locks = globalThis.navigator?.locks;
  if (!locks?.request) throw Error('Use a browser that can coordinate this lock across tabs.');
  return locks.request(key(chain, owner), { mode: 'exclusive' }, task);
}
export async function reconcileLockIntent(chain, owner, rpc, readBatch) {
  return withIntentLock(chain, owner, () => reconcileIntent(chain, owner, rpc, readBatch));
}
async function reconcileIntent(chain, owner, rpc, readBatch) {
  const intent = readLockIntent(chain, owner);
  if (!intent?.pending) return intent;
  if (intent.pending.batchId) {
    const result = await readBatch?.(chain, owner, intent.pending.batchId);
    const code = typeof result?.status === 'number' ? result.status : { CONFIRMED: 200, PENDING: 100 }[result?.status];
    if (code >= 200 && code < 300) {
      if (!result.receipts?.length || result.receipts.some((r) => r.status !== '0x1')) throw Error('Check the batch in your wallet.');
      intent.next = intent.calls.length;
      intent.receiptBlock = result.receipts.at(-1).blockNumber || intent.receiptBlock;
    } else if (!(code >= 400)) throw Error('Your lock batch is still confirming. Check again.');
    intent.pending = null;
    saveLockIntent(chain, owner, intent);
    return intent;
  }
  if (!intent.pending.hash) throw Error('Check the waiting transaction in your wallet before continuing this lock.');
  const receipt = await rpc(chain, 'eth_getTransactionReceipt', [intent.pending.hash], { purpose: 'transaction' });
  if (!receipt || receipt.transactionHash?.toLowerCase() !== intent.pending.hash.toLowerCase() || !['0x0', '0x1'].includes(receipt.status))
    throw Error('Your lock transaction is still confirming. Check again.');
  if (receipt.status === '0x1') {
    intent.next = intent.pending.step + 1;
    intent.receiptBlock = receipt.blockNumber || intent.receiptBlock;
  }
  intent.pending = null;
  saveLockIntent(chain, owner, intent);
  return intent;
}
export async function runLockIntent(options) {
  return withIntentLock(options.chain, options.owner, () => runIntent(options));
}
async function runIntent({ chain, owner, calls, amount, term, send, rpc, batch, readBatch, assert = () => {}, status = () => {} }) {
  let intent = await reconcileIntent(chain, owner, rpc, readBatch);
  // With no completed step or unresolved submission, the next review replaces the unsent plan.
  if (intent?.next === 0 && !intent.pending) intent = null;
  if (intent) {
    if (intent.next >= intent.calls.length) throw Error('This lock already confirmed. Refresh its positions before starting another.');
    if (intent.amount !== String(amount) || intent.term !== String(term)) {
      throw Error('Finish the previous timed lock before reviewing another amount or term.');
    }
  } else {
    intent = { id: crypto.randomUUID(), calls, amount: String(amount), term: String(term), next: 0, pending: null };
    saveLockIntent(chain, owner, intent);
  }
  if (batch && intent.next === 0) {
    intent.pending = { step: 0, hash: null };
    saveLockIntent(chain, owner, intent);
    try {
      const receipts = await batch(chain, intent.calls, status, assert, {
        onBatchSubmitted(id) {
          intent.pending.batchId = id;
          saveLockIntent(chain, owner, intent);
        },
      });
      intent.pending = null;
      if (receipts) {
        intent.next = intent.calls.length;
        intent.receiptBlock = receipts.at(-1)?.blockNumber || intent.receiptBlock;
      }
      saveLockIntent(chain, owner, intent);
    } catch (error) {
      if (!error.mayHaveSubmitted && !intent.pending?.batchId) {
        intent.pending = null;
        saveLockIntent(chain, owner, intent);
      }
      throw error;
    }
  }
  for (let i = intent.next; i < intent.calls.length; i++) {
    assert();
    intent.pending = { step: i, hash: null };
    saveLockIntent(chain, owner, intent);
    try {
      const receipt = await send(chain, intent.calls[i], status, assert, {
        onSubmitted(hash) {
          intent.pending.hash = hash;
          saveLockIntent(chain, owner, intent);
        },
      });
      intent.next = i + 1;
      intent.receiptBlock = receipt.blockNumber || intent.receiptBlock;
      intent.pending = null;
      saveLockIntent(chain, owner, intent);
    } catch (error) {
      if (!error.mayHaveSubmitted && !intent.pending?.hash) {
        intent.pending = null;
        saveLockIntent(chain, owner, intent);
      }
      throw error;
    }
  }
  return intent;
}
export async function clearLockIntent(chain, owner, expectedId) {
  return withIntentLock(chain, owner, () => {
    const current = readLockIntent(chain, owner);
    if (!current || current.id !== expectedId || current.pending || current.next < current.calls.length) return;
    localStorage.removeItem(key(chain, owner));
    memory.delete(key(chain, owner));
  });
}

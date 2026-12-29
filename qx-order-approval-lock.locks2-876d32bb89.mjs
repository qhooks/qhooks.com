const queues = new Map();
const LOCK_WAIT_MS = 20000;
const SIGNATURE_WAIT_MS = 300000; // Same limit as other wallet prompts (PROMPT_WAIT_MS).
const lockMessage = 'Another tab is waiting for your wallet. Finish or close it there, then try again.';

// Hold the wallet/chain/input-coin lock through admission, so a later bounded approval sees the earlier promise.
export async function withOrderApprovalLock(owner, chain, token, task, locks = globalThis.navigator?.locks) {
  const key = ['qhooks-order-approval', owner.toLowerCase(), String(chain), token.toLowerCase()].join(':');
  let timer;
  if (locks?.request) {
    const controller = new AbortController();
    timer = setTimeout(() => controller.abort(Error(lockMessage)), LOCK_WAIT_MS);
    try {
      return await locks.request(key, {mode: 'exclusive', signal: controller.signal}, () => {
        clearTimeout(timer);
        return task();
      });
    } catch (error) {
      throw controller.signal.aborted ? controller.signal.reason : error;
    } finally {
      clearTimeout(timer);
    }
  }
  const previous = queues.get(key) || Promise.resolve();
  let release;
  const current = new Promise(resolve => { release = resolve; });
  queues.set(key, current);
  try {
    await Promise.race([previous, new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error(lockMessage)), LOCK_WAIT_MS);
    })]);
    clearTimeout(timer);
    return await task();
  } finally {
    clearTimeout(timer);
    // A timed-out waiter must not let its successor overtake the active owner.
    void previous.then(() => {
      release();
      if (queues.get(key) === current) queues.delete(key);
    });
  }
}

export async function withOrderSignature(request, assert = () => {}) {
  let active = true, timer;
  const check = async () => {
    if (!active) throw Error('Stopped waiting for your wallet. Try this order again.');
    await assert();
    if (!active) throw Error('Stopped waiting for your wallet. Try this order again.');
  };
  try {
    return await Promise.race([
      Promise.resolve().then(() => request(check)).then(async signature => {
        await check();
        return signature;
      }),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          active = false;
          reject(Error('Stopped waiting for your wallet. Try this order again.'));
        }, SIGNATURE_WAIT_MS);
      })
    ]);
  } finally {
    active = false;
    clearTimeout(timer);
  }
}

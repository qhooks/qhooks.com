// Team shares on EVM chains: one transfer per wallet, each approved by the creator. Every transfer is written down before the
// wallet opens and looked up on chain before it is ever repeated, so a lost answer cannot pay a team member twice.
import {teamSplit} from './qx-team-buy-core.locks2-28e517c02f.mjs';
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const UNSEEN_MS = 120000, LOOK_MS = 10000, SCAN = 5000n, WINDOWS = 40, REREAD = 256n;
const word = value => value.replace(/^0x/, '').toLowerCase().padStart(64, '0');
const same = (a, b) => typeof a === 'string' && a.toLowerCase() === String(b).toLowerCase();
const hex = value => '0x' + value.toString(16);
const CHECKING = 'We are checking your last team transfer. Nothing more was sent. Try again in a minute.';
const LOOK = 'We found no sign of your last team transfer. Look at the activity in your wallet: if it is waiting there, let it finish. '
  + 'If it is not there, press the button again to send it.';
const checking = cause => Object.assign(Error(CHECKING), {cause});
const number = value => {
  if (typeof value !== 'string' || !/^0x[0-9a-f]+$/i.test(value)) throw checking();
  return BigInt(value);
};
const topicOwner = topic => '0x' + String(topic).slice(-40);

// What the first buy really delivered, read from the launch itself. Coins the creator buys later are not shared.
async function openingBuy(plan, read) {
  const receipt = await read('eth_getTransactionReceipt', [plan.launch]);
  if (receipt?.status !== '0x1' || !same(receipt.transactionHash, plan.launch))
    throw Error('Your launch could not be read yet. Nothing was sent. Try again in a minute.');
  let total = 0n;
  for (const log of receipt.logs || []) {
    if (!same(log.address, plan.token) || log.topics?.[0] !== TRANSFER || log.topics.length !== 3) continue;
    if (same(topicOwner(log.topics[2]), plan.owner)) total += BigInt(log.data);
    if (same(topicOwner(log.topics[1]), plan.owner)) total -= BigInt(log.data);
  }
  return {total, block: receipt.blockNumber};
}

// The hash of the transfer that arrived, or null once it may be sent again. Every block since it was asked for is read first, a
// part at a time when there are many. When none of them has it, only the person can say that it is not waiting in the wallet.
async function arrived(plan, share, {read, now, save}) {
  const last = plan.attempt;
  if (last.hash) {
    const receipt = await read('eth_getTransactionReceipt', [last.hash]);
    if (same(receipt?.transactionHash, last.hash) && receipt.status === '0x1') return {hash: last.hash};
    if (same(receipt?.transactionHash, last.hash) && receipt.status === '0x0') return {};
    if (await read('eth_getTransactionByHash', [last.hash]) !== null) throw checking();
  }
  // No answer from the wallet, or the transfer was sped up there under another hash.
  if (now - last.at < UNSEEN_MS) throw checking();
  const [mined, waiting, head] = await Promise.all([
    read('eth_getTransactionCount', [plan.owner, 'latest']),
    read('eth_getTransactionCount', [plan.owner, 'pending']),
    read('eth_blockNumber', [])
  ]);
  if (number(mined) !== number(waiting)) throw checking();
  if (!last.block) last.block = (await openingBuy(plan, read)).block;
  const newest = number(head);
  let from = number(last.read || last.block);
  for (let i = 0; from <= newest; i++) {
    if (i === WINDOWS) throw checking();
    const to = from + SCAN - 1n < newest ? from + SCAN - 1n : newest;
    const logs = await read('eth_getLogs', [{address: plan.token, fromBlock: hex(from), toBlock: hex(to),
      topics: [TRANSFER, '0x' + word(plan.owner), '0x' + word(share.address)]}]);
    if (!Array.isArray(logs)) throw checking();
    const found = logs.find(log => !log.removed && BigInt(log.data) === BigInt(share.amount)
      && !plan.sent.some(hash => same(hash, log.transactionHash)));
    if (found) return {hash: found.transactionHash};
    from = to + 1n;
    // The newest blocks are read again next time: a node can answer before it has them in full.
    if (from + REREAD < newest) { last.read = hex(from); save(plan); }
  }
  if (!last.looked || now - last.looked < LOOK_MS) {
    last.looked ||= now;
    save(plan);
    throw Error(LOOK);
  }
  // The same place in the wallet's own order: if the first one does turn up after all, only one of the two can go through.
  return {nonce: hex(number(mined))};
}

/// Sends what is still open and returns the hash of every transfer. `save` keeps the plan and throws when it cannot;
/// `transfer(call, {onAsk, onHash})` runs onAsk right before the wallet opens and onHash as soon as the hash is known;
/// `launchOf(plan)` finds the launch of a plan that was saved without it.
export async function sendEvmTeamShares(plan, {save, read, transfer, launchOf, onStatus = () => {}, now = Date.now}) {
  const complete = plan.split && plan.sent.length >= plan.split.length;
  if (!plan.launch && !complete) plan.launch = await launchOf(plan);
  if (!plan.split) {
    const {total} = await openingBuy(plan, read);
    plan.split = teamSplit(total, plan.team.wallets).map(w => ({address: w.address, amount: w.amount.toString()}));
    plan.sent = [];
    plan.watched = true;
    save(plan);
  } else if (!plan.watched) {
    // Saved before transfers were written down first: the next one may already have gone out.
    plan.watched = true;
    if (plan.sent.length < plan.split.length) plan.attempt ||= {at: 0};
    save(plan);
  }
  while (plan.sent.length < plan.split.length) {
    const share = plan.split[plan.sent.length], before = plan.attempt;
    let nonce;
    if (plan.attempt) {
      onStatus('Checking your last team transfer.');
      const outcome = await arrived(plan, share, {read, now: now(), save}).catch(error => {
        throw error.message === CHECKING || error.message === LOOK ? error : checking(error);
      });
      if (outcome.hash) {
        // One found without a note of it was sent elsewhere, so the next one may have gone out there too.
        const elsewhere = !plan.attempt.at;
        plan.sent.push(outcome.hash);
        delete plan.attempt;
        if (elsewhere && plan.sent.length < plan.split.length) plan.attempt = {at: 0};
        save(plan);
        continue;
      }
      nonce = outcome.nonce;
    }
    onStatus('Approve team transfer ' + (plan.sent.length + 1) + ' of ' + plan.split.length + ' in your wallet.');
    // A transfer sent again is still looked for from where the first one could have landed.
    const block = nonce ? plan.attempt.block : hex(number(await read('eth_blockNumber', [])));
    const call = {to: plan.token, data: '0xa9059cbb' + word(share.address) + word(BigInt(share.amount).toString(16)), ...(nonce ? {nonce} : {})};
    let hash;
    try {
      const receipt = await transfer(call, {
        onAsk() { plan.attempt = {at: now(), block}; save(plan); },
        onHash(value) { hash = value; plan.attempt = {...plan.attempt, hash}; save(plan); }
      });
      hash = receipt.transactionHash || hash;
    } catch (error) {
      // Only a refusal in the wallet proves that nothing was sent. What was known about an earlier try stays.
      if (Number(error?.code) === 4001 && !hash) {
        if (before) plan.attempt = before; else delete plan.attempt;
        save(plan);
      }
      throw error;
    }
    plan.sent.push(hash);
    delete plan.attempt;
    save(plan);
  }
  return plan.sent;
}

/// The plans of this browser. Each coin keeps its own, and a finished one leaves a mark, so a tab that was open all along can
/// see that another tab already sent it.
/// The version before keeps one plan in one place and sends from it without looking. It never gets a plan of this version, and
/// one that it started is taken out of its reach once it is continued here, so no share can be sent by both.
const OPEN = 'qhooks:team-buy:pending:evm';
const PLAN = 'qhooks:team-buy:plan:evm:';
const nameOf = plan => PLAN + [plan.chainId, plan.token, plan.owner].join(':').toLowerCase();
const sameCoin = (a, b) => !!a && !!b && nameOf(a) === nameOf(b);
export function teamPlans(storage = () => localStorage) {
  const get = key => JSON.parse(storage().getItem(key) || 'null');
  const put = (key, value) => { const text = JSON.stringify(value); storage().setItem(key, text); return storage().getItem(key) === text; };
  const release = plan => { if (sameCoin(get(OPEN), plan)) storage().removeItem(OPEN); return !sameCoin(get(OPEN), plan); };
  return {
    /// Every coin of this browser with shares still to send.
    list() {
      try {
        const store = storage(), open = get(OPEN), plans = [];
        for (let i = 0; i < store.length; i++) if (store.key(i)?.startsWith(PLAN)) plans.push(get(store.key(i)));
        if (open && !get(nameOf(open))) plans.push(open);
        return plans.filter(plan => plan && !plan.done);
      } catch { return []; }
    },
    open() { return this.list()[0] || null; },
    keep(plan) {
      let kept;
      try { kept = put(nameOf(plan), {...plan, unsaved: undefined}) && release(plan); } catch { kept = false; }
      if (kept) delete plan.unsaved; else plan.unsaved ??= true;
      return kept;
    },
    /// What is left of this plan now, or null when another tab finished it.
    latest(plan) {
      let own, open;
      // When nothing can be read, nothing can be saved either, and the send stops before the wallet opens.
      try { own = get(nameOf(plan)); open = get(OPEN); } catch { return plan; }
      if (own?.done) return null;
      // The version before writes a transfer down only after it arrived, so the next one is looked for on the network first.
      if (sameCoin(open, plan)) return own ? {...own, attempt: own.attempt ?? {at: 0}} : {...open, watched: false};
      if (own || plan.unsaved) return own || plan;
      // Its page has cleared or replaced this plan since it was read here. Without fixed shares there is nothing to look for.
      return plan.split ? {...plan, watched: false} : null;
    },
    finish(plan) {
      try {
        put(nameOf(plan), {done: true, sent: plan.sent});
        release(plan);
      } catch { /* every transfer in the saved plan is marked as sent, so nothing repeats */ }
    }
  };
}

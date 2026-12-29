// Sending a Solana lock. One review, one signature, and never two locks from one intention: the lock's address comes from a number that
// is saved before the wallet is asked and used again until the network shows the lock, so a repeated try meets the same address and is refused.
import * as S from './qx-sol-locks-core.locks2-c577666adf.mjs';
import {solFinalizedTip} from './qx-sol-launch-confirm.locks2-0ad3eb1e04.mjs';
const KEY = 'qhooks:sol-lock:v1:', LANDS = 180000, REVIEW = 600000;
const stop = (m, more) => Object.assign(Error(m), {plain: true}, more);
/// Something went wrong before the wallet was asked, so the page can say that nothing was sent.
const unsent = e => (e && typeof e === 'object' ? Object.assign(e, {unsent: true}) : e);
/// The network checks a signed transaction before it passes it on. These answers mean it never left.
const turnedDown = e => /simulation failed|custom program error|blockhash not found|signature verification/i.test(e?.message || '');
/// Stopped on this page or inside the wallet, before anything was passed on. "Did not return a signature" is not one of these: that wallet may have sent it.
const neverLeft = e => e?.plain || /^(The wallet changed|The wallet did not sign|Your QHooks login changed|This wallet cannot|Review this)/.test(e?.message || '');

export function createSolLockSender({program, runtime, prepare, sendPrepared, owner, store = globalThis.localStorage, now = Date.now,
  random = () => crypto.getRandomValues(new BigUint64Array(1))[0], pause = ms => new Promise(done => setTimeout(done, ms))}) {
  const saved = who => { try { return JSON.parse(store.getItem(KEY + who)) || null; } catch { return null; } };
  const completed = who => {
    try { return JSON.parse(store.getItem(KEY + who + ':completed')) || null; }
    catch { return null; }
  };
  const finish = (who, record) => store.setItem(KEY + who + ':completed', JSON.stringify({record}));
  const save = (who, v) => store.setItem(KEY + who, JSON.stringify(v));
  /// Forgets one lock only. Another tab may have saved a different one since.
  const drop = (who, record) => { if (saved(who)?.record === record) store.removeItem(KEY + who); };
  const derive = (r, seeds) => r.PublicKey.findProgramAddressSync(seeds, new r.PublicKey(program))[0].toBase58();
  const addresses = (r, creator, nonce) => { const record = derive(r, S.recordSeeds(creator, nonce)); return {record, vault: derive(r, S.vaultSeeds(record))}; };
  const step = (r, data, accounts) => ({programId: new r.PublicKey(program), data: r.Buffer ? r.Buffer.from(data) : data,
    keys: accounts.map(([a, isSigner, isWritable]) => ({pubkey: new r.PublicKey(a), isSigner, isWritable}))});
  const me = () => { const a = owner(); if (!a) throw stop('Connect a Solana wallet first.'); return a; };
  const account = (r, address) => r.connection.getAccountInfo(new r.PublicKey(address), 'confirmed');
  const recordAt = (address, a) => a ? S.readLockAccount(address, a.owner.toBase58(), a.data, program) : null;
  const there = async (r, address) => {
    const a = await account(r, address);
    try { return !!recordAt(address, a); } catch { return false; }
  };

  async function token(r, mint) {
    if (!S.addressBytes(mint)) throw stop('Enter the token’s Solana address.');
    const a = await account(r, mint), t = a ? S.readMint(a.owner.toBase58(), a.data) : {ok: false, reason: 'No token was found at that address.'};
    if (!t.ok) throw stop(t.reason);
    return t;
  }
  /// Whether an address can receive a lock: 'wallet', 'new' (never used) or 'shared' (it belongs to some program). The lock program
  /// refuses the rest too; saying it here comes before the wallet is asked, and says what is probably wrong.
  async function receiver(address) {
    const r = await runtime();
    if (!S.addressBytes(address)) throw stop('The receiving wallet is not a Solana address.');
    const key = new r.PublicKey(address), a = await account(r, address), person = r.PublicKey.isOnCurve(key.toBytes());
    if (!a && !person) throw stop('No wallet has that address yet. A shared wallet needs some SOL in it first.');
    if (!a) return 'new';
    const holder = a.owner.toBase58();
    if (a.executable || [S.TOKEN, S.TOKEN_2022, program].includes(holder)) {
      throw stop('That is a token account or a program, not a wallet. Enter the wallet’s own address.');
    }
    return person && holder === S.SYSTEM ? 'wallet' : 'shared';
  }
  /// Everything the person must see before signing. Nothing is sent.
  async function review({mint, amount, ...plan}) {
    const who = me(), r = await runtime(), t = await token(r, mint);
    const clock = await account(r, S.CLOCK), at = clock ? S.clockIn(clock.data) : 0;
    if (!(at > 1.6e9)) throw stop('The network’s time could not be read. Try again.');
    const raw = typeof amount === 'function' ? amount(t.decimals) : BigInt(amount), to = plan.beneficiary || who;
    const receives = to === who ? 'wallet' : await receiver(to);
    const print = JSON.stringify([mint, String(raw), to, plan.cliff || 0, plan.span || 0, plan.steps || 0, plan.notice || 0, plan.points || []]);
    let nonce = String(random());
    const old = saved(who);
    if (old) {
      if (await there(r, old.record)) {
        finish(who, old.record);
        drop(who, old.record);
        throw stop(old.print === print ? 'These tokens are already locked.' : 'Your last lock did go through. Look at Your locks before you make another.', {done: old.record});
      }
      if (old.print === print) nonce = old.nonce;
      else if (now() - old.at < LANDS) throw stop('Your last lock is still being confirmed. Try again in three minutes.');
    }
    const spots = addresses(r, who, nonce), data = S.lockData({...plan, beneficiary: to, amount: raw, nonce}, at);
    const source = r.getAssociatedTokenAddressSync(new r.PublicKey(mint), new r.PublicKey(who), false, new r.PublicKey(t.tokenProgram)).toBase58();
    const [purse, sol] = await Promise.all([account(r, source), r.connection.getBalance(new r.PublicKey(who), 'confirmed')])
      .catch(() => { throw stop('Your balance could not be read. Try again.'); });
    if (raw > (purse ? S.heldIn(purse.data) : 0n)) throw stop('You hold less than that amount.');
    if (purse.data[108] === 2) throw stop('Your balance of this token is frozen by its creator, so it cannot be locked.');
    const [record, vault] = await Promise.all([S.RECORD.header + (plan.points?.length || 0) * S.RECORD.point, 165]
      .map(n => r.connection.getMinimumBalanceForRentExemption(n)))
      .catch(() => { throw stop('The network deposit could not be read. Try again.'); });
    if (![record, vault].every(n => Number.isSafeInteger(n) && n > 0)) {
      throw stop('The network deposit could not be read. Try again.');
    }
    // A little over the two deposits, for the network's own fee.
    if (sol < record + vault + 10000) throw stop('You need about ' + ((record + vault) / 1e9).toFixed(4) + ' SOL in this wallet to make a lock.');
    const tx = new r.Transaction().add(step(r, data, S.lockAccounts({
      payer: who, creator: who, source, mint, ...spots, tokenProgram: t.tokenProgram, beneficiary: to})));
    return {kind: 'lock', who, print, nonce, record: spots.record, mint, token: t, amount: raw, beneficiary: to, receives, plan, at, seenAt: now(),
      completedRecord: completed(who)?.record ?? null, rent: {record, vault}, rentLamports: record + vault, tx};
  }
  /// Waits until the network has decided. A question that fails is asked again: only an answer ends this, never a lost connection.
  async function settle(sent, landed, reconcile) {
    for (let tries = 0; tries < 60;) {
      try { return await sent.confirm(); } catch (e) {
        if (e?.solFinalizedFailure) throw stop('The network refused this, so nothing changed.', {signature: sent.signature});
        if (e?.solExpired || /expired without/.test(e?.message || '')) {
          const result = await reconcile?.(sent).catch(() => null);
          if (result === true) return sent.signature;
          if (result === false) {
            throw stop('The finalized lock is unchanged. Review it and try again.', {signature: sent.signature, retry: true});
          }
          throw stop('Sent, but not confirmed yet. Do not send it again. Check the transaction first.', {signature: sent.signature, sent: true});
        }
        if (landed && await landed().catch(() => false)) return sent.signature;
        // One full wait counts for many quick failures, so both end after about three minutes.
        tries += /still|pending/i.test(e?.message || '') ? 30 : 1;
        await pause(3000);
      }
    }
    throw stop('Sent, but not confirmed yet. Do not send it again. Check the transaction first.', {signature: sent.signature, sent: true});
  }
  async function finalized(r, sent, address, compare) {
    if (!Number.isSafeInteger(sent.lastValidBlockHeight)) return null;
    const tip = await solFinalizedTip(r.connection);
    if (!(tip.height > sent.lastValidBlockHeight + 32)) return null;
    const got = await r.connection.getAccountInfoAndContext(new r.PublicKey(address), {commitment: 'finalized', minContextSlot: tip.slot});
    if (got.context.slot < tip.slot) return null;
    return compare(recordAt(address, got.value));
  }
  /// Asks the wallet and sends. When nobody can say whether it left, `landed` asks the network for a while.
  async function dispatch(r, ready, landed, unsure) {
    try { return await sendPrepared(r, ready); } catch (e) {
      if (e?.code === 4001) throw e;
      if (turnedDown(e)) throw unsent(/blockhash not found/i.test(e.message) ? stop('That took too long to approve, so nothing was sent. Try again.') : e);
      if (neverLeft(e)) throw unsent(e);
      for (let i = 0; landed && i < 20; i++) {
        if (await landed().catch(() => false)) return null;
        await pause(3000);
      }
      throw stop(unsure, {unsure: true});
    }
  }
  /// Sends what was reviewed. The saved number stays until the lock is seen on the network.
  async function lock(seen, say = () => {}) {
    if (me() !== seen.who) throw stop('Your wallet changed. Review the lock again.');
    if (now() - seen.seenAt > REVIEW) throw stop('This review has run out. Press Change and review the lock again.');
    const r = await runtime(), landed = () => there(r, seen.record);
    const checkCompleted = () => {
      const done = completed(seen.who);
      if (done && done.record !== seen.completedRecord) {
        throw stop('Another lock went through after this review. Review again before making another lock.', {done: done.record});
      }
    };
    checkCompleted();
    // The same person may have asked their wallet in another tab since this review. Only one of the two goes on.
    const rival = () => { const o = saved(seen.who); return o && o.record !== seen.record ? o : null; };
    const other = rival();
    if (other) {
      if (await there(r, other.record).catch(e => { throw unsent(e); })) {
        finish(seen.who, other.record);
        drop(seen.who, other.record);
        throw stop('Another lock of yours went through after this review. Look at Your locks before you make one more.', {done: other.record});
      }
      if (now() - other.at >= LANDS) drop(seen.who, other.record);
    }
    let ready;
    try { ready = await prepare(r, seen.tx, [], seen.who); } catch (e) { throw unsent(e); }
    checkCompleted();
    if (rival()) throw stop('Another lock of yours is still being confirmed. Try again in three minutes.');
    save(seen.who, {nonce: seen.nonce, record: seen.record, print: seen.print, at: now()});
    say('Confirm in your wallet.');
    let sent;
    try {
      sent = await dispatch(r, ready, landed,
        'It is not certain that this was sent. Wait three minutes, then press Lock tokens again. The same lock cannot be made twice.');
    } catch (e) { if (e?.code === 4001) drop(seen.who, seen.record); throw e; }
    if (sent) {
      say('Waiting for the network.');
      await settle(sent, landed, s => finalized(r, s, seen.record, row => !!row));
    }
    finish(seen.who, seen.record);
    drop(seen.who, seen.record);
    return {signature: sent?.signature ?? null, record: seen.record};
  }
  /// The four things the receiving wallet can do with one of its locks, and closing an empty one.
  async function act(row, what, value, say = () => {}) {
    const who = me();
    if (who !== row.beneficiary) throw stop('Connect the wallet that receives this lock.');
    const r = await runtime(), a = {person: who, record: row.id, mint: row.token, tokenProgram: row.tokenProgram, vault: derive(r, S.vaultSeeds(row.id))};
    const tx = new r.Transaction();
    if (what === 'withdraw' || what === 'close') {
      const mint = new r.PublicKey(row.token), own = new r.PublicKey(who), tp = new r.PublicKey(row.tokenProgram);
      a.to = r.getAssociatedTokenAddressSync(mint, own, false, tp).toBase58();
      tx.add(r.createAssociatedTokenAccountIdempotentInstruction(own, new r.PublicKey(a.to), own, mint, tp));
      tx.add(step(r, what === 'close' ? S.closeData() : S.withdrawData(), S.payAccounts(a)));
    } else {
      const data = {announce: S.announceData, extend: S.extendData, notice: S.noticeData, hand: S.handOverData}[what];
      if (!data) throw stop('Unknown action.');
      tx.add(step(r, data(value), what === 'hand' ? S.handAccounts({...a, next: value}) : S.ownAccounts(a)));
    }
    let ready;
    try { ready = await prepare(r, tx, [], who); } catch (e) { throw unsent(e); }
    say('Confirm in your wallet.');
    const sent = await dispatch(r, ready, null, 'It is not certain that this was sent. Look at this lock again before you repeat it.');
    say('Waiting for the network.');
    await settle(sent, null, s => finalized(r, s, row.id, next => {
      if (what === 'close' && !next) return true;
      if (!next) return null;
      const said = next.taking || {amount: next.announced, readyAt: next.readyAt};
      const before = row.taking || {amount: row.announced, readyAt: row.readyAt};
      const matched = {
        announce: said.amount === String(value) && said.readyAt > 0 && said.readyAt >= before.readyAt,
        withdraw: BigInt(next.claimed) > BigInt(row.claimed),
        extend: next.cliff >= Number(value),
        notice: next.notice >= Number(value),
        hand: next.beneficiary === value
      }[what];
      if (matched) return true;
      const keys = ['nonce', 'token', 'creator', 'beneficiary', 'total', 'claimed', 'announced', 'readyAt',
        'cliff', 'span', 'notice', 'start', 'steps', 'taking', 'points'];
      return keys.every(k => JSON.stringify(next[k]) === JSON.stringify(row[k])) ? false : null;
    }));
    return {signature: sent.signature};
  }
  const quiet = work => async (...a) => { try { return await work(...a); } catch (e) { throw unsent(e); } };
  return {review: quiet(review), lock, act, receiver: quiet(receiver), addresses, token};
}

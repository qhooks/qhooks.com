// Team buy, Solana (2026-11-21): one distribution transaction right after the launch. The creator signs it; each team
// wallet gets its share of the tokens the creator's first buy delivered, by plain SPL transfers (an idempotent token
// account create + transferChecked per wallet). Up to 8 wallets fit one transaction. No key on our side.
import {teamSplit} from './qx-team-buy-core.locks2-28e517c02f.mjs';
import {prepareSolTransaction, sendPreparedSol} from './qx-sol-launch-client.locks2-1f34320a01.mjs';
import {waitSolFinalized, solFinalizedTip} from './qx-sol-launch-confirm.locks2-0ad3eb1e04.mjs';
import {launchOfCoin} from './qx-team-launch.locks2-5b558ecdb3.mjs';
const DECIMALS = 6;
// What the first buy really delivered, read from the launch itself. Coins the creator buys later are not shared.
async function openingBuy(connection, {mint, owner, launch}) {
  const tx = await connection.getTransaction(launch, {commitment: 'finalized', maxSupportedTransactionVersion: 0});
  if (!tx?.meta || tx.meta.err) throw teamError('Your launch could not be read yet. Nothing was sent. Try again in a minute.');
  const held = rows => (rows || []).filter(row => row.mint === mint && row.owner === owner)
    .reduce((sum, row) => sum + BigInt(row.uiTokenAmount.amount), 0n);
  return held(tx.meta.postTokenBalances) - held(tx.meta.preTokenBalances);
}
export async function buildSolTeamDistribution(runtime, {mint, owner, wallets, fixedSplit, launch}) {
  const {PublicKey, Transaction, getAssociatedTokenAddressSync, createAssociatedTokenAccountIdempotentInstruction,
    createTransferCheckedInstruction, connection} = runtime;
  const m = new PublicKey(mint), o = new PublicKey(owner), source = getAssociatedTokenAddressSync(m, o);
  const total = fixedSplit ? null : await openingBuy(connection, {mint, owner, launch: launch || await launchOfCoin('solana', mint)});
  const split = fixedSplit ? fixedSplit.map(w => ({...w, amount: BigInt(w.amount)})) : teamSplit(total, wallets);
  const tx = new Transaction();
  for (const w of split) {
    const to = new PublicKey(w.address), dest = getAssociatedTokenAddressSync(m, to);
    tx.add(createAssociatedTokenAccountIdempotentInstruction(o, dest, to, m), createTransferCheckedInstruction(source, m, dest, o, w.amount, DECIMALS));
  }
  return {transaction: tx, split, total};
}
/// Build, simulate, ask the creator's wallet, wait for finality, then record a disclosed list. Returns {signature, split}.
const active = new Set();
const pendingMessage = 'Check team share confirmation before continuing. No second payment will be sent.';
const recordMessage = 'Team shares were sent. We are still saving the public record.';
const teamError = (message, cause) => Object.assign(Error(message, {cause}), {teamMessage: message});
async function sourceAmount({PublicKey, getAssociatedTokenAddressSync, connection}, mint, owner) {
  const account = getAssociatedTokenAddressSync(new PublicKey(mint), new PublicKey(owner));
  const answer = await connection.getTokenAccountBalance(account, 'finalized');
  return {amount: answer?.value?.amount ?? null, slot: answer?.context?.slot};
}
// The wallet never answered. Once the transaction's last block has passed and the coins are all still here, it can no longer happen.
async function neverSent(runtime, {mint, owner, state}) {
  try {
    if (!state.before) return false;
    const tip = await solFinalizedTip(runtime.connection);
    if (!(tip.height > state.lastValidBlockHeight)) return false;
    // Two nodes may answer; the balance has to be at least as recent as the block that ended the wait.
    const now = await sourceAmount(runtime, mint, owner);
    return now.slot >= tip.slot && now.amount === state.before;
  } catch { return false; }
}
export async function sendSolTeamShares(runtime, {mint, owner, team, launch, onStatus = () => {}}) {
  const key = 'qhooks:team-buy:sent:solana:' + owner + ':' + mint;
  if (active.has(key)) throw teamError(pendingMessage);
  active.add(key);
  let state;
  const save = () => {
    const value = JSON.stringify(state);
    try {
      localStorage.setItem(key, value);
      if (localStorage.getItem(key) !== value) throw Error('Storage unavailable');
    } catch (cause) {
      throw teamError('This browser cannot save team share progress. Check your wallet before continuing.', cause);
    }
  };
  try {
    try { state = JSON.parse(localStorage.getItem(key) || 'null'); }
    catch (cause) { throw teamError('This browser cannot read team share progress. Check your wallet before continuing.', cause); }
    if (!state) {
      const built = await buildSolTeamDistribution(runtime, {mint, owner, wallets: team.wallets, launch});
      state = {split: built.split.map(w => ({...w, amount: String(w.amount)})), disclosed: team.disclosed, phase: 'prepared'};
      save();
    }
    if (!state.signature) {
      if (state.phase !== 'prepared') {
        if (!await neverSent(runtime, {mint, owner, state})) throw teamError(pendingMessage);
        state.phase = 'prepared';
        save();
      }
      const {transaction} = await buildSolTeamDistribution(runtime, {mint, owner, fixedSplit: state.split});
      onStatus('Simulating the team transfer.');
      const prepared = await prepareSolTransaction(runtime, transaction, [], owner);
      state.phase = 'signing';
      state.lastValidBlockHeight = prepared.last.lastValidBlockHeight;
      state.before = await sourceAmount(runtime, mint, owner).then(now => now.amount, () => null);
      save();
      onStatus('Approve the team transfer in your wallet.');
      let sent;
      try { sent = await sendPreparedSol(runtime, prepared); }
      catch (cause) {
        if (Number(cause.code) === 4001) {
          state.phase = 'prepared';
          save();
          throw cause;
        }
        throw teamError(pendingMessage, cause);
      }
      state.signature = sent.signature;
      state.phase = 'sent';
      save();
    }
    if (state.phase !== 'finalized' && state.phase !== 'complete') {
      onStatus('Checking team share confirmation.');
      try { await waitSolFinalized(runtime.connection, state.signature, {lastValidBlockHeight: state.lastValidBlockHeight}); }
      catch (cause) {
        const failed = cause.solFinalizedFailure, gone = !failed && cause.solExpired && await neverSent(runtime, {mint, owner, state});
        if (!failed && !gone) throw teamError(pendingMessage, cause);
        delete state.signature;
        state.phase = 'prepared';
        save();
        throw teamError((failed ? 'The team transfer failed on the network.' : 'The team transfer never reached the network.')
          + ' Your team received nothing. Send it again when you are ready.', cause);
      }
      state.phase = 'finalized';
      save();
    }
    if (state.disclosed && state.phase !== 'complete') {
      onStatus(recordMessage);
      try {
        const r = await fetch('/api/team-buy/record', {method: 'POST', headers: {'content-type': 'application/json'},
          body: JSON.stringify({chain: 'solana', token: mint, txs: [state.signature]})});
        if (!r.ok) throw Error('Record unavailable');
      } catch (cause) { throw teamError(recordMessage, cause); }
    }
    state.phase = 'complete';
    save();
    return {signature: state.signature, split: state.split.map(w => ({...w, amount: BigInt(w.amount)}))};
  } finally { active.delete(key); }
}

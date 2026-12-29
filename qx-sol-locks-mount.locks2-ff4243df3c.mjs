// Connects the Solana lock page to this site: its wallet, its Solana connection, its styles. Loaded only when Solana is picked.
import {createSolLocksPage} from './qx-sol-locks-page.locks2-de635307f5.mjs';
import {createSolLockSender} from './qx-sol-locks-send.locks2-1a3173ccda.mjs';
import {solRuntime, prepareSolTransaction, sendPreparedSol} from './qx-sol-launch-client.locks2-1f34320a01.mjs';
import {solAddress, onSolChange, connectSol} from './qx-solana.locks2-9ed2d922b9.mjs';

/// The site's own check says only that a transaction would fail. The lock program says why, so its answer is asked for once.
export async function withReason(runtime, tx, work) {
  try { return await work(); } catch (error) {
    if (!/^Simulation failed/.test(error?.message || '')) throw error;
    const why = await runtime.connection.simulateTransaction(tx).then(r => r.value?.err, () => null), number = why?.InstructionError?.[1]?.Custom;
    if (Number.isInteger(number)) throw Error('custom program error: 0x' + number.toString(16));
    throw Error('This would not go through, so nothing was sent. Check your SOL balance and try again.');
  }
}
export function solLocksPage({h, refresh, program, document: doc = document}) {
  const href = new URL('./qx-sol-locks.css', import.meta.url).href;
  if (!doc.querySelector('link[data-sol-locks]')) doc.head.append(h('link', {rel: 'stylesheet', href, 'data-sol-locks': ''}));
  onSolChange(refresh);
  const sender = createSolLockSender({program, owner: solAddress, runtime: solRuntime, store: localStorage,
    prepare: (runtime, tx, signers, owner) => withReason(runtime, tx, () => prepareSolTransaction(runtime, tx, signers, owner)),
    sendPrepared: sendPreparedSol});
  const read = async path => {
    const r = await fetch(path, {cache: 'no-store', signal: AbortSignal.timeout(20000)});
    if (!r.ok) throw Error('Locks could not be read.');
    return r.json();
  };
  return createSolLocksPage({h, sender, read, owner: solAddress, connect: () => connectSol().then(refresh, refresh),
    justLocked: globalThis.location?.hash === '#locked'});
}

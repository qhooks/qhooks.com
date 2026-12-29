import { matchesReviewedTransaction } from './receipt-match.mjs';
const ensure = (ok, message) => {
  if (!ok) throw new TypeError(message);
};
const hash = (value) => typeof value === 'string' && /^0x[0-9a-f]{64}$/.test(value);
const quantity = (value) =>
  typeof value === 'string' && /^0x(?:0|[1-9a-f][0-9a-f]*)$/.test(value) && value.length <= 66;
// A mined wallet speed-up may change the gas budget; creation identity, input and value stay exact.
export function matchesDeploymentTransaction(expected, actual, txHash) {
  if (!actual || !['gas', 'maxFeePerGas', 'maxPriorityFeePerGas'].every((k) => quantity(actual[k]))) return false;
  if (
    BigInt(actual.gas) === 0n ||
    BigInt(actual.maxFeePerGas) === 0n ||
    BigInt(actual.maxPriorityFeePerGas) > BigInt(actual.maxFeePerGas)
  )
    return false;
  return matchesReviewedTransaction(
    {
      ...expected,
      gas: actual.gas,
      maxFeePerGas: actual.maxFeePerGas,
      maxPriorityFeePerGas: actual.maxPriorityFeePerGas,
    },
    actual,
    txHash,
  );
}
export async function findDeploymentTransaction(request, expected, suppliedHash, live) {
  if (suppliedHash !== undefined) {
    ensure(hash(suppliedHash), 'Enter a transaction hash or leave it blank to search recent blocks.');
    const tx = await request('eth_getTransactionByHash', [suppliedHash]);
    await live();
    ensure(
      matchesDeploymentTransaction(expected, tx, suppliedHash),
      'Recovery transaction differs from deployment creation.',
    );
    return suppliedHash;
  }
  // Existing wallet RPC only, at most 32 full-block reads. Older replacements can be supplied by hash.
  const latest = await request('eth_getBlockByNumber', ['latest', true]);
  await live();
  ensure(quantity(latest?.number), 'Recent wallet transactions are unavailable; enter the replacement hash.');
  const head = BigInt(latest.number);
  for (let offset = 0n; offset < 32n && offset <= head; offset++) {
    const block =
      offset === 0n ? latest : await request('eth_getBlockByNumber', ['0x' + (head - offset).toString(16), true]);
    await live();
    ensure(
      Array.isArray(block?.transactions),
      'Recent wallet transactions are unavailable; enter the replacement hash.',
    );
    const tx = block.transactions.find(
      (t) => t && typeof t === 'object' && t.from?.toLowerCase() === expected.from && t.nonce === expected.nonce,
    );
    if (!tx) continue;
    ensure(
      matchesDeploymentTransaction(expected, tx, tx.hash),
      'Wallet nonce was used for a different deployment transaction.',
    );
    return tx.hash;
  }
  throw new Error('No replacement in the last 32 blocks. Enter its transaction hash to check older progress.');
}

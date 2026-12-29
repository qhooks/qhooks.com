// Bounded reads through the connected wallet, never a new paid service or a send.
const quantity = value => typeof value === 'string' && /^0x(?:0|[1-9a-f][0-9a-f]*)$/.test(value);
const hash = value => typeof value === 'string' && /^0x[0-9a-f]{64}$/.test(value);
const ensure = (ok, message) => { if (!ok) throw new TypeError(message); };

export async function findWalletIntent({ request, transaction, check }) {
  const read = async (method, params) => {
    const result = await request(method, params);
    await check();
    return result;
  };
  const latest = await read('eth_getTransactionCount', [transaction.from, 'latest']);
  const pending = await read('eth_getTransactionCount', [transaction.from, 'pending']);
  ensure(quantity(latest) && quantity(pending) && BigInt(pending) >= BigInt(latest), 'Wallet activity is unknown. Retry the chain check.');
  const nonce = BigInt(transaction.nonce);
  if (BigInt(latest) <= nonce && BigInt(pending) <= nonce) {
    return { status: 'not-found-on-chain', canAbandon: BigInt(latest) === nonce, hash: null };
  }
  // If the nonce is pending, ask for full pending transactions. Some wallets do not expose this block.
  if (BigInt(latest) <= nonce) {
    let block;
    try { block = await read('eth_getBlockByNumber', ['pending', true]); } catch { await check(); }
    const tx = block?.transactions?.find(tx => tx && typeof tx === 'object'
      && tx.from?.toLowerCase() === transaction.from && tx.nonce === transaction.nonce && hash(tx.hash));
    return { status: 'pending-or-replaced', canAbandon: false, hash: tx?.hash || null };
  }
  const head = await read('eth_getBlockByNumber', ['latest', true]);
  ensure(quantity(head?.number) && hash(head.hash), 'Chain history is unknown. Retry or enter the transaction hash.');
  for (let offset = 0n; offset < 32n && offset <= BigInt(head.number); offset++) {
    const number = '0x' + (BigInt(head.number) - offset).toString(16);
    const block = offset === 0n ? head : await read('eth_getBlockByNumber', [number, true]);
    ensure(block?.number === number && hash(block.hash) && Array.isArray(block.transactions), 'Chain history is unknown. Retry.');
    const tx = block.transactions.find(tx => tx && typeof tx === 'object'
      && tx.from?.toLowerCase() === transaction.from && tx.nonce === transaction.nonce && hash(tx.hash));
    if (tx) return { status: 'found', canAbandon: false, hash: tx.hash };
  }
  return { status: 'nonce-used-find-hash', canAbandon: BigInt(latest) === BigInt(pending), hash: null };
}

export async function canonicalWalletReceipt({ request, tx, receipt, check }) {
  if (!tx || !receipt || tx.blockHash == null || tx.blockNumber == null) return false;
  const block = await request('eth_getBlockByNumber', [receipt.blockNumber, false]);
  await check();
  return !!block && block.hash === receipt.blockHash && block.number === receipt.blockNumber
    && Array.isArray(block.transactions) && block.transactions.includes(tx.hash);
}

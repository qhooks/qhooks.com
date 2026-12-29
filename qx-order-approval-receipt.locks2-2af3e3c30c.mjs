const APPROVAL = '0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925';
const same = (a, b) => typeof a === 'string' && a.toLowerCase() === b.toLowerCase();
const topic = address => '0x' + address.slice(2).toLowerCase().padStart(64, '0');

/** Whether this successful transaction is the wallet's approval. The amount is not compared: a wallet lets people lower it, some
    coins cap it, and an order can already have used part of it. Whoever asks reads the allowance afterwards. */
export function approvalReceiptMatches(receipt, { hash, owner, token, spender }) {
  if (receipt?.status !== '0x1' || !same(receipt.transactionHash, hash)) return false;
  if (same(receipt.from, owner) && same(receipt.to, token)) return true;
  // A smart wallet sends it through another address, but the coin still names the owner and the spender.
  return Array.isArray(receipt.logs) && receipt.logs.some(log => same(log?.address, token) && Array.isArray(log.topics)
    && log.topics.length === 3 && same(log.topics[0], APPROVAL) && same(log.topics[1], topic(owner))
    && same(log.topics[2], topic(spender)));
}

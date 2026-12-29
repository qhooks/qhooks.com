/** Event identity is transaction + observed event position. Unknown positions never become event zero. */
export function tradeIndex(row) {
  for (const value of [row?.logIndex, row?.index, row?.idx, row?.log_index]) {
    if (typeof value !== 'number' && (typeof value !== 'string' || !/^(?:0x[0-9a-f]+|\d+)$/i.test(value))) continue;
    const n = Number(value);
    if (Number.isSafeInteger(n) && n >= 0) return n;
  }
  return null;
}

export function tradeIdentity(row) {
  const tx = String(row.tx ?? row.sig ?? '');
  const transaction = tx.startsWith('0x') ? tx.toLowerCase() : tx;
  const index = tradeIndex(row);
  if (index !== null) return transaction + ':' + index;
  // Providers without event positions retain their observation identity; never impersonate indexed event zero.
  if (typeof row.id === 'string' && row.id.startsWith(transaction+':unknown:')) return row.id;
  const time = row.time ?? row.ts;
  const at = time < 1e12 ? time*1000 : time;
  const wallet = row.trader ?? row.wallet ?? '';
  const trader = wallet.startsWith('0x') ? wallet.toLowerCase() : wallet;
  return transaction + ':unknown:' + (row.eventId ?? row.id ?? row.provider_event_id ?? JSON.stringify([
    at, row.side ?? (row.buy ? 'buy' : 'sell'), row.amountToken ?? row.amount ?? row.token,
    row.valueUsd ?? row.usd ?? row.quote, trader,
  ]));
}

export const orderHoldsCoins = row => ['open', 'sent'].includes(row.status) || row.retryPending === true;

export function withdrawalStatus(row) {
  if (row.note === 'revision_checking') return 'Checking';
  if (row.retryPending === true && row.status !== 'filled' && !row.withdrawRequestedAt) {
    return 'Waiting for confirmation before retry. Tokens are still set aside.';
  }
  if (!row.withdrawRequestedAt) return null;
  if (row.status === 'filled') return 'Sold before it could be withdrawn';
  return orderHoldsCoins(row) ? 'Withdrawing' : 'Withdrawn';
}

export function legacyOrderNotice(row) {
  return orderHoldsCoins(row) && row.order && !Object.hasOwn(row.order, 'filler')
    ? 'This order was made with an earlier version and will not run. Cancel it and place it again.' : '';
}

// Stored statuses remain compatible; the person sees the receipt outcome.
export const orderSendingLabel = (status, order) => status === 'filled' && order
  && (Object.hasOwn(order, 'filler') ? !order.upToBalance : order.feeOnInput) ? 'Bought' : ({
  open: 'Waiting', sent: 'Sending', filled: 'Sold', cancelled: 'Canceled',
  closed: 'Closed', expired: 'Expired', failed: 'Failed'
})[status] || status;
export const orderReceiptMessage = note => note === 'block_replaced'
  ? 'The block containing this sale was replaced. Check the order’s current status before retrying.' : null;

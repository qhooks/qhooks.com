export const orderReservationKey = (leg, group) => (leg.kind === 'twap' ? String(leg.order.nonce) : group);

export function orderReservationAmount(legs, group) {
  const amounts = new Map();
  for (const leg of legs) {
    const key = orderReservationKey(leg, group),
      amount = BigInt(leg.order.amountIn);
    if (amount > (amounts.get(key) || 0n)) amounts.set(key, amount);
  }
  return [...amounts.values()].reduce((sum, amount) => sum + amount, 0n);
}

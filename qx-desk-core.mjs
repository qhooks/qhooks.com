export const selectors = {
  locks: '0xf4dadc61',
  listings: '0xde74e57b',
  CAP_END: '0xe7ed9479',
  CAP_USDG: '0xb4a58108',
  available: '0x132d6d6b',
  claim: '0x379607f5',
  claimTo: '0x30e1198b',
  claimable: '0xd1d58b25',
  close: '0x0aebeb4e',
  fill: '0x8cf7631b',
  getListing: '0x107a274a',
  getLock: '0xd68f4dd1',
  list: '0x5ac8b219',
  listingCount: '0xa9b07c26',
  lockCount: '0x9b10b6f5',
  quote: '0x315f1a41',
  rightOf: '0x4e365add',
  pending: '0x5eebea20',
  readyAt: '0x6ead2a52',
  requestUnstake: '0x23095721',
  stake: '0xa694fc3a',
  staked: '0x98807d84',
  totalStaked: '0x817b1cd2',
  withdraw: '0x3ccfd60b',
};
export const DAY = 86400;
export const SCALE = 10n ** 36n;
export const address = (s) => /^0x[0-9a-f]{40}$/i.test(s) && BigInt(s) !== 0n;
export function encode(name, ...args) {
  if (!Object.hasOwn(selectors, name)) throw Error('Unknown function');
  return (
    selectors[name] +
    args
      .map((x) => {
        const n = BigInt(x);
        if (n < 0n || n >= 2n ** 256n) throw Error('Value outside range');
        return n.toString(16).padStart(64, '0');
      })
      .join('')
  );
}
const addr = (n) => '0x' + n.toString(16).padStart(40, '0');
export function decode(name, id, w) {
  if (name === 'getListing' && w.length === 10) {
    const [seller, token, amount, filled, price, created, expiry, duration, closed, totalWeight] = w;
    return {
      id,
      seller: addr(seller),
      token: addr(token),
      amount,
      filled,
      price,
      created: Number(created),
      expiry: Number(expiry),
      duration: Number(duration),
      closed: !!closed,
      totalWeight,
    };
  }
  if (name === 'getLock' && w.length === 7) {
    const [owner, token, amount, claimed, start, duration, listingId] = w;
    return {
      id,
      owner: addr(owner),
      token: addr(token),
      amount,
      claimed,
      start: Number(start),
      duration: Number(duration),
      listingId,
    };
  }
  throw Error('Incomplete desk data');
}
export function units(text, d) {
  const s = String(text).trim();
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(s)) throw Error('Enter a decimal amount.');
  const [whole, f = ''] = s.split('.');
  if (f.length > d) throw Error('Too many decimals.');
  return BigInt(whole + f.padEnd(d, '0'));
}
export function decimal(n, d) {
  const s = n.toString().padStart(d + 1, '0');
  return d ? s.slice(0, -d) + ('.' + s.slice(-d)).replace(/\.?0+$/, '') : s;
}
export function formatTokenAmount(amount, decimals = 6) {
  const digits = amount.toString().length;
  // Leading fractional zeros do not count toward the four significant digits.
  const places = digits <= decimals ? decimals - digits + 4 : digits <= decimals + 4 ? 2 : 0;
  const drop = Math.max(0, decimals - places);
  const divisor = 10n ** BigInt(drop);
  const rounded = (amount + divisor / 2n) / divisor;
  return decimal(rounded, decimals - drop).replace(/^\d+/, (s) => BigInt(s).toLocaleString('en-US'));
}
export function priceOf(p, d) {
  const value = units(p, Math.max(0, 42 - d));
  const divisor = 10n ** BigInt(Math.max(0, d - 42));
  if (value % divisor) throw Error('Price cannot be represented.');
  return value / divisor;
}
export const humanPrice = (p, d) => decimal(p * 10n ** BigInt(d), 42);
const ceil = (a, b) => (a + b - 1n) / b;
export function preview(amount, price) {
  const cost = ceil(amount * price, SCALE);
  return { cost, fee: ceil(cost * 100n, 10000n) };
}
export function claimable({ amount, start, duration, claimed }, now) {
  const vested = (amount * BigInt(Math.max(0, Math.min(duration, now - start)))) / BigInt(duration);
  return vested > claimed ? vested - claimed : 0n;
}
export function discount(price, market) {
  if (!Number.isFinite(market) || market <= 0) return 'n/a';
  const delta = (1 - Number(price) / market) * 100;
  if (!Number.isFinite(delta)) return 'n/a';
  if (delta === 0) return 'At market';
  return (
    (Math.abs(delta) < 0.1 ? '<0.1' : Math.abs(delta).toFixed(1)) +
    '% ' +
    (delta > 0 ? 'below' : 'above') +
    ' market'
  );
}
export function schedule(duration) {
  const days = duration / DAY;
  return (
    'Release lock · unlocks evenly over ' +
    days +
    (days === 1 ? ' day' : ' days') +
    ', first tokens claimable right away.'
  );
}
export function validate({ days, expiry, amount, price }, now, cap = 0n, capEnd = 0) {
  if (!Number.isInteger(days) || days < 1 || days > 180) throw Error('Choose 1 to 180 days.');
  if (!Number.isInteger(expiry) || expiry <= now + 3600 || expiry > now + 30 * DAY)
    throw Error('End more than 60 minutes from now, within 30 days.');
  if (amount <= 0n || amount >= 2n ** 128n || price <= 0n || price >= 2n ** 256n)
    throw Error('Check amount and price.');
  if (cap > 0n && capEnd > now && preview(amount, price).cost > cap) throw Error('Above launch cap.');
}
export const openBlock = (b, t) => !b.closed && b.amount > b.filled && b.expiry > t;
export function demoAvailable(b, t) {
  const remaining = b.amount - b.filled;
  if (!openBlock(b, t)) return 0n;
  return t < b.created + 3600 && b.right < remaining ? b.right : remaining;
}

export function fillArgs(id, order, fresh) {
  if (fresh.cost !== order.spend) throw Error('Quote changed. Enter the amount again.');
  return [id, order.amount, fresh.cost];
}

// Venue rules shared by the market page, signing ticket, assistant and chat rendering.
export const MIN_NOTIONAL = 10;
function decimal(value) {
  const text = String(value).toLowerCase();
  if (!/^\d+(?:\.\d*)?(?:e[+-]?\d+)?$/.test(text)) throw Error('Enter a valid positive decimal.');
  const [mantissa, exponent = '0'] = text.split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  const shift = Number(exponent) - fraction.length;
  if (Math.abs(shift) > 100) throw Error('Decimal is out of range.');
  return { raw: BigInt(whole + fraction) * 10n ** BigInt(Math.max(0, shift)), places: Math.max(0, -shift) };
}
function textOf(raw, places) {
  const text = raw.toString().padStart(places + 1, '0');
  return places ? (text.slice(0, -places) + '.' + text.slice(-places)).replace(/0+$/, '').replace(/\.$/, '') : text;
}
function quantize(value, places, up) {
  const n = decimal(value);
  if (n.places <= places) return textOf(n.raw, n.places);
  const scale = 10n ** BigInt(n.places - places);
  return textOf(n.raw / scale + (up && n.raw % scale ? 1n : 0n), places);
}
export function sizeFor(value, szDecimals) {
  if (!Number.isInteger(szDecimals) || szDecimals < 0 || szDecimals > 6)
    throw Error('Market precision is unavailable.');
  return quantize(value, szDecimals, false);
}
export function priceFor(value, buy, szDecimals) {
  sizeFor(1, szDecimals);
  const n = Number(value);
  if (!(n > 0) || !Number.isFinite(n)) throw Error('Enter a valid price.');
  const places = Math.max(0, Math.min(6 - szDecimals, 4 - Math.floor(Math.log10(n))));
  // Buy bounds go down, sale bounds go up; integers are always valid venue prices.
  return quantize(value, places, !buy);
}
export function minimumMet(size, price) {
  const sz = decimal(size),
    px = decimal(price);
  return sz.raw * px.raw >= BigInt(MIN_NOTIONAL) * 10n ** BigInt(sz.places + px.places);
}
export function validateOrderNumbers(size, price, market, reduceOnly = false) {
  const sz = decimal(size),
    px = decimal(price);
  if (
    sizeFor(size, market.szDecimals) !== textOf(sz.raw, sz.places) ||
    priceFor(price, true, market.szDecimals) !== textOf(px.raw, px.places)
  ) {
    throw Error('Perps size or price exceeds market precision.');
  }
  if (!(Number(size) > 0)) throw Error('Enter a valid size.');
  if (!reduceOnly && !minimumMet(size, price)) throw Error('Minimum perps order is 10 USDC.');
}
export function maintenanceFor(meta, market) {
  return (
    meta.marginTables?.find(([id]) => id === market.marginTableId)?.[1]?.marginTiers ??
    (market.marginTableId > 50 ? [] : undefined)
  );
}
const priceFormats = new Map();
export function priceText(value, currency = false) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return '—';
  const n = Number(value),
    tiny = n !== 0 && Math.abs(n) < 0.01;
  const options = tiny
    ? { minimumSignificantDigits: 3, maximumSignificantDigits: 3 }
    : { minimumFractionDigits: currency ? 2 : 0, maximumFractionDigits: currency ? 2 : n >= 1000 ? 1 : 3 };
  const key = JSON.stringify(options);
  if (!priceFormats.has(key)) priceFormats.set(key, new Intl.NumberFormat('en-US', options));
  return (currency ? '$' : '') + priceFormats.get(key).format(n);
}
export function canonicalMarket(markets, name) {
  return markets.find((m) => (m.name || m.coin).toLowerCase() === String(name).toLowerCase()) || null;
}
export function validAccountState(state) {
  return (
    !!state?.marginSummary &&
    Array.isArray(state.assetPositions) &&
    state.assetPositions.every(
      (x) =>
        typeof x?.position?.coin === 'string' &&
        x.position.szi != null &&
        x.position.szi !== '' &&
        Number.isFinite(Number(x.position.szi)),
    )
  );
}
export function reviewFacts(positions, markets) {
  return JSON.stringify(
    positions.map((p) => ({
      coin: p.coin,
      size: p.szi,
      entry: p.entryPx,
      liquidation: p.liquidationPx,
      price: canonicalMarket(markets, p.coin)?.mid ?? null,
    })),
  );
}
export async function withDeadline(promise, ms = 12000) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error('Read unavailable. Check again.')), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
export function estimatedLiquidation({
  mid,
  buy,
  leverage,
  maxLeverage,
  size = 1,
  collateral,
  fees = 0,
  funding = 0,
  maintenanceTiers,
}) {
  const entry = Number(mid),
    quantity = Number(size),
    direction = buy ? 1 : -1;
  const margin = collateral === void 0 ? (entry * quantity) / Number(leverage) : Number(collateral);
  const available = margin - Number(fees) - Number(funding);
  const tiers = maintenanceTiers || [{ lowerBound: 0, maxLeverage }];
  if (!(entry > 0 && quantity > 0) || !Number.isFinite(available) || !tiers.length) return null;
  let deduction = 0,
    previousRate = 0;
  for (let i = 0; i < tiers.length; i++) {
    const lower = Number(tiers[i].lowerBound),
      rate = 1 / (2 * Number(tiers[i].maxLeverage));
    if (
      !Number.isFinite(lower + rate) ||
      rate <= 0 ||
      rate >= 1 ||
      rate < previousRate ||
      (i === 0 ? lower !== 0 : lower <= Number(tiers[i - 1].lowerBound))
    )
      return null;
    deduction += lower * (rate - previousRate);
    previousRate = rate;
    const price = Math.max(0, (entry - (direction * (available + deduction)) / quantity) / (1 - direction * rate));
    if (price * quantity >= lower && (i + 1 === tiers.length || price * quantity < Number(tiers[i + 1].lowerBound)))
      return price;
  }
  return null;
}

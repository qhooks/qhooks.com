import { priceFor, sizeFor, minimumMet, estimatedLiquidation, maintenanceFor } from './qx-perps-rules.locks2-e15df13a92.mjs';
export { canonicalMarket, validAccountState, reviewFacts, withDeadline } from './qx-perps-rules.locks2-e15df13a92.mjs';
const RISK = 'Perps are leveraged. Positions can be liquidated and you can lose your margin.';
const ADDRESS = /^0x[0-9a-f]{40}$/i;
const COUNTRIES = new Set(
  (
    'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW ' +
    'BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI ' +
    'FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN ' +
    'IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME ' +
    'MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF ' +
    'PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV ' +
    'SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM UY UZ VA VC VE VG VI VN VU WF WS YE YT ' +
    'ZA ZM ZW'
  ).split(' '),
);
function canTrade(country) {
  return COUNTRIES.has(country);
}
function normalizeConfig(raw) {
  if (!raw || (raw.builder !== null && (!ADDRESS.test(raw.builder) || /^0x0{40}$/i.test(raw.builder))))
    throw Error('Check the perps configuration.');
  if (Number(raw.builderFeeTenthsBp) !== 100) throw Error('Check the perps fee configuration.');
  return { builder: raw.builder?.toLowerCase() ?? null, builderFeeTenthsBp: 100 };
}
function withBuilder(action, config) {
  const c = normalizeConfig(config);
  const { builder: ignored, ...rest } = action;
  return { ...rest, ...(c.builder ? { builder: { b: c.builder, f: c.builderFeeTenthsBp } } : {}) };
}
function marketsFrom(payload) {
  if (!Array.isArray(payload) || !Array.isArray(payload[0]?.universe) || !Array.isArray(payload[1]))
    throw Error('Refreshing');
  return payload[0].universe
    .map((m, asset) => {
      const ctx = payload[1][asset] || {},
        mid = Number(ctx.midPx || ctx.markPx),
        prev = Number(ctx.prevDayPx);
      const tiers = maintenanceFor(payload[0], m);
      return {
        ...m,
        asset,
        mid,
        maintenanceTiers: tiers,
        mark: Number(ctx.markPx),
        change: prev > 0 ? (mid / prev - 1) * 100 : null,
        funding: Number(ctx.funding),
        openInterest: Number(ctx.openInterest),
      };
    })
    .filter((m) => !m.isDelisted);
}
function positive(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw Error('Enter a valid ' + label + '.');
  return n;
}
function marketPrice(mid, buy, slippage = 1, szDecimals = 5) {
  const slip = Number(slippage);
  if (!Number.isFinite(slip) || slip <= 0 || slip > 5) throw Error('Slippage must be above 0 and at most 5%.');
  return priceFor(positive(mid, 'price') * (1 + ((buy ? 1 : -1) * slip) / 100), buy, szDecimals);
}
function triggerOrders({ market, buy, size, tp, sl, reference }) {
  const out = [];
  for (const [tpsl, value] of [
    ['tp', tp],
    ['sl', sl],
  ]) {
    if (value === void 0 || value === null || value === '') continue;
    const px = priceFor(positive(value, tpsl === 'tp' ? 'take profit' : 'stop loss'), !buy, market.szDecimals),
      target = Number(px);
    if ((tpsl === 'tp') === (buy ? target <= reference : target >= reference))
      throw Error('Check the TP/SL side and price.');
    out.push({
      a: market.asset,
      b: !buy,
      p: marketPrice(target, !buy, 5, market.szDecimals),
      s: size,
      r: true,
      t: { trigger: { isMarket: true, triggerPx: px, tpsl } },
    });
  }
  return out;
}
function buildEntry(
  {
    market,
    buy = true,
    kind = 'market',
    amount,
    unit = 'USDC',
    limit,
    slippage = 1,
    tp,
    sl,
    reduceOnly = false,
    liquidation,
  },
  config,
) {
  if (!market || !Number.isInteger(market.asset)) throw Error('Choose a market.');
  if (!['market', 'limit'].includes(kind) || !['USDC', 'coin'].includes(unit))
    throw Error('Check the order type and size unit.');
  const reference =
    kind === 'limit'
      ? Number(priceFor(positive(limit, 'limit price'), buy, market.szDecimals))
      : positive(market.mid, 'price');
  const size = sizeFor(positive(amount, 'size') / (unit === 'USDC' ? reference : 1), market.szDecimals);
  if (!(Number(size) > 0)) throw Error('Size is below market precision.');
  if (!reduceOnly && !minimumMet(size, reference)) throw Error('Minimum order is 10 USDC.');
  const brackets = triggerOrders({ market, buy, size, tp, sl, reference });
  checkStop(brackets, buy, liquidation);
  if (reduceOnly && brackets.length) throw Error('Use Set TP/SL on a position.');
  return withBuilder(
    {
      orders: [
        {
          a: market.asset,
          b: buy,
          p: kind === 'market' ? marketPrice(reference, buy, slippage, market.szDecimals) : String(reference),
          s: size,
          r: !!reduceOnly,
          t: { limit: { tif: kind === 'market' ? 'Ioc' : 'Gtc' } },
        },
        ...brackets,
      ],
      grouping: brackets.length ? 'normalTpsl' : 'na',
    },
    config,
  );
}
function positionsFrom(state) {
  return (state?.assetPositions || [])
    .map((x) => x.position)
    .filter((p) => p && Number.isFinite(Number(p.szi)) && Number(p.szi) !== 0);
}
function buildCloseAll(positions, markets, config, slippage = 1) {
  const orders = positions
    .filter((p) => Number(p.szi) !== 0)
    .map((p) => {
      const market = markets.find((m) => m.name === p.coin);
      if (!market) throw Error('Refresh markets before closing ' + p.coin + '.');
      return buildEntry(
        { market, buy: Number(p.szi) < 0, amount: Math.abs(Number(p.szi)), unit: 'coin', slippage, reduceOnly: true },
        config,
      ).orders[0];
    });
  if (!orders.length) throw Error('No open positions.');
  return withBuilder({ orders, grouping: 'na' }, config);
}
function buildPositionTpsl(position, market, { tp, sl }, config) {
  const orders = triggerOrders({
    market,
    buy: Number(position.szi) > 0,
    size: sizeFor(Math.abs(Number(position.szi)), market.szDecimals),
    tp,
    sl,
    reference: positive(market.mid, 'price'),
  });
  if (!orders.length) throw Error('Enter a TP or SL price.');
  checkStop(orders, Number(position.szi) > 0, position.liquidationPx);
  return withBuilder({ orders, grouping: 'positionTpsl' }, config);
}
function checkStop(orders, buy, liquidation) {
  const stop = orders.find((o) => o.t.trigger?.tpsl === 'sl');
  // An unknown liquidation price (cross margin, for instance) never takes a stop away from somebody.
  if (!stop || liquidation == null || !Number.isFinite(Number(liquidation))) return;
  const px = Number(stop.t.trigger.triggerPx),
    liq = Number(liquidation);
  if (buy ? px <= liq : px >= liq)
    throw Error('Your stop is beyond the liquidation price. Move it closer to the entry price.');
}
function roundedLiquidation(price, buy) {
  if (price === null || !Number.isFinite(price)) return null;
  const scale = price > 0 && price < 0.01 ? 10 ** (2 - Math.floor(Math.log10(price))) : price < 1 ? 1e6 : 100;
  return (buy ? Math.ceil(price * scale) : Math.floor(price * scale)) / scale;
}
function candleBar(c) {
  const bar = {
    time: Math.floor(Number(c.t) / 1e3),
    open: Number(c.o),
    high: Number(c.h),
    low: Number(c.l),
    close: Number(c.c),
  };
  return Object.values(bar).every(Number.isFinite) &&
    bar.low > 0 &&
    bar.high >= Math.max(bar.open, bar.close) &&
    bar.low <= Math.min(bar.open, bar.close)
    ? bar
    : null;
}
function orderFillSummary(result, action) {
  const statuses = result?.response?.data?.statuses;
  if (!Array.isArray(statuses)) return 'Order submitted. Fill amounts are not known yet.';
  return statuses
    .map((status, index) => {
      const requested = Number(action.orders[index]?.s),
        executed = Number(status?.filled?.totalSz);
      if (status?.filled && Number.isFinite(executed) && executed >= 0 && executed <= requested) {
        const remaining = Number((requested - executed).toPrecision(12));
        return 'Filled ' + executed + '; unfilled ' + remaining + '.';
      }
      if (status?.resting) return 'Filled amount not known yet; resting order ' + status.resting.oid + '.';
      return 'Fill amounts are not known yet. Check positions and orders.';
    })
    .join(' ');
}
function orderResult(result) {
  if (result?.status !== 'ok') throw Error('The request was not accepted. Refresh your account.');
  const statuses = result.response?.data?.statuses;
  if (statuses) {
    const errors = statuses.map((s, i) => (s?.error ? 'Order ' + (i + 1) + ': ' + s.error : null)).filter(Boolean);
    if (errors.length) {
      const filled = statuses
        .filter((s) => s?.filled)
        .map((s) => 'Filled ' + s.filled.totalSz + '.')
        .join(' ');
      throw Error(filled + ' ' + errors.join(' ') + ' Refresh positions and orders before retrying.');
    }
  }
  return result;
}
export {
  ADDRESS,
  RISK,
  buildCloseAll,
  buildEntry,
  buildPositionTpsl,
  canTrade,
  candleBar,
  estimatedLiquidation,
  roundedLiquidation,
  marketPrice,
  marketsFrom,
  normalizeConfig,
  orderResult,
  orderFillSummary,
  positionsFrom,
  positive,
  withBuilder,
};

// CHARTLIVE (2026-11-30, lead; tester on WATT/RH: header $80.7K while the chart's last candle sat at $66.1K, "last candle
// 5m ago", and the corner still said "Live · 2m ago"). Pure helpers, no reads:
//  - patchSummary: the header takes the newest live pool tick (GET /api/terminal/live-tick, read every 5 s while the chart
//    is on screen) when it is newer than the index's price;
//  - foldLiveTick: the chart's forming candle takes that same header price: close/high/low move, and a new candle opens at
//    the interval boundary. The index backfills history behind it on its next read (bars are rebuilt from the index each
//    paint, so a tick never overwrites indexed history);
//  - createLiveStatus: no freshness label while live; "Refreshing" only after live reads fail for 15 s.
export const LIVE_TICK_MS = 5000, LIVE_FAIL_MS = 15000, LIVE_FOLD_MS = 300000, MAX_MOVE = 5;
const pos = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
const stamp = (v, now) => Number.isSafeInteger(v) && v > 0 && v <= now + 5000 ? v : null;
const near = (a, b) => !(a > 0 && b > 0) || (a / b <= MAX_MOVE && b / a <= MAX_MOVE);

/// Header summary with a live tick applied when the tick is newer than the summary's own price. Launch prices are in the
/// pool's quote: the tick's native price for an ETH/WETH quote, its USD price for a stable quote; otherwise USD only.
export function patchSummary(summary, tick, {ext = false, stableQuote = false, now = Date.now()} = {}) {
  const at = stamp(tick?.at, now), usd = pos(tick?.priceUsd);
  if (!summary || at == null || usd == null || at <= (stamp(summary.priceAt, now) ?? 0)) return summary;
  if (!near(usd, pos(summary.priceUsd))) return summary; // a different pool or unit: keep the index price
  const quote = ext ? usd : stableQuote ? usd : pos(tick.priceNative);
  const supply = pos(Number(summary.supply ?? summary.meta?.supply)), out = {...summary, priceUsd: usd, priceAt: at, pricesRefreshing: false, priceLive: true};
  if (ext) out.price = usd; else if (quote != null) out.price = quote;
  if (supply) { out.mcapUsd = supply * usd; if (quote != null) out.mcap = supply * quote; }
  return out;
}

/// bars: [{time (s), open, high, low, close, volume}] ascending. Returns {bars, at} where at is the folded tick time (ms), or
/// the input with at:null when the tick is missing, older than the last bar, older than LIVE_FOLD_MS, or off by > MAX_MOVE.
export function foldLiveTick(bars, {price, at, tf, now = Date.now()} = {}) {
  const t = stamp(at, now), p = pos(price), step = Number(tf) > 0 ? Number(tf) : null, last = bars?.at?.(-1);
  if (!last || t == null || p == null || step == null || now - t > LIVE_FOLD_MS || !near(p, pos(last.close))) return {bars: bars || [], at: null};
  const start = Math.floor(t / 1000 / step) * step;
  if (start < last.time) return {bars, at: null};
  if (start === last.time) return {bars: [...bars.slice(0, -1), {...last, close: p, high: Math.max(last.high, p), low: Math.min(last.low, p)}], at: t};
  const open = last.close;
  return {bars: [...bars, {time: start, open, high: Math.max(open, p), low: Math.min(open, p), close: p, volume: 0}], at: t};
}

/// Randall (2026-11-30): "Just drop the live label altogether and have it always be live". No freshness labels; one
/// fallback: live reads failing for more than LIVE_FAIL_MS shows "Refreshing" until a read succeeds again. No timestamps.
export function createLiveStatus({now = Date.now} = {}) {
  let failingSince = null;
  return {
    ok() { failingSince = null; },
    fail() { failingSince ??= now(); },
    get refreshing() { return failingSince != null && now() - failingSince > LIVE_FAIL_MS; },
    get label() { return this.refreshing ? 'Refreshing' : ''; },
  };
}

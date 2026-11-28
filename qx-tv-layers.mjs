// chart-intel (2026-11-18): the chart layers (qx-chart-layers.mjs / layerChart) drawn on TradingView Advanced Charts.
// Pure: turns layerChart's output into (1) locked price-pane shapes and (2) timescale marks for the datafeed.
// House style: no circles. Advanced Charts bar marks (getMarks) are always circles, so they are never used: trades are
// arrow_up / arrow_down shapes, calls are flags, and every bar with activity gets one timescale mark in the tag shapes
// (earningUp / earningDown / earning) whose tooltip lists the bar's events. Tapping it opens the activity list.
import {CHART_LAYERS, LAYER_COLORS} from './qx-position-core.mjs';

export const MAX_SHAPES = 80, MAX_TICKS = 160, TOOLTIP_LINES = 7;
// Which layer names a bar's tag when several share it: context first, then the viewer, then other wallets.
export const TICK_PRIORITY = Object.freeze(['hooks', 'calls', 'you', 'dev', 'following', 'snipers', 'holders', 'smart']);
export const TICK_LETTER = Object.freeze({hooks: 'H', calls: 'C', you: 'Y', dev: 'D', following: 'F', snipers: 'N', holders: 'T', smart: 'S'});
const TITLE = Object.fromEntries(CHART_LAYERS);
const short = (w) => { const s = String(w || ''); return s.length > 12 ? s.slice(0, 6) + '…' + s.slice(-4) : s; };

export function compactAmount(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v <= 0) return '';
  const units = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  for (const [d, u] of units) if (v >= d) return +(v / d).toPrecision(3) + u;
  return String(+v.toPrecision(3));
}

/// One tooltip line per event, plain words: "Top 10 · 0x12ab…9f01 · Sell 1.2M", "Call · 0xab…12 · Score 72".
export function eventLine(row, symbol = '') {
  const title = TITLE[row.layer] || row.title || 'Event', who = row.layer === 'you' ? '' : String(row.label || short(row.wallet) || '').trim();
  if (row.side === 'hook') return ['Hook', clip(row.text || row.label || 'Hook event', 64)].join(' · ');
  if (row.side === 'call') return ['Call', who, Number.isFinite(row.score) ? 'Score ' + Math.round(row.score) : ''].filter(Boolean).join(' · ');
  const amt = compactAmount(row.quantity), act = (row.side === 'buy' ? 'Buy' : 'Sell') + (amt ? ' ' + amt + (symbol ? ' ' + symbol : '') : '');
  return [title, who, act].filter(Boolean).join(' · ');
}
const clip = (s, n) => { const a = [...String(s || '').replace(/[\x00-\x1f\x7f]/g, ' ')]; return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join(''); };

/// layerChart result → {shapes, ticks}. bars are in price units; k is the price→MC multiplier (1 for price charts).
/// wide = the chart is at least 768 px wide (labels on shapes); narrow charts keep shapes bare and put words in tooltips.
export function tvOverlay(result, bars, {k = 1, wide = true, symbol = '', gap = wide ? TICK_GAP_WIDE : TICK_GAP_NARROW} = {}) {
  const byTime = new Map(bars.map((b) => [b.time, b]));
  const shapes = [];
  for (const m of result?.markers || []) {
    const bar = byTime.get(m.time), row = m.row || {};
    if (!bar || row.side === 'hook') continue; // hook events live on the time axis only
    const above = m.position === 'aboveBar', price = (above ? bar.high : bar.low) * k;
    if (!(price > 0)) continue;
    const you = row.layer === 'you';
    const text = !wide ? (you ? 'You' : '') : you ? (row.side === 'buy' ? 'You buy' : 'You sell') : (m.text || '');
    if (row.side === 'call') shapes.push({kind: 'flag', time: m.time, price, color: m.color, layer: row.layer, text: ''});
    else shapes.push({kind: row.side === 'buy' ? 'arrow_up' : 'arrow_down', time: m.time, price, color: m.color, layer: row.layer, text});
  }
  // Newest first when capping, so the right edge (what people look at) is never the part that drops.
  shapes.sort((a, b) => b.time - a.time);
  const ticks = [];
  const groups = new Map();
  for (const g of result?.groups || []) { const list = groups.get(g.time) || []; list.push(...g.rows); groups.set(g.time, list); }
  for (const [time, rows] of groups) {
    if (!byTime.has(time) || !rows.length) continue;
    rows.sort((a, b) => a.at - b.at || String(a.id).localeCompare(String(b.id)));
    const lead = TICK_PRIORITY.find((l) => rows.some((r) => r.layer === l)) || rows[0].layer;
    const trades = rows.filter((r) => r.side === 'buy' || r.side === 'sell');
    const shape = trades.length === rows.length ? (trades.every((r) => r.side === 'buy') ? 'earningUp' : trades.every((r) => r.side === 'sell') ? 'earningDown' : 'earning') : 'earning';
    const lines = rows.slice(0, TOOLTIP_LINES).map((r) => eventLine(r, symbol));
    if (rows.length > TOOLTIP_LINES) lines.push('+' + (rows.length - TOOLTIP_LINES) + ' more · tap to open');
    ticks.push({id: 'qx:' + time, time, shape, color: LAYER_COLORS[lead] || '#858b95', label: TICK_LETTER[lead] || '·', tooltip: lines, layers: [...new Set(rows.map((r) => r.layer))], count: rows.length});
  }
  ticks.sort((a, b) => a.time - b.time);
  return {shapes: shapes.slice(0, MAX_SHAPES), ticks: mergeTicks(ticks, bars, gap).slice(-MAX_TICKS)};
}

/// Avg-entry line text with live PnL from the current price: "Avg $0.000451 · +$12.40 (+8.1%)".
/// position = the market-position panel's value ({quantity, averageEntryUsd, complete}); priceUsd = the header price now.
export function entryPnlText(position, priceUsd, fmt = (v) => '$' + v) {
  const q = Number(position?.quantity), avg = Number(position?.averageEntryUsd), p = Number(priceUsd);
  if (!(q > 0) || !(avg > 0)) return '';
  const head = 'Avg ' + fmt(avg);
  if (!(p > 0)) return head;
  const usd = q * (p - avg), pct = (p / avg - 1) * 100, sign = usd > 0 ? '+' : usd < 0 ? '−' : '';
  const money = Math.abs(usd) >= 1000 ? compactAmount(Math.abs(usd)) : Math.abs(usd).toFixed(2);
  return head + ' · ' + (position?.complete === false ? 'Est. ' : '') + sign + '$' + money + ' (' + sign + Math.abs(pct).toFixed(1) + '%)';
}

/// Time-axis tags closer than `gap` bars merge into one (the latest bar keeps it), so a busy hook (an hourly buyback)
/// reads as a few tags on a 390-wide phone instead of a solid row. Tooltips combine; the leading layer letter wins.
export const TICK_GAP_NARROW = 16, TICK_GAP_WIDE = 6;
export function mergeTicks(ticks, bars, gap) {
  if (!(gap > 1) || ticks.length < 2) return ticks;
  const index = new Map(bars.map((b, i) => [b.time, i])), out = [];
  for (const t of ticks) {
    const prev = out[out.length - 1];
    if (prev && index.get(t.time) - index.get(prev.anchor) < gap) {
      const rows = prev.count + t.count, layers = [...new Set([...prev.layers, ...t.layers])];
      const lead = TICK_PRIORITY.find((l) => layers.includes(l)) || layers[0];
      const shape = prev.shape === t.shape ? t.shape : 'earning';
      const lines = [...prev.lines, ...t.tooltip.filter((l) => !/^\+\d+ more/.test(l))];
      Object.assign(prev, {id: 'qx:' + t.time, time: t.time, shape, layers, count: rows, lines, color: LAYER_COLORS[lead] || prev.color, label: TICK_LETTER[lead] || prev.label});
      continue;
    }
    out.push({...t, anchor: t.time, lines: t.tooltip.filter((l) => !/^\+\d+ more/.test(l))});
  }
  return out.map(({anchor, lines, ...t}) => {
    const tooltip = lines.slice(0, TOOLTIP_LINES);
    if (t.count > tooltip.length) tooltip.push('+' + (t.count - tooltip.length) + ' more · tap to open');
    return {...t, tooltip};
  });
}

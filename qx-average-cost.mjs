// One average-cost disposal rule for wallet reports, reviews and daily gains.
// Received or unpriced units take their proportional share; their cost stays unknown.
export function averageDisposal(held, costed, cost, amount, proceeds) {
  const take = Math.min(amount, Math.max(0, held));
  const fraction = held > 0 ? take / held : 0;
  const quantity = costed === held ? take : costed * fraction;
  const basis = cost * fraction;
  const received = proceeds == null ? null : proceeds * quantity / amount;
  return { take, fraction, quantity, basis, received, gain: received == null ? null : received - basis };
}

// Chronological trade-only adapter for older pages. Callers verify inventory and row coverage.
export function averagePosition(events) {
  let held = 0, costed = 0, cost = 0, realized = 0, partial = false;
  let bought = 0, sold = 0, spent = 0, received = 0;
  for (const e of events) {
    const amount = e.amount, usd = e.usd;
    if (!Number.isFinite(amount) || amount <= 0) { partial = true; continue; }
    if (e.side === 'buy') {
      held += amount;
      bought += amount;
      if (Number.isFinite(usd) && usd >= 0) { costed += amount; cost += usd; spent += usd; }
      else partial = true;
    } else if (e.side === 'sell') {
      const out = averageDisposal(held, costed, cost, amount, Number.isFinite(usd) && usd >= 0 ? usd : null);
      sold += amount;
      if (Number.isFinite(usd) && usd >= 0) received += usd;
      if (out.gain == null || out.quantity < amount - Math.max(1e-9, amount * 1e-9)) partial = true;
      else realized += out.gain;
      held -= out.take;
      costed -= out.quantity;
      cost -= out.basis;
    } else partial = true;
  }
  return { held, cost, realized: partial ? null : realized, average: !partial && held > 0 ? cost / held : null,
    bought, sold, spent, received, partial };
}

export function executionAverage(events, side) {
  let usd = 0, quantity = 0, missing = 0;
  for (const e of events) if ((e.kind ?? e.side) === side) {
    if (Number.isFinite(e.usd) && e.usd >= 0 && Number.isFinite(e.amount) && e.amount > 0) {
      usd += e.usd;
      quantity += e.amount;
    } else missing++;
  }
  return { average: quantity > 0 ? usd / quantity : null, quantity, missing };
}

// A receipt fee belongs to one transaction, even when several token legs are shown.
export function networkFees(events) {
  const seen = new Set();
  let eth = 0, usd = 0, known = true, ethKnown = true;
  for (const e of events) {
    if (e.tx && seen.has(e.tx)) continue;
    if (e.tx) seen.add(e.tx);
    if (Number.isFinite(e.gasEth)) eth += e.gasEth;
    else ethKnown = false;
    if (Number.isFinite(e.networkFeeUsd)) usd += e.networkFeeUsd;
    else if (e.gasEth !== 0) known = false;
  }
  return { eth: ethKnown ? eth : null, usd: known ? usd : null };
}

// EVM log indices are block-global. Transaction indices, when present, precede them.
export function eventOrder(a, b) {
  return a.block - b.block ||
    (Number.isFinite(a.transactionIndex) && Number.isFinite(b.transactionIndex) ? a.transactionIndex - b.transactionIndex : 0) ||
    (a.logIndex ?? 0) - (b.logIndex ?? 0) || (a.ts ?? 0) - (b.ts ?? 0);
}

// Missing indices matter only when opposing movements of one coin share a block.
export function unknownOrderTokens(profile) {
  const groups = new Map(), unknown = new Set();
  for (const e of [...(profile.trades || []), ...(profile.transfers || [])]) {
    const token = String(e.token).toLowerCase(), key = token + ':' + e.block;
    const g = groups.get(key) || { token, incoming: false, outgoing: false, missing: false };
    const kind = e.side ?? e.dir;
    g.incoming ||= kind === 'buy' || kind === 'in';
    g.outgoing ||= kind === 'sell' || kind === 'out';
    g.missing ||= !Number.isSafeInteger(e.logIndex) || e.logIndex < 0;
    groups.set(key, g);
  }
  for (const g of groups.values()) if (g.incoming && g.outgoing && g.missing) unknown.add(g.token);
  return unknown;
}

// Completeness is evidence about history, independent of a matching current balance.
export function completeHistory(coverage) {
  const c = coverage;
  return !!c && c.completeness === 1 && c.fromBlock === 0 && c.olderTxsNotPriced === 0
    && !c.partial && !c.limitCut && !(c.missing?.length)
    && (c.txs == null || c.receiptsRead == null || c.receiptsRead === c.txs);
}

// Missing transactions can replace the entire cost without changing inventory.
// Keep execution records and public fields, but withhold financial conclusions.
export function withHistoryCoverage(profile) {
  if (completeHistory(profile.coverage)) return profile;
  const closed = rows => rows?.map(row => ({...row, realized:null, roi:null, partial:true}));
  const summary = profile.summary && {...profile.summary, realizedUsd:null, knownRealizedUsd:null,
    unrealizedUsd:null, realizedPartial:true, unrealizedPartial:true, winRate:null,
    pnlCurve:[], periods:Object.fromEntries(Object.entries(profile.summary.periods || {}).map(([key, value]) =>
      [key, {...value, realizedUsd:null, costUsd:null, roi:null}]))};
  const pnlReports = profile.pnlReports && Object.fromEntries(Object.entries(profile.pnlReports).map(([key, report]) =>
    [key, {...report, partial:true, basis:{...report.basis, complete:false, reason:'history_incomplete'},
      totals:{...report.totals, realizedPnlUsd:null, unrealizedPnlUsd:null, unrealizedPnlPercent:null,
        costBasisUsd:null, avgEntryUsd:null, displayPnlUsd:null, displayPnlPercent:null}}]));
  return {...profile, summary,
    holdings:profile.holdings?.map(h => ({...h, unrealizedUsd:null, avgCostUsd:null, costBasisUsd:null, unrealizedPnlPercent:null})),
    positions:profile.positions?.map(p => ({...p, realizedUsd:null, realizedPartial:true, closed:closed(p.closed)})),
    closed:closed(profile.closed), ...(pnlReports ? {pnlReports} : {})};
}

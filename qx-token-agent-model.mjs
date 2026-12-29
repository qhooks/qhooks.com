// Pure shared form/rule vocabulary. No signing, storage or transport.
import {chainById} from './chains.mjs';
export const USER_SIGNAL_SOURCES=Object.freeze(['tracked-wallets','callers','launchpad','pulse']);
export const AGENT_AVATARS=Object.freeze([{id:'orbit',label:'Block',glyph:'\u25a3'},{id:'prism',label:'Prism',glyph:'◇'},{id:'wave',label:'Wave',glyph:'≋'},{id:'spark',label:'Spark',glyph:'✦'},{id:'leaf',label:'Leaf',glyph:'❧'}]);
export const ORBIO_KEY_MESSAGE='Orbio API key · chain 4663 · epoch 0';
const address=s=>typeof s==='string'&&/^0x[0-9a-f]{40}$/i.test(s);
const list=v=>Array.isArray(v)&&v.length>0&&v.length<=20&&v.every(address);
export function validUserSelection(source,f={}){
 if(!USER_SIGNAL_SOURCES.includes(source))return false;
 if(source==='tracked-wallets')return list(f.wallets);
 if(source==='callers')return list(f.callers);
 if(source==='launchpad')return Array.isArray(f.events)&&f.events.length>0&&f.events.every(e=>['graduation','migration','dex-paid','lp-lock','lp-burn'].includes(e));
 return (typeof f.volumeSurgePct==='number'&&Number.isFinite(f.volumeSurgePct)&&f.volumeSurgePct>0)||(typeof f.holderSurgePct==='number'&&Number.isFinite(f.holderSurgePct)&&f.holderSurgePct>0);
}
export function selectedSignal(source,f,s){
 if(!validUserSelection(source,f))return false;
 if(source==='tracked-wallets')return f.wallets.map(w=>w.toLowerCase()).includes(s.wallet?.toLowerCase());
 if(source==='callers')return f.callers.map(w=>w.toLowerCase()).includes(s.caller?.toLowerCase());
 if(source==='launchpad')return f.events.includes(s.event);
 return (f.volumeSurgePct>0&&s.volumeSurgePct>=f.volumeSurgePct)||(f.holderSurgePct>0&&s.holderSurgePct>=f.holderSurgePct);
}
/** Human-readable display numbers; never used to build an order. */
const numberWords = value => Number(value).toLocaleString('en-US', {maximumSignificantDigits: 12});
export function timeWords(ms) {
  const units = [[86400000, 'day'], [3600000, 'hour'], [60000, 'minute'], [1000, 'second']];
  const total = ms > 0 ? Math.max(1000, Math.round(ms / 1000) * 1000) : 0;
  const words = (n, name) => n.toLocaleString('en-US') + ' ' + name + (n === 1 ? '' : 's');
  // One unit says it all, or the time is short: "90 minutes", "90 seconds". Otherwise the largest units: "47 minutes 19 seconds".
  const whole = units.find(([size]) => total % size === 0);
  if (whole[1] !== 'second' || total < 120000) return words(total / whole[0], whole[1]);
  let left = total;
  return units.map(([size, name]) => {
    const n = Math.floor(left / size);
    left -= n * size;
    return n ? words(n, name) : '';
  }).filter(Boolean).join(' ');
}
export function momentWords(at, timeZone) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
    ...(timeZone ? {timeZone} : {})
  }).format(new Date(at));
}
export function ruleWords(r, chainId = r.chainId ?? r.filters?.chains?.[0]) {
  if (r.type === 'signalEntry' && r.amountUsd !== undefined) return habitEntryWords(r).join(' ');
  if (r.type === 'add' || r.type === 'sell_levels' && r.levels?.[0]?.pctOfBought !== undefined) return habitRuleWords(r);
  if (r.type === 'stop_loss' && r.habit && (r.pctOfPosition ?? 100) === 100) {
    return `Sells everything at ${numberWords(r.lossPct)}% down.`;
  }
  if (r.type === 'time_exit' && (r.habit || r.when)) return habitRuleWords(r);
  const coin = r.filters?.chains?.length > 1 ? 'in each network’s coin'
    : chainById(chainId)?.native ?? 'of the chain’s coin';
  const size = numberWords(r.amountIn ?? 0);
  const threshold = l => l.multiple ? numberWords(l.multiple) + '× average cost'
    : l.mcapUsd ? '$' + numberWords(l.mcapUsd) + ' market cap' : '$' + numberWords(l.priceUsd);
  switch (r.type) {
    case 'buy_ladder':
      return r.levels ? r.levels.map(l => 'Buy ' + numberWords(l.amountIn) + ' ' + coin
        + ' at or below ' + threshold(l)).join('; ')
        : 'Buy ' + size + ' ' + coin + ' every ' + numberWords(r.dipPct) + '% dip, down to $'
          + numberWords(r.floorPriceUsd ?? r.floorMcapUsd) + (r.floorMcapUsd ? ' market cap' : '');
    case 'dca':
      return 'Buy ' + size + ' ' + coin + ' every ' + timeWords(r.intervalMs).replace(/^1 /, '')
        + ', ' + numberWords(r.count) + ' times';
    case 'sell_levels':
      return r.levels.map(l => 'Try to sell ' + numberWords(l.pctOfPosition)
        + '% of the position remaining at ' + threshold(l) + ' or higher').join('; ');
    case 'trailing_stop':
      return 'Trail ' + numberWords(r.trailPct) + '% after a ' + numberWords(r.armPct) + '% rise'
        + (r.pctOfPosition !== undefined ? '; try to sell ' + numberWords(r.pctOfPosition) + '% of the position' : '');
    case 'stop_loss':
      return (r.pctOfPosition !== undefined ? 'Try to sell ' + numberWords(r.pctOfPosition) + '% of the position' : 'Try to exit')
        + (r.lossPct ? ' if the price falls ' + numberWords(r.lossPct) + '% below average cost'
          : ' at or below $' + numberWords(r.priceUsd));
    case 'grid':
      return 'Buy ' + size + ' ' + coin + ' at or below $' + numberWords(r.bottom)
        + (r.metric === 'mcapUsd' ? ' market cap' : ' price') + ' and try to sell '
        + numberWords(r.pctOfPosition ?? 100) + '% of the position at or above $' + numberWords(r.top)
        + (r.metric === 'mcapUsd' ? ' market cap' : ' price') + (r.repeat ? ', repeating' : '');
    case 'time_exit':
      return (r.pctOfPosition !== undefined ? 'Try to sell ' + numberWords(r.pctOfPosition) + '% of the position' : 'Try to exit')
        + (r.afterMs !== undefined ? ' after ' + timeWords(r.afterMs)
        + (r.fromFirstPurchase ? ' from the first purchase of this coin' : ' from agent start')
        : ' ' + momentWords(r.atMs, 'UTC') + ' UTC');
    case 'signalEntry':
      return 'Buy ' + size + ' ' + coin + ' from your selected ' + r.source.replaceAll('-', ' ') + ' signals'
        + (r.buyHoursUtc ? ', only from ' + r.buyHoursUtc.start + ':00 UTC inclusive to '
          + r.buyHoursUtc.end + ':00 UTC exclusive' : '');
    default:
      return 'Rule unavailable';
  }
}
// The server takes a limit with the first start only. Later changes are signed on the agent's own settings page.
export function lossChoiceOpen(agent) {
  return agent.state?.activatedAt === undefined && agent.config?.limits?.lossUsd == null;
}
export function pnlTone(n){return n<0?'loss':n>0?'gain':'flat';}
export function mintFormValues(form){
 const brain=form.brain,plan={limits:{perTradeUsd:+form.perTradeUsd,perDayUsd:+form.perDayUsd,totalUsd:+form.totalUsd,maxOpenPositions:+form.maxOpenPositions,onePositionPerToken:true},chainId:form.chainId,token:form.token};
 if(brain==='levels')plan.text=form.strategy;
 if(brain==='ai'){plan.strategy=form.strategy;plan.userTokens=form.token?[{chainId:form.chainId,token:form.token}]:[];plan.callsPerHour=+form.callsPerHour;}
 if(brain==='signal'){
  const filters={chains:[form.chainId]},source=form.source;
  if(source==='tracked-wallets')filters.wallets=form.selection.split(/[\s,]+/).filter(Boolean);
  if(source==='callers')filters.callers=form.selection.split(/[\s,]+/).filter(Boolean);
  if(source==='launchpad')filters.events=form.selection.split(/[\s,]+/).filter(Boolean);
  if(source==='pulse')filters.volumeSurgePct=+form.selection;
  plan.rules=[{id:'entry',type:'signalEntry',source,filters,amountIn:+form.amountIn},{id:'stop',type:'stop_loss',lossPct:40}];
 }
 return {name:form.name,avatar:form.avatar,brain,plan};
}

const dollars = value => '$' + value.toLocaleString('en-US', Number.isInteger(value) ? {}
  : {minimumFractionDigits: 2, maximumFractionDigits: value < 1 ? 8 : 2});
const hourWords = hour => String(hour).padStart(2, '0') + ':00';
const percent = value => Number(value.toFixed(8));
const eventWords = {
  graduation: 'it graduates from its launchpad', migration: 'it moves to a new pool',
  'dex-paid': 'a paid exchange listing is recorded', 'lp-lock': 'liquidity is locked',
  'lp-burn': 'liquidity tokens are burned'
};
function habitRuleWords(rule) {
  if (rule.type === 'signalEntry') {
    const f = rule.filters;
    const trigger = f.holderSurgePct ? `its holder count rises by at least ${numberWords(f.holderSurgePct)}%`
      : f.volumeSurgePct ? `its volume rises by at least ${numberWords(f.volumeSurgePct)}%`
      : f.wallets ? `wallet ${f.wallets[0]} buys` : f.callers ? `caller ${f.callers[0]} posts a call`
      : eventWords[f.events[0]];
    const chains = f.chains.map(id => chainById(id).name).join(', ');
    return `Buys ${dollars(rule.amountUsd)} of a coin on ${chains} when ${trigger}.`;
  }
  if (rule.type === 'add') {
    const direction = rule.multiple > 1 ? 'up' : 'down';
    const end = rule.maxCoinUsd !== undefined ? `until ${dollars(rule.maxCoinUsd)} is in it` : 'once';
    return `Buys ${dollars(rule.amountUsd)} more when a coin is ${direction} ${percent(Math.abs(1 - rule.multiple) * 100)}%`
      + ` on its average cost, ${end}.`;
  }
  if (rule.type === 'time_exit') {
    const partial = rule.pctOfPosition !== undefined && rule.pctOfPosition !== 100;
    const share = partial ? numberWords(rule.pctOfPosition) + '% of a coin' : 'a coin';
    return rule.when ? `Sells ${share} that is ${rule.when} after ${timeWords(rule.afterMs)}.`
      : partial ? `Sells ${numberWords(rule.pctOfPosition)}% of what is left after ${timeWords(rule.afterMs)}.`
        : `Sells what is left after ${timeWords(rule.afterMs)}.`;
  }
  let total = 0;
  const parts = rule.levels.map((level, i) => {
    total += level.pctOfBought;
    const share = total === 100 && i > 0 ? 'the rest' : `${numberWords(level.pctOfBought)}%${i ? ' more' : ''}`;
    return `${share} at ${numberWords(level.multiple)}x${i === 0 ? ' its average cost' : ''}`;
  });
  const last = parts.pop();
  return 'Sells ' + (parts.length ? parts.join(', ') + ' and ' : '') + last + '.';
}

/** Review copy is rendered from executable shapes; no separate prose plan. */
export function habitWords(rules, limits) {
  const entry = rules.find(rule => rule.type === 'signalEntry');
  const f = entry.filters;
  const words = [habitRuleWords(entry),
    `Only coins with at least ${dollars(Math.max(20000, f.minLiquidityUsd ?? 0))} in liquidity, at most 5% held by the creator and a passing safety check.`];
  if (f.minMcapUsd !== undefined) words.push(`Only coins with a market cap of at least ${dollars(f.minMcapUsd)}.`);
  const add = rules.find(rule => rule.type === 'add');
  if (add) words.push(ruleWords(add));
  words.push(entry.again ? 'Can buy a coin again after selling it.' : 'Buys each coin once.');
  if (entry.coinsPerDay) words.push(`Buys at most ${numberWords(entry.coinsPerDay)} new coins a day.`);
  words.push(`Holds up to ${numberWords(limits.maxOpenPositions)} coins at once.`);
  if (entry.buyHoursUtc) {
    words.push(`Buys only from ${hourWords(entry.buyHoursUtc.start)} to ${hourWords(entry.buyHoursUtc.end)} UTC.`);
  }
  const levels = rules.find(rule => rule.type === 'sell_levels');
  const times = rules.filter(rule => rule.type === 'time_exit');
  if (levels) words.push(ruleWords(levels));
  const stop = rules.find(rule => rule.type === 'stop_loss');
  const rest = levels && levels.levels.reduce((sum, level) => sum + level.pctOfBought, 0) < 100;
  if (rest && !times.length) words.push(`Keeps the rest until it is ${numberWords(stop.lossPct)}% down.`);
  words.push(ruleWords(stop));
  words.push(...times.map(rule => ruleWords(rule)));
  if (entry.afterLoss?.waitMs) words.push(`Waits ${timeWords(entry.afterLoss.waitMs)} after a loss.`);
  if (entry.afterLoss?.size) words.push(`Buys ${dollars(entry.amountUsd * entry.afterLoss.size)} the next time after a loss.`);
  words.push(`Spends at most ${dollars(limits.perDayUsd)} a day and ${dollars(limits.totalUsd)} in all. A day is a UTC day.`,
    'Prices move and wallet limits apply, so a sale can come later, be smaller or bring less than planned.');
  return words;
}

function habitEntryWords(entry) {
  const words = [habitRuleWords(entry), entry.again ? 'Can buy a coin again after selling it.' : 'Buys each coin once.'];
  if (entry.coinsPerDay) words.push(`Buys at most ${numberWords(entry.coinsPerDay)} new coins a day.`);
  if (entry.buyHoursUtc) {
    words.push(`Buys only from ${hourWords(entry.buyHoursUtc.start)} to ${hourWords(entry.buyHoursUtc.end)} UTC.`);
  }
  if (entry.afterLoss?.waitMs) words.push(`Waits ${timeWords(entry.afterLoss.waitMs)} after a loss.`);
  if (entry.afterLoss?.size) words.push(`Buys ${dollars(entry.amountUsd * entry.afterLoss.size)} the next time after a loss.`);
  return words;
}

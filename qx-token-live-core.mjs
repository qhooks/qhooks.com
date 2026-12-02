// Committed index events, shared by the hub and both token-page renderers. No reads or timers.
export const TOKEN_CHAINS = Object.freeze({'4663':'robinhood','8453':'base','42161':'arbitrum','56':'bnb','99901':'elysium'});
const addr = /^0x[0-9a-f]{40}$/;
export const address = v => addr.test(String(v || '').toLowerCase()) ? String(v).toLowerCase() : null;
export function tokenTopic(chain, token) { return TOKEN_CHAINS[String(chain)] && address(token) ? `token:${chain}:${address(token)}` : null; }
// Syntax only. Index-known admission and the durable per-IP cap run before any token DO allocation.
export function parseTokenTopic(raw) { const [,chainId,token,...extra]=String(raw).split(':'); return !extra.length && tokenTopic(chainId,token)===raw ? {name:raw,kind:'token',chainId,token} : null; }
const finite = x => typeof x === 'number' && Number.isFinite(x);
export function validEvent(e, topic) {
  if (!e || e.v!==1 || e.chainId!==topic.chainId || e.token!==topic.token || !Number.isSafeInteger(e.observedAt) || e.observedAt<=0) return false;
  if (e.type==='ready' || e.type==='heartbeat' || e.type==='reset') return true;
  if (!Number.isSafeInteger(e.block) || e.block<0) return false;
  if(e.type==='balance') return !!address(e.wallet) && (e.raw===null || /^\d+$/.test(e.raw)) && typeof e.complete==='boolean' && (!e.complete || e.raw!==null) && Number.isInteger(e.decimals) && e.decimals>=0 && e.decimals<=36;
  return e.type==='trade' && /^0x[0-9a-f]{64}$/.test(e.tx) && Number.isSafeInteger(e.logIndex) && e.logIndex>=0 && e.id===`${e.chainId}:${e.block}:${e.logIndex}` && /^(0x[0-9a-f]{40}|0x[0-9a-f]{64})$/.test(e.pool) && Number.isSafeInteger(e.time) && e.time>0 && (e.side==='buy'||e.side==='sell') && (e.priceUsd===null || (finite(e.priceUsd)&&e.priceUsd>0)) && finite(e.amount) && e.amount>=0 && (e.usd===null || (finite(e.usd)&&e.usd>=0));
}
export const order = (a,b) => a.block-b.block || a.logIndex-b.logIndex;
export function mergeTradeRows(rows, e) {
  const row={id:e.id,time:e.time,type:e.side,side:e.side,price:e.priceUsd,amount:e.amount,usd:e.usd,trader:e.trader,tx:e.tx,block:e.block,logIndex:e.logIndex};
  if (rows.some(x=>x.id===e.id || (x.tx===e.tx && (x.logIndex??x.log_idx)===e.logIndex))) return rows;
  return [row,...rows].sort((a,b)=>b.time-a.time || (b.block||0)-(a.block||0) || (b.logIndex||0)-(a.logIndex||0)).slice(0,200);
}
// Only the current candle or a new candle is touched. Late events do not regress its close.
// Call once per event id. Event-time seconds; page adapters handle their own ms convention.
export function foldTrade(bars, e, tf) {
  if(!(e.priceUsd>0))return bars;
  const time=Math.floor(e.time/1000/tf)*tf, last=bars.at(-1), p=e.priceUsd;
  if(last && time<last.time) return bars;
  const volume=e.usd??0;
  if(!last || time>last.time) return [...bars,{time,open:last?.close??p,high:Math.max(last?.close??p,p),low:Math.min(last?.close??p,p),close:p,volume,_liveOrder:[e.block,e.logIndex]}].slice(-2000);
  const old=last._liveOrder, newer=!old || e.block>old[0] || (e.block===old[0]&&e.logIndex>old[1]);
  return [...bars.slice(0,-1),{...last,high:Math.max(last.high,p),low:Math.min(last.low,p),close:newer?p:last.close,volume:(last.volume||0)+volume,_liveOrder:newer?[e.block,e.logIndex]:old}];
}
export function createEventWindow(max=2048) { const seen=new Set(); return {add(id){if(seen.has(id))return false;seen.add(id);if(seen.size>max)seen.delete(seen.values().next().value);return true;},clear(){seen.clear();}}; }

// A transport heartbeat alone cannot prove ingestion is healthy. Five seconds beyond the
// confirmed cursor, or five seconds since the last successful poll, restores existing polling.
export const INGEST_MAX_LAG_MS=5000;
export function ingestHealthy(event,elapsedMs=0){
 const i=event?.ingest;return !!i&&Number.isSafeInteger(i.block)&&i.block>=0&&Number.isSafeInteger(i.head)&&i.head>=i.block&&Number.isSafeInteger(i.checkedAt)&&i.checkedAt>0&&Number.isFinite(i.lagMs)&&i.lagMs>=0&&Number.isSafeInteger(event.observedAt)&&i.checkedAt<=event.observedAt+1000&&Math.max(0,event.observedAt-i.checkedAt)+elapsedMs<=INGEST_MAX_LAG_MS&&i.lagMs+elapsedMs<=INGEST_MAX_LAG_MS;
}

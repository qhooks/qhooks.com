// Home is a trading entry point. The full directory keeps low-activity launches.
export function activeHomeMarkets(markets, now = Date.now()) {
 return (Array.isArray(markets) ? markets : []).filter(m => {
  const s=m?.summary || {}, at=Number(s.lastTradeAt), ms=at>1e12?at:at*1000;
  return m.live && !m.test && !m.isTest && !/^(?:test|clean(?: test)?)(?:\b|\d)/i.test(String(m.symbol || m.name || '')) &&
   Number(s.trades24)>0 && Number(s.priceUsd)>0 && Number.isFinite(ms) && ms>0 && now-ms<=24*3600000;
 }).sort((a,b)=>(Number(b.summary?.volume24Usd)||0)-(Number(a.summary?.volume24Usd)||0) || (Number(b.summary?.trades24)||0)-(Number(a.summary?.trades24)||0)).slice(0,10);
}

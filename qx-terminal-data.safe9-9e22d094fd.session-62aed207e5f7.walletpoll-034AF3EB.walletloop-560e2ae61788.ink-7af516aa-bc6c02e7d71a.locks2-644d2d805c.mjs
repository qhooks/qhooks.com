import { tradeIndex, tradeIdentity } from './qx-trade-identity.locks2-85b2ce0140.mjs';
import {swapCandles,mergeSwapCandles} from './qx-swap-candles.mjs';
import {readHistoryPanel} from './qx-history-read.mjs';
// Provider observations and the terminal's read-only page adapters. No wallet calls.
const time=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0?v:null;
const utc=at=>new Date(at).toISOString().slice(11,16)+' UTC';
const age=(at,now)=>{const s=Math.max(0,Math.floor((now-at)/1000));return s<60?s+'s':s<3600?Math.floor(s/60)+'m':s<86400?Math.floor(s/3600)+'h':Math.floor(s/86400)+'d';};
export const plainMarketError=()=> 'Refreshing market data…';
// CHARTLIVE r3 (Randall 2026-11-30: "Just drop the live label altogether"): no default "Live · Ns ago"; a caller that
// still wants an age passes its own prefix.
export function freshnessState(data={},now=Date.now(),{fresh=''}={}){
 const stamp=time(data?.observedAt),observedAt=stamp&&stamp<=now+5000?stamp:null;
 const stale=!!data?.stale||!!observedAt&&now-observedAt>120000;
 return {observedAt,stale,label:observedAt&&!stale?(fresh?fresh+age(observedAt,now)+' ago':''):stale?'Refreshing…':''};
}
export function historyState(kind,{available,loading=false,observedAt=null,stale=false,lastEventAt=null}={},now=Date.now()){
 const panel=kind==='candles'?'Chart':'Trades',event=kind==='candles'?'candle':'trade';
 if(loading)return {stale:false,label:'Loading '+panel.toLowerCase()+'…'};
 if(available===false)return {stale:false,label:'Refreshing '+panel.toLowerCase()+'…'};
 // Staleness is the age of the data observation. A quiet market (no trade for minutes) is not stale data.
 const fresh=freshnessState({observedAt:time(observedAt)||time(lastEventAt),stale},now,{fresh:'updated '});
 return {...fresh,label:(time(lastEventAt)?'Last '+event+' '+age(lastEventAt,now)+' ago · ':'')+fresh.label};
}
export function safetyChecked(safety){
 return safety?.checked===true||typeof safety?.honeypot==='boolean'||[safety?.buyTax,safety?.sellTax].some(v=>typeof v==='number'&&Number.isFinite(v))||
  Array.isArray(safety?.checks)&&safety.checks.some(c=>c&&['ok','clear','pass','passed','caution','danger'].includes(c.status));
}
// The header in the /x/token shape, read by the visitor's browser from DexScreener (2026-11-09). Used when the server copy
// can't answer (shared egress rate limits on DexScreener/GeckoTerminal), so a token never sticks on "Token unavailable".
export async function browserHeader({chainId,address,fetcher=globalThis.fetch,dex}){
 const {fetchDexPairs,pickPair,headerPatch}=dex||await import('/qx-dex-live.mjs');
 const pairs=await fetchDexPairs(chainId,[address],{fetcher});
 const low=a=>chainId==='solana'?String(a||''):String(a||'').toLowerCase(),best=pickPair(pairs,chainId,address,null),patch=headerPatch(best);
 if(!best||!patch)return null;
 const mine=(pairs||[]).filter(p=>low(p?.baseToken?.address)===low(address)&&p?.pairAddress).sort((a,b)=>(Number(b.liquidity?.usd)||-1)-(Number(a.liquidity?.usd)||-1)).slice(0,8);
 return {chainId,address:low(address),symbol:String(best.baseToken.symbol||''),name:String(best.baseToken.name||''),logo:best.info?.imageUrl||null,decimals:null,...patch,live:false,
  pools:mine.map(p=>({address:low(p.pairAddress),dex:p.dexId||null,quoteAddress:low(p.quoteToken?.address),quoteSymbol:p.quoteToken?.symbol||null,liquidityUsd:Number(p.liquidity?.usd)||null,volume24Usd:Number(p.volume?.h24)||null}))};
}
// The Elysium own-index alias is live; keep browser metadata as recovery, not the first source.
const SERVER_SKIP=new Set();
async function serverHeader(chainId,address,signal,fetcher){
 if(SERVER_SKIP.has(String(chainId)))return {status:-1};
 try{const r=await fetcher(`/api/terminal/x/token/${chainId}/${address}`,{cache:'no-store',signal});return r.ok?{t:await r.json()}:{status:r.status};}
 catch(e){if(signal?.aborted)throw e;return {status:0};}
}
// mktsearch (2026-11-12): an outside token with no market, or only a near-empty pool, is never offered for trading
// against that pool. A launchpad token still on its curve (Pons on Robinhood Chain: AEON, BULW) says so, with the curve's
// link; a contract with no pool says "No pool found for X on Y yet". The extra read happens only on those paths.
const deepest=t=>{const v=[...(t?.pools||[]).map(p=>p?.liquidityUsd),t?.liquidityUsd].filter(x=>typeof x==='number'&&Number.isFinite(x));return v.length?Math.max(...v):null;};
function venueError(message,{view=null,link=null}={}){const e=Error(message);e.view=view;e.link=link;e.venue=true;return e;}
async function outsideVerdict({chainId,address,t,fetcher,signal,venue,early}){
 if(String(chainId)==='solana')return null;
 const v=venue||await import("/qx-token-venue.safe9-49ac46714a.session-44995d204768.walletpoll-51AF99AD.walletloop-81f490c81e91.ink-7af516aa-b8dac6353423.locks2-a4c20c71a2.mjs"),depth=t?deepest(t):null;
 if(t&&!(depth!=null&&depth<v.THIN_LIQUIDITY_USD))return null;
 const facts=await (early||v.outsideFacts(chainId,address,{fetcher,signal})).catch(()=>null);if(signal?.aborted)throw Error('aborted');
 const {chainById}=await import('./chains.ink-7af516aa-f39f5fa08dc7.mjs'),chain=chainById(String(chainId))?.name||'this chain',sym=t?.symbol||facts?.symbol||null;
 if(facts?.pons&&!facts.pons.graduated)return venueError(v.curveLine(sym,facts.pons),{view:sym,link:facts.pons.curveUrl?{href:facts.pons.curveUrl,text:'View the curve'}:null});
 if(t)return venueError((sym||'This token')+' has no pool with real liquidity on '+chain+' yet (the deepest one listed holds $'+depth.toFixed(2)+'). Trading is off for it here.',{view:sym});
 if(facts?.symbol)return venueError('No pool found for '+facts.symbol+' on '+chain+' yet.',{view:facts.symbol});
 return null;
}
// curves (2026-11-12, Randall: "No I wanna buy it here"): a launchpad token (Pons V2 on Robinhood Chain) opens as a real
// market built from the launchpad itself (/api/curve: price, market cap, bonding progress, the curve's own trades) with the
// Buy/Sell ticket, instead of the "Buy it on Pons" line. Its curve read runs beside the market read; for any other token it
// is one cached 404 and the page continues exactly as before.
const curveHeaderData=(t,tf,chainId)=>headerData(t,tf,t.address,String(chainId));
function headerData(t,tf,token,chainId){
 return {ext:true,tf,token:t,receivedAt:Date.now(),safety:null,
  meta:{symbol:t.symbol,name:t.name,token,chainId,quoteSymbol:'USD',owner:null},
  summary:{price:t.priceUsd,priceUsd:t.priceUsd,priceAt:t.priceAt??t.observedAt,priceSource:t.priceSource,pricePoolId:t.pricePoolId,pricesRefreshing:t.pricesRefreshing??t.stale,change24:t.change24,mcap:t.mcapUsd??t.fdvUsd,supply:t.supply??null,fdv:t.fdvUsd,liquidity:t.poolFeeWarning?null:t.liquidityUsd,liquidityKind:t.liquidityKind||null,poolFeeWarning:t.poolFeeWarning||null,liquidityPoolId:t.liquidityPoolId||t.pricePoolId||null,volume24:t.volume24Usd,buys24:t.buys24,sells24:t.sells24,trades24:t.buys24!=null&&t.sells24!=null?t.buys24+t.sells24:null},
  candles:[],trades:[],holders:[],traders:[],synced:{behind:0,at:0,block:0},
  marketCoverage:{candles:'loading',trades:'loading'},historyFreshness:{candles:{loading:true},trades:{loading:true}}};
}
export async function loadExternalHeader({chainId,address,tf,signal,fetcher=globalThis.fetch,retryMs=1200,dex,venue,curves}){
 const cm=curves||await import('./qx-curve-market.locks2-28d73770fe.mjs').catch(()=>null);
 const readCurve=()=>cm?cm.readCurve(chainId,address,{fetcher,signal}).catch(()=>undefined):Promise.resolve(null);
 if(signal?.aborted)throw signal.reason||Error('aborted');
 const curveP=readCurve();
 // Robinhood Pons curves already supply their identity, price, progress and trading venue.
 // Classify that existing read before requesting optional outside-market metadata.
 // Other chains keep their parallel provider read; graduated pools still use enrichment.
 let headerP=String(chainId)==='4663'?null:serverHeader(chainId,address,signal,fetcher);
 let curve=await curveP,got;
 if(curve===undefined&&cm){if(String(chainId)==='4663')headerP ||= serverHeader(chainId,address,signal,fetcher).catch(()=>({status:0}));await new Promise(r=>setTimeout(r,800));if(signal?.aborted)throw Error('aborted');curve=await readCurve();}
 if(signal?.aborted)throw signal.reason||Error('aborted');
 const at=curve?.observedAt,ownCurve=String(chainId)==='4663'&&String(curve?.chainId)==='4663'&&String(curve?.token||'').toLowerCase()===String(address).toLowerCase()&&curve?.kind==='pons-v2'&&curve?.venue?.id==='pons-v2'&&curve?.history==='events'&&['curve','graduating'].includes(curve?.phase)&&/^0x[0-9a-f]{40}$/i.test(curve?.curve||'')&&Number.isSafeInteger(at)&&at>0&&at<=Date.now()+5000&&Date.now()-at<=120000;
 if(ownCurve)return curveHeaderData(cm.curveHeader(curve,null),tf,chainId);
 headerP ||= serverHeader(chainId,address,signal,fetcher);
 if(curve){got=await Promise.race([headerP,new Promise(r=>setTimeout(()=>r({status:-2}),250))]);return curveHeaderData(cm.curveHeader(curve,got.t||null),tf,chainId);}
 got=await headerP;
 // Not a launchpad curve: on a launchpad chain the venue read (a graduated or rescued launch, a dust pool) starts now,
 // beside the retry below (one display-cached relay batch).
 let early=null;
 if(String(chainId)!=='solana'){const v=venue||await import("/qx-token-venue.safe9-49ac46714a.session-44995d204768.walletpoll-51AF99AD.walletloop-81f490c81e91.ink-7af516aa-b8dac6353423.locks2-a4c20c71a2.mjs").catch(()=>null);if(v?.hasLaunchpad?.(chainId)){early=v.outsideFacts(chainId,address,{fetcher,signal});early.catch(()=>{});}}
 if(!got.t&&got.status!==404&&got.status!==-1){await new Promise(r=>setTimeout(r,retryMs));if(signal?.aborted)throw Error('aborted');got=await serverHeader(chainId,address,signal,fetcher);}
 if(!got.t){const t=await browserHeader({chainId,address,fetcher,dex}).catch(()=>null);if(t)got={t};}
 const verdict=await outsideVerdict({chainId,address,t:got.t,fetcher,signal,venue,early}).catch(e=>{if(signal?.aborted)throw e;return null;});
 if(verdict)throw verdict;
 if(!got.t)throw Error(got.status===404?'No market found for this token.':plainMarketError());
 const t=got.t,token=chainId==='solana'?t.address:t.address?.toLowerCase();
 if(token!==address||(t.chainId!=null&&String(t.chainId)!==chainId))throw Error('Token metadata does not match this selection. Choose the token again.');
 return headerData(t,tf,token,chainId);
}
const GECKO_NET={'8453':'base','1':'eth','42161':'arbitrum','56':'bsc','4663':'robinhood','99901':'elysium','143':'monad',solana:'solana'};
/// Recent swaps for one pool from GeckoTerminal, in the server's /x/trades shape. Null when unavailable.
export async function browserTrades({chainId,pool,signal,fetcher=globalThis.fetch}){
 const net=GECKO_NET[String(chainId)];if(!net||!pool)return null;
 const controller=new AbortController(),abort=()=>controller.abort(),timer=setTimeout(abort,8000);signal?.addEventListener('abort',abort,{once:true});
 try{
  const {readGecko}=await import('./qx-gecko-read.mjs');
  const r=await readGecko('https://api.geckoterminal.com/api/v2/networks/'+net+'/pools/'+(chainId==='solana'?pool:String(pool).toLowerCase())+'/trades',{fetcher,signal:controller.signal});
  const body=r?.body;if(!Array.isArray(body?.data))return null;
  const n=v=>{const x=Number(v);return Number.isFinite(x)?x:null;};
  const trades = body.data.map(d => d?.attributes ? {...d.attributes,eventId:d.id} : null)
    .filter(a => a && (a.kind === 'buy' || a.kind === 'sell') && a.tx_hash && !a.is_anomalous).map(a => {
      const buy = a.kind === 'buy';
      return {tx:a.tx_hash,index:tradeIndex(a),eventId:a.eventId,wallet:a.tx_from_address || '',
        ts:Date.parse(a.block_timestamp),side:a.kind,priceUsd:n(buy ? a.price_to_in_usd : a.price_from_in_usd),
        amountToken:n(buy ? a.to_token_amount : a.from_token_amount),valueUsd:n(a.volume_in_usd)};
    }).filter(x => Number.isFinite(x.ts));
  return {body:{trades,coverage:{scope:'browser_recent_trades',provider:'GeckoTerminal'}},observedAt:r.observedAt,stale:r.stale};
 }catch{return null;}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
// On-chain tape (2026-11-10, Randall: "make it stronger"): when GeckoTerminal won't answer (per-visitor 429s), read the
// pool's own Uniswap v4 Swap events through qhooks.com/api/rpc/<chain> (read-only proxy, site only, ≤10,000 blocks per
// log read, ≤20 calls per batch). The opening scan runs once; later scans replace a short overlap using public-only reads.
// Full blocks supply clocks and senders together. Quote address selects stable/native USD; other quotes stay unpriced.
const SWAP='0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f',PROXY_CHAINS={'4663':'ETH','99901':'HYPE'};
// Exact block clocks only. A log's blockTimestamp:'0x0' means unknown, not an event at epoch zero.
const tradeBlockClocks=new Map(),tradeTapes=new Map(),TRADE_CLOCK_BLOCKS=40;
const blockNumber=value=>{try{return typeof value==='string'&&/^0x[0-9a-f]+$/i.test(value)?BigInt(value):null;}catch{return null;}};
const eventTime=(value,now)=>{try{const ms=Number(BigInt(value))*1000;return Number.isSafeInteger(ms)&&ms>0&&ms<=now+5000?ms:null;}catch{return null;}};
async function tradeLogClocks(logs,{chainId,rpc,signal,now=Date.now()}){
 const clocks=new Map(),missing=new Map();
 for(const log of logs){
  if(log.removed===true)continue;
  const direct=eventTime(log.blockTimestamp,now);if(direct)clocks.set(log,direct);
  const number=blockNumber(log.blockNumber),hash=typeof log.blockHash==='string'&&/^0x[0-9a-f]{64}$/i.test(log.blockHash)?log.blockHash.toLowerCase():null;
  if(number===null||!hash)continue;
  const hit=tradeBlockClocks.get(chainId+':'+hash);if(hit?.number===number){clocks.set(log,hit.time);continue;}
  if(!missing.has(hash))missing.set(hash,{hash,number});
 }
 const blocks=[...missing.values()].sort((a,b)=>a.number>b.number?-1:a.number<b.number?1:0).slice(0,TRADE_CLOCK_BLOCKS);
 for(let at=0;at<blocks.length;at+=20){
  if(signal?.aborted)return clocks;
  const part=blocks.slice(at,at+20),result=await rpc(part.map((block,i)=>({jsonrpc:'2.0',id:i,
   method:'eth_getBlockByHash',params:[block.hash,true]}))).catch(()=>null);
  if(signal?.aborted)return clocks;
  for(const row of Array.isArray(result)?result:[]){
   const asked=part[row?.id],header=row?.result;if(!asked||typeof header?.hash!=='string'||header.hash.toLowerCase()!==asked.hash||blockNumber(header.number)!==asked.number)continue;
   const timestamp=eventTime(header.timestamp,now);if(!timestamp)continue;
   const wallets=new Map((header.transactions||[]).filter(tx=>tx?.hash&&tx?.from).map(tx=>[tx.hash.toLowerCase(),tx.from.toLowerCase()]));
   tradeBlockClocks.set(chainId+':'+asked.hash,{number:asked.number,time:timestamp,wallets});
   if(tradeBlockClocks.size>512)tradeBlockClocks.delete(tradeBlockClocks.keys().next().value);
  }
 }
 for(const log of logs){if(clocks.has(log)||log.removed===true)continue;const hit=typeof log.blockHash==='string'?tradeBlockClocks.get(chainId+':'+log.blockHash.toLowerCase()):null;if(hit?.number===blockNumber(log.blockNumber))clocks.set(log,hit.time);}
 return clocks;
}
const word=(hex,i)=>hex.slice(2+i*64,66+i*64),int128=w=>{const v=BigInt('0x'+w);return v>=1n<<255n?v-(1n<<256n):v;};
const units=(v,d)=>Number(v)/10**d;
export async function chainTrades({chainId,pool,token,quote,signal,fetcher=globalThis.fetch,windows=6,usd=null}) {
  chainId = String(chainId);
  if (!PROXY_CHAINS[chainId] || !/^0x[0-9a-f]{64}$/i.test(pool || '') ||
      !/^0x[0-9a-f]{40}$/i.test(token || '') || !/^0x[0-9a-f]{40}$/i.test(quote || '')) return null;
  const {chainById} = await import('./chains.ink-7af516aa-f39f5fa08dc7.mjs');
  const chain = chainById(chainId), manager = chain?.contracts?.manager;
  if (!manager) return null;
  const key = [chainId,pool.toLowerCase(),token.toLowerCase(),quote.toLowerCase()].join(':');
  let tape = tradeTapes.get(key);
  if (!tape) {
    tape = {head:null,wide:false,rows:[],pending:[],busy:null,correctedTimes:[]};
    tradeTapes.set(key,tape);
    if (tradeTapes.size > 32) tradeTapes.delete(tradeTapes.keys().next().value);
  }
  if (tape.busy) return tape.busy;
  const rpc = async body => {
    if (signal?.aborted || globalThis.document?.hidden) return null;
    const r = await fetcher('/api/rpc/'+chainId, {
      method:'POST',headers:{'content-type':'application/json','x-qhooks-read-purpose':'public-history'},body:JSON.stringify(body),signal,
    });
    return r.ok ? r.json() : null;
  };
  const read = async () => {
    try {
      const head = await rpc({jsonrpc:'2.0',id:0,method:'eth_blockNumber',params:[]});
      const latest = blockNumber(head?.result);
      if (latest === null) return null;
      const t = token.toLowerCase(), q = quote.toLowerCase(), native = BigInt(q) === 0n, tokenIs0 = BigInt(t) < BigInt(q);
      const quotes = [...(chain.simpleLaunchPairs?.quotes || []), ...(chain.simpleLaunchMulti?.quotes || [])];
      const stable = quotes.find(x => x[2]?.toLowerCase() === q && x[4] === 'stable');
      const configured = chain.quote?.address?.toLowerCase() === q ? chain.quote : null;
      const isStable = !!stable || !!configured && /^(USDC|USDT|USDG|DAI)$/.test(configured.symbol);
      const nativeQuote = !isStable && (native || chain.wrappedNative?.toLowerCase() === q);
      if (signal?.aborted || globalThis.document?.hidden) return null;
      const cold = !tape.wide, previous = tape.head;
      // Replace the last 12 blocks, including at an unchanged or lower head. Never append a verified vanished row.
      const top = previous !== null && latest > previous+9988n ? previous+9988n : latest;
      const span = (batch,i) => {
        const to = top-10000n*BigInt(batch*windows+i);
        const start = cold || previous === null ? to-9999n : (previous < latest ? previous : latest)-11n;
        const from = start > 0n ? start : 0n;
        return to < from ? null : {jsonrpc:'2.0',id:i+1,method:'eth_getLogs',
          params:[{address:manager,fromBlock:hexBlock(from),toBlock:hexBlock(to),topics:[SWAP,pool.toLowerCase()]}]};
      };
      const calls = [...Array(cold ? windows : 1)].map((_,i) => span(0,i)).filter(Boolean);
      calls.push({jsonrpc:'2.0',id:90,method:'eth_call',params:[{to:t,data:'0x313ce567'},'latest']});
      if (!native) calls.push({jsonrpc:'2.0',id:91,method:'eth_call',params:[{to:q,data:'0x313ce567'},'latest']});
      const complete = (asked,result) => Array.isArray(result) && asked.every(c => c.method !== 'eth_getLogs' ||
        Array.isArray(result.find(row => row.id === c.id)?.result));
      const out = await rpc(calls);
      if (!complete(calls,out)) return null;
      const by = new Map(out.map(x => [x.id,x]));
      const decimals = id => {
        const value = by.get(id)?.result;
        if (typeof value !== 'string' || !/^0x[0-9a-f]+$/i.test(value)) return null;
        const n = Number(BigInt(value));
        return Number.isInteger(n) && n >= 0 && n <= 36 ? n : null;
      };
      const td = decimals(90), qd = native ? 18 : decimals(91) ?? stable?.[3] ?? configured?.decimals ?? null;
      const swapsOf = list => list.filter(x => x.id >= 1 && x.id <= windows && Array.isArray(x.result)).flatMap(x => x.result);
      let logs = swapsOf(out), batches = 1;
      const ranges = calls.filter(c => c.method === 'eth_getLogs').map(c => c.params[0]);
      for (let batch = 1; cold && batch < 3 && logs.length < 50; batch++) {
        const part = [...Array(windows)].map((_,i) => span(batch,i)).filter(Boolean);
        const more = await rpc(part).catch(() => null);
        if (!complete(part,more)) return null;
        logs = logs.concat(swapsOf(more));
        ranges.push(...part.map(c => c.params[0]));
        batches++;
      }
      if (nativeQuote && usd == null) {
        try {
          const r = await fetcher('/api/funding/native-prices?symbols='+PROXY_CHAINS[chainId],{signal});
          usd = r.ok ? Number((await r.json()).prices?.[PROXY_CHAINS[chainId]]) || null : null;
        } catch { usd = null; }
      }
      const rate = isStable ? 1 : nativeQuote && Number.isFinite(usd) && usd > 0 ? usd : null;
      const covered = row => {
        const n = row.block == null ? blockNumber(row.blockNumber) : BigInt(row.block);
        return n !== null && ranges.some(r => n >= BigInt(r.fromBlock) && n <= BigInt(r.toBlock));
      };
      logs = [...tape.pending.filter(l => !covered(l) && blockNumber(l.blockNumber) <= latest), ...logs];
      const clocks = await tradeLogClocks(logs,{chainId,rpc,signal});
      if (signal?.aborted) return null;
      tape.pending = logs.filter(l => l.removed !== true && !clocks.has(l)).slice(-300);
      const rows = logs.filter(l => l.removed !== true).map(l => {
        const a0 = int128(word(l.data,0)), a1 = int128(word(l.data,1)), ta = tokenIs0 ? a0 : a1, qa = tokenIs0 ? a1 : a0;
        if (ta === 0n || qa === 0n) return null;
        const tokenAmt = td === null ? null : units(ta < 0n ? -ta : ta,td);
        const quoteAmt = qd === null ? null : units(qa < 0n ? -qa : qa,qd);
        const valueUsd = rate !== null && quoteAmt !== null ? quoteAmt*rate : null;
        const wallet = tradeBlockClocks.get(chainId+':'+l.blockHash?.toLowerCase())?.wallets.get(l.transactionHash?.toLowerCase()) || '';
        return {tx:l.transactionHash,index:tradeIndex(l),wallet,ts:clocks.get(l) ?? null,side:ta > 0n ? 'buy' : 'sell',
          block:Number(blockNumber(l.blockNumber)),blockHash:l.blockHash,transactionIndex:l.transactionIndex == null ? null : Number(l.transactionIndex),
          priceUsd:valueUsd !== null && tokenAmt > 0 ? valueUsd/tokenAmt : null,amountToken:tokenAmt,valueUsd};
      }).filter(r => r && Number.isFinite(r.ts));
      const canonical = new Map(logs.filter(l => l.removed !== true).map(l => [tradeIdentity({
        tx:l.transactionHash,logIndex:l.logIndex,
      }),l.blockHash]));
      const withdrawn = tape.rows.filter(r => r.block > Number(latest) ||
        covered(r) && canonical.get(tradeIdentity(r)) !== r.blockHash);
      tape.correctedTimes = [...new Set([...tape.correctedTimes,...withdrawn.map(r => r.ts)])].slice(-300);
      const retained = tape.rows.filter(r => !covered(r) && r.block <= Number(latest));
      const merged = new Map([...retained,...rows].map(row => [tradeIdentity(row),row]));
      tape.rows = [...merged.values()].sort((a,b) => b.ts-a.ts || b.block-a.block || b.index-a.index).slice(0,300);
      tape.head = top;
      tape.wide = true;
      const floor = Number(BigInt(ranges.at(-1).fromBlock));
      const fromBlock = tape.rows.length >= 300 ? Math.max(floor,Math.min(...tape.rows.map(r => r.block))+1) : floor;
      return {body:{trades:tape.rows,coverage:{scope:'onchain_recent_swaps',provider:'QHooks RPC',
        fromBlock,throughBlock:Number(top),headBlock:Number(latest),complete:!tape.pending.length,correctedTimes:tape.correctedTimes,
        windowBlocks:cold ? batches*windows*10000 : Number(top-BigInt(ranges[0].fromBlock))+1,
        timestampedLogs:clocks.size,unresolvedTimestamps:tape.pending.length}},observedAt:Date.now(),stale:!!tape.pending.length};
    } catch { return null; }
  };
  tape.busy = read();
  try { return await tape.busy; } finally { tape.busy = null; }
}
const hexBlock = n => '0x'+n.toString(16);

export async function loadExternalHistory({chainId,pool,tf,signal,fetcher=globalThis.fetch,token=null,quote=null,curve=null,onData=null,fallbackDelayMs=250}){
 // curves: the curve's own events. Graduated: the curve's history, then the pool's (read the usual way below).
 // four.meme-style curves (history 'pool') read the usual pool feeds, keyed by the curve's pool address set in its header.
 if(curve&&token&&curve.history!=='pool'){
  const cm=await import('./qx-curve-market.locks2-28d73770fe.mjs'),body=await cm.curveHistory({chainId,token,tf,signal,fetcher}),own=body?cm.curveHistoryData(body,chainId):null;
  if(curve.phase!=='pool'||!pool){if(own)return own;return {candles:[],trades:[],tradeCoverage:null,marketCoverage:{candles:'unavailable',trades:'unavailable'},historyFreshness:{candles:{available:false},trades:{available:false}}};}
  const after=await loadExternalHistory({chainId,pool,tf,signal,fetcher,token,quote});
  if(!own)return after;
  const candles=mergeSwapCandles(own.candles,after.candles||[]),trades=[...(after.trades||[]),...own.trades];
  const newest=(rows,field,scale)=>rows.reduce((last,row)=>Number.isFinite(row?.[field])&&row[field]>0&&row[field]*scale<=Date.now()+5000?Math.max(last,row[field]*scale):last,0)||null;
  const candleClock=(after.candles?.length?after:own).historyFreshness?.candles,tradeClock=(after.trades?.length?after:own).historyFreshness?.trades;
  return {...after,candles,trades,curveStats:null,marketCoverage:{candles:candles.length?'available':'unavailable',trades:trades.length?'available':'unavailable'},
   historyFreshness:{candles:{...candleClock,available:candles.length>0,lastEventAt:newest(candles,'time',1000)},trades:{...tradeClock,available:trades.length>0,lastEventAt:newest(trades.filter(t=>t.via!=='eth'),'ts',1000)}}};
 }
 async function read(kind,parentSignal=signal){
  if(!pool||SERVER_SKIP.has(String(chainId)))return null;
  const controller=new AbortController(),abort=()=>controller.abort();
  if(parentSignal?.aborted)controller.abort();else parentSignal?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,12000);
  try{
   const response=await fetcher(`/api/terminal/x/${kind}/${chainId}/${pool}`+(kind==='candles'?'?tf='+tf:''),{cache:'no-store',signal:controller.signal});
   if(!response.ok)return null;const body=await response.json();if(!Array.isArray(body?.[kind]))return null;
   return {body,sameOrigin:true,observedAt:time(Number(response.headers.get('x-qhooks-observed-at')))||time(body.observedAt),stale:response.headers.get('x-qhooks-stale')==='1'||body.stale===true};
  }catch{return null;}finally{clearTimeout(timer);parentSignal?.removeEventListener('abort',abort);}
 }
 // Quick server responses win without another provider call. When they stall,
 // existing fallback paths start after a short grace; each panel can paint alone.
 let pollFailed=false;
 const candleFallback=async fallbackSignal=>{pollFailed=true;try{
   const {loadBars}=await import('./qx-candles.mjs'),got=await loadBars({chainId,pool,token,quote,tf,signal:fallbackSignal,fetcher});
   return got?.bars?.length?{body:{candles:got.bars,source:got.source,unit:got.unit},sameOrigin:got.origin==='server',observedAt:got.observedAt||null,stale:!!got.stale||!got.observedAt}:null;}catch{return null;}};
 const tradeFallback=async fallbackSignal=>{
   pollFailed=true;
   // A fresh per-visitor public tape avoids an RPC scan and its shared-provider budget.
   const publicTape=await browserTrades({chainId,pool,signal:fallbackSignal,fetcher});
   if(publicTape?.body?.trades?.length&&!publicTape.stale)return publicTape;
   const own=PROXY_CHAINS[String(chainId)]?await chainTrades({chainId,pool,token,quote,signal:fallbackSignal,fetcher}):null;
   return own && !own.stale ? own : publicTape || own;
 };
 const panel=(kind,fallback)=>{
   let retained=null;
   return readHistoryPanel({primary:async s=>{const value=await read(kind,s);if(kind==='trades'&&value&&freshnessState(value).stale){retained={...value,stale:true};return null;}return value;},fallback,signal,delayMs:fallbackDelayMs,
     useful:value=>Array.isArray(value?.body?.[kind])&&(kind==='trades'?!value.stale||value.body[kind].length>0:value.body[kind].length>0)}).then(value=>value||retained);
 };
 const notify=patch=>{if(typeof onData==='function'&&!signal?.aborted)onData(patch);};
 const cP=panel('candles',candleFallback).then(c=>{if(c){const h=historyData(c,null,chainId,tf);notify({candles:h.candles,serverCandles:h.serverCandles,marketCoverage:{candles:h.marketCoverage.candles},historyFreshness:{candles:h.historyFreshness.candles}});}return c;});
 const tP=panel('trades',tradeFallback).then(t=>{if(t){const h=historyData(null,t,chainId,tf);notify({trades:h.trades,tradeCoverage:h.tradeCoverage,marketCoverage:{trades:h.marketCoverage.trades},historyFreshness:{trades:h.historyFreshness.trades}});}return t;});
 const [c,t]=await Promise.all([cP,tP]);
 if(signal?.aborted)throw signal.reason||new DOMException('Aborted','AbortError');
 return {...historyData(c,t,chainId,tf),pollFailed:pollFailed||!c||!t||!!c.stale||!!t.stale};
}
function historyData(c,t,chainId,tf){
 const rawTrades=t?.body.trades||[];
 const indexed=swapCandles(rawTrades.map(x=>({ts:Math.floor(x.ts/1000),price:x.priceUsd,quote:x.valueUsd,
  block:x.block,idx:tradeIndex(x)})),tf);
 const corrected = new Set((t?.body.coverage?.correctedTimes || []).map(ts => Math.floor(ts/1000/tf)*tf));
 const candles=mergeSwapCandles(indexed,(c?.body?.candles||[]).filter(bar => !corrected.has(bar.time))),deep=candles.length>0;
 const newest=values=>values.filter(v=>Number.isFinite(v)&&v>0).reduce((a,b)=>Math.max(a,b),0)||null;
 // ux-tradingview: bars our own server routes answered (never browser/third-party reads), for the licensed chart.
 return {candles,
  serverCandles:c?.sameOrigin&&Array.isArray(c.body?.candles)?c.body.candles.filter(bar=>!corrected.has(bar.time)):null,
  tradeCoverage:t?.body.coverage||null,
  trades:rawTrades.map(x=>({id:tradeIdentity(x),logIndex:tradeIndex(x),block:x.block,blockHash:x.blockHash,
    ts:Math.floor(x.ts/1000),buy:x.side==='buy',price:x.priceUsd,token:x.amountToken,quote:x.valueUsd,
    trader:chainId==='solana'?(x.wallet||''):(x.wallet||'').toLowerCase(),tx:x.tx,pool:0})),
  marketCoverage:{candles:deep?'available':!c?'provider':'unavailable',trades:t?'available':'unavailable'},
  historyFreshness:{candles:{available:deep,observedAt:(c?c.observedAt:t?.observedAt)||null,stale:c?!!c.stale||!c.observedAt:!!t?.stale||!!t&&!t.observedAt,lastEventAt:newest(candles.map(x=>x.time*1000))},trades:{available:!!t,observedAt:t?.observedAt||null,stale:!!t?.stale,lastEventAt:newest(rawTrades.map(x=>x.ts))}}};
}

// One completed round at a time; a background tab has no timer and cancels its pending reads.
export function startLegacyPoll({read,initial=true,signal,visible=()=>!document.hidden,events=document,
 setTimer=setTimeout,clearTimer=clearTimeout,readTimeoutMs=10000}){
 let timer=null,busy=false,stopped=false,failures=0,controller=null,again=false;
 const schedule=ok=>{
  failures=ok?0:failures+1;
  if(!stopped&&visible())timer=setTimer(round,15000*2**Math.min(3,Math.max(0,failures-1)));
 };
 const round=async()=>{
  if(stopped||!visible())return;
  if(busy){again=true;return;}
  busy=true;controller=new AbortController();
  let ok=false,deadline;
  const current = controller;
  const expired = new Promise(resolve => {
   current.signal.addEventListener('abort', () => resolve(false), {once: true});
   deadline = setTimer(() => current.abort(), readTimeoutMs);
  });
  try {
   ok = await Promise.race([Promise.resolve().then(() => read(current.signal)), expired]);
  } catch {} finally {
   clearTimer(deadline);
   busy=false;controller=null;
   if(again){again=false;void round();}else schedule(ok);
  }
 };
 const visibility=()=>{
  clearTimer(timer);timer=null;
  if(!visible()){again=false;controller?.abort();}else void round();
 };
 const stop=()=>{stopped=true;clearTimer(timer);controller?.abort();events.removeEventListener('visibilitychange',visibility);};
 if(signal?.aborted)return stop;
 signal?.addEventListener('abort',stop,{once:true});events.addEventListener('visibilitychange',visibility);
 // Header cadence starts independently of any initial history promise.
 void Promise.resolve(initial).catch(() => false);
 schedule(true);
 return stop;
}

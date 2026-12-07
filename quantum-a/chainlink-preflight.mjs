import {keccak} from '/lab-deploy-core.mjs';
import {address} from './configuration.mjs';
const ZERO_ADDRESS='0x'+'0'.repeat(40),ZERO_HASH='0x'+'0'.repeat(64);
const DECIMALS='0x313ce567',AGGREGATOR='0x245a7bfc',LATEST_ROUND='0xfeaf968c';
const ensure=(ok,message)=>{if(!ok)throw new TypeError(message);};
function dataWord(result){ensure(result?.status==='value'&&typeof result.data==='string'&&/^0x[0-9a-f]{64}$/i.test(result.data),'The contract read did not return one complete word');return result.data.toLowerCase();}
async function code(transport,target){const data=await transport.getCode(target);ensure(typeof data==='string'&&/^0x(?:[0-9a-f]{2})+$/i.test(data),'Contract code is unavailable');return data.toLowerCase();}
/** call() returns {status:'value',data}, {status:'revert'}, or {status:'failed'}.
 * Transport failure must never be converted into a claim that a proxy has no aggregator. */
export async function inspectChainlinkFeed(transport,target,{now,maximumAge}={}){
 target=address(target);ensure(target!==ZERO_ADDRESS,'Choose a feed contract');const runtimeHash=keccak(await code(transport,target));
 const d=BigInt(dataWord(await transport.call(target,DECIMALS)));ensure(d<=18n,'This ratio adapter supports feed decimals up to18; use a compatible custom source for other profiles');
 const probe=await transport.call(target,AGGREGATOR);let aggregator=ZERO_ADDRESS,aggregatorRuntimeHash=ZERO_HASH;
 if(probe?.status==='value'){
  const raw=dataWord(probe);ensure(/^0x0{24}/.test(raw),'The aggregator address is malformed');aggregator='0x'+raw.slice(-40);ensure(aggregator!==ZERO_ADDRESS,'The proxy has no aggregator');aggregatorRuntimeHash=keccak(await code(transport,aggregator));
 }else ensure(probe?.status==='revert','Proxy identity could not be read; retry before building');
 let round=null;
 if(now!==undefined||maximumAge!==undefined){
  ensure(now!==undefined&&maximumAge!==undefined,'Read the network time and maximum age before checking this feed');
  const result=await transport.call(target,LATEST_ROUND);ensure(result?.status==='value'&&typeof result.data==='string'&&/^0x[0-9a-f]{320}$/i.test(result.data),'The price round is unavailable or malformed');
  const [id,answer,started,updated,answered]=result.data.slice(2).match(/.{64}/g).map(x=>BigInt('0x'+x)),clock=BigInt(now),age=BigInt(maximumAge);
  ensure(id>0n&&id<(1n<<80n)&&answered<(1n<<80n)&&answer>0n&&answer<(1n<<255n)&&started>0n&&updated>0n&&started<=updated&&updated<=clock&&clock-updated<=age&&answered>=id,'The price round is incomplete, stale or in the future');
  round=Object.freeze({roundId:id.toString(),answer:answer.toString(),startedAt:started.toString(),updatedAt:updated.toString(),answeredInRound:answered.toString()});
 }
 return Object.freeze({feed:target,runtimeHash,aggregator,aggregatorRuntimeHash,decimals:d.toString(),round});
}
export async function inspectRatioTokenDecimals(transport,target){
 target=address(target);if(target===ZERO_ADDRESS)return'18';await code(transport,target);const d=BigInt(dataWord(await transport.call(target,DECIMALS)));
 ensure(d<=18n,'This ratio adapter supports token decimals up to18; choose a custom source for this asset');return d.toString();
}
export function feedConfiguration(index,pin){
 ensure(index===0||index===1,'Unknown feed slot');const prefix='feed'+index;
 return {[prefix]:pin.feed,[prefix+'Codehash']:pin.runtimeHash,[prefix+'Aggregator']:pin.aggregator,[prefix+'AggregatorCodehash']:pin.aggregatorRuntimeHash,[prefix+'Decimals']:pin.decimals};
}
export function ratioStartingPrice(feed0,feed1,tokenDecimals0,tokenDecimals1){
 ensure(feed0.round&&feed1.round,'Read both complete price rounds before choosing a starting price');
 const d0=BigInt(feed0.decimals),d1=BigInt(feed1.decimals),t0=BigInt(tokenDecimals0),t1=BigInt(tokenDecimals1),a=BigInt(feed0.round.answer),b=BigInt(feed1.round.answer);
 ensure(a>0n&&b>0n&&[d0,d1,t0,t1].every(x=>x>=0n&&x<=18n),'Unsupported ratio decimal profile');
 const shift=d1+t1-d0-t0,Q96=1n<<96n;
 const scale=10n**(shift>=0n?shift:-shift),denominator=shift>=0n?b:b*scale;
 ensure(denominator<(1n<<256n),'The normalized reference exceeds this adapter’s arithmetic range');
 const priceX96=shift>=0n?a*Q96*scale/denominator:a*Q96/denominator;
 ensure(priceX96>0n&&priceX96<(1n<<256n),'The reference price is not representable');
 const n=priceX96*Q96;let x=n,y=(x+1n)>>1n;while(y<x){x=y;y=(x+n/x)>>1n;}
 ensure(x>4295128739n&&x<1461446703485210103287273052203988822378723970342n,'The reference price is outside the pool’s supported range');
 return Object.freeze({priceX96:priceX96.toString(),sqrtPriceX96:x.toString(),observedAt:(BigInt(feed0.round.updatedAt)<BigInt(feed1.round.updatedAt)?feed0.round.updatedAt:feed1.round.updatedAt),observations:1});
}

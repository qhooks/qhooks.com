import { thinPool } from './qx-pool-depth.mjs';
import {solWallet} from './qx-solana-identity.mjs';
import {priceState,QHOOKS_PRICE_IDENTITY,isQhooksPriceAsset} from './qx-price-state.mjs';
export const TOKEN_ALERT_TYPES=Object.freeze(['above','below','move_up','move_down','volume','graduation']);
export function tokenAlertAsset(chainId,token){const chain=String(chainId||'');if(chain==='solana')return solWallet(token)?{chainId:chain,token,key:chain+':'+token}:null;return /^\d{1,10}$/.test(chain)&&/^0x[\da-f]{40}$/i.test(token||'')?{chainId:chain,token:token.toLowerCase(),key:chain+':'+token.toLowerCase()}:null;}
export function tokenAlertRule(value){if(!TOKEN_ALERT_TYPES.includes(value?.type)||typeof value.push!=='boolean'||typeof value.telegram!=='boolean'||!value.push&&!value.telegram)return null;const threshold=value.type==='graduation'?null:value.threshold;if(value.type!=='graduation'&&(typeof threshold!=='number'||!Number.isFinite(threshold)||threshold<=0||threshold>1e15))return null;if(['move_up','move_down'].includes(value.type)&&(threshold>100000||value.type==='move_down'&&threshold>=100))return null;if(value.type==='volume'&&(threshold<1.1||threshold>1000))return null;return {type:value.type,threshold,push:value.push,telegram:value.telegram};}
export function freshAlertObservation(value, now = Date.now()) {
  if (!value || value.stale === true || value.refreshing === true || priceState(value.at, now).refreshing) return null;
  const thin = thinPool(value);
  return {
    ...value,
    price: !thin && Number.isFinite(value.price) && value.price > 0 ? value.price : null,
    volume: !thin && Number.isFinite(value.volume) && value.volume >= 0 ? value.volume : null,
    phase: ['curve', 'graduating', 'pool'].includes(value.phase) ? value.phase : null
  };
}
export function evaluateTokenAlert(rule,observation,now=Date.now()){
 const o=freshAlertObservation(observation,now);if(!o||o.at<rule.created_at||o.at<=(rule.last_at||0))return {waiting:true};
 const reference=rule.reference||null,type=rule.type;
 if(type==='graduation')return {reference:reference?.phase?reference:o.phase?{phase:o.phase}:null,hit:!!reference&&['curve','graduating'].includes(reference.phase)&&o.phase==='pool',at:o.at};
 if(['above','below'].includes(type))return {hit:o.price!==null&&(type==='above'?o.price>=rule.threshold:o.price<=rule.threshold),at:o.at};
 if(type==='volume'){if(!reference?.volume)return {reference:o.volume>0?{volume:o.volume}:null,hit:false,at:o.at};return {hit:o.volume!==null&&o.volume>=reference.volume*rule.threshold,at:o.at};}
 if(!reference?.price)return {reference:o.price?{price:o.price}:null,hit:false,at:o.at};
 return {hit:o.price!==null&&(type==='move_up'?o.price>=reference.price*(1+rule.threshold/100):o.price<=reference.price*(1-rule.threshold/100)),at:o.at};
}
export function alertDescription(rule){const n=Number(rule.threshold).toLocaleString('en-US',{maximumSignificantDigits:8});return rule.type==='above'?'Price above $'+n:rule.type==='below'?'Price below $'+n:rule.type==='move_up'?'Price +'+n+'% from reference':rule.type==='move_down'?'Price −'+n+'% from reference':rule.type==='volume'?'24h volume ≥ '+n+'× reference':'Graduation to a pool';}
export function observationFromResponse(path,body,now=Date.now()){
 const own=/^\/api\/terminal\/market\/(\d+)\/(0x[\da-f]{40})$/i.exec(path),ext=/^\/api\/terminal\/x\/token\/(\d+|solana)\/([^/]+)$/i.exec(path),curve=/^\/api\/curve\/(\d+|solana)\/([^/]+)$/.exec(path);let a,o;
 if(own){a=tokenAlertAsset(own[1],body?.meta?.token);if(String(body?.meta?.chainId)!==own[1]||body.stale||body.summary?.pricesRefreshing)return null;const at=body.priceAt??body.summary?.priceAt??body.observedAt,quoteAt=body.nativeQuote?.observedAt,main=body.meta?.pools?.find(p=>p.main===true||p.label==='launch');let price=body.summary?.priceUsd;
  if(isQhooksPriceAsset(a?.chainId,a?.token)){if(body.summary?.priceSource==='qhooks-main-pool'&&body.summary?.pricePoolId===QHOOKS_PRICE_IDENTITY.poolId)price=body.summary.priceUsd;else{if((main?.id||main?.poolId)?.toLowerCase()!==QHOOKS_PRICE_IDENTITY.poolId||body.tradeCoverage?.complete!==true||priceState(quoteAt,now).refreshing)return null;price=body.summary?.price*body.nativeQuote?.usd;}}
  const stable=/^(USD|USDG|USDC|USDT|DAI)$/i.test(body.meta?.quoteSymbol||'');if(price==null&&stable)price=body.summary?.price;if(!stable&&body.nativeQuote&&priceState(quoteAt,now).refreshing)return null;
  o={at:body.nativeQuote?Math.min(at||0,quoteAt||0):at,price,volume:body.summary?.volume24Usd??(stable?body.summary?.volume24:null),phase:null,source:'QHooks indexed market',symbol:body.meta?.symbol};
 }else if(ext){a=tokenAlertAsset(ext[1],ext[2]);if(body?.address!==a?.token||String(body?.chainId)!==ext[1])return null;if(isQhooksPriceAsset(a.chainId,a.token)&&(body.priceSource!=='qhooks-main-pool'||body.pricePoolId!==QHOOKS_PRICE_IDENTITY.poolId))return null;o={at:body.priceAt??body.observedAt,price:body.priceUsd,volume:body.volume24Usd,phase:body.curve?.phase||null,stale:body.stale,refreshing:body.refreshing||body.pricesRefreshing,source:'Received market update',symbol:body.symbol};
 }else if(curve){a=tokenAlertAsset(curve[1],curve[2]);if(body?.token!==a?.token||String(body?.chainId)!==curve[1]||isQhooksPriceAsset(a?.chainId,a?.token))return null;o={at:body.observedAt,phase:body.phase,price:null,volume:null,source:'Received curve update',symbol:body.symbol};}
 // Keep the observation clock and graduation so an older price cannot take its place.
 if (o && (thinPool(body) || thinPool(body?.summary))) {
   o.price = null;
   o.volume = null;
 }
 const fresh=a&&freshAlertObservation(o,now);return fresh?{...a,...fresh,symbol:String(fresh.symbol||'TOKEN').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,'').slice(0,24)}:null;
}

import {MIN_LOCK_NOTICE,LOCK_ACCOUNTING} from './qlocks-honest-core.locks-4861d99965.locks2-877563ee2d.mjs';
export async function readLockIndex(chain,token,{cursor=0,limit=50,fetchImpl=globalThis.fetch,signal}={}){
 if(!/^(4663|8453|1|42161|56|99901)$/.test(String(chain))||!/^0x[0-9a-f]{40}$/i.test(token))throw Error('Lock index is unavailable on this chain.');
 const r=await fetchImpl('/api/qlocks/'+chain+'/'+token.toLowerCase()+'?cursor='+cursor+'&limit='+limit,{cache:'no-store',signal:signal||AbortSignal.timeout(10000)});const b=await r.json();if(!r.ok||b.version!==1||b.kind!=='qlocks-index'||b.chainId!==String(chain)||b.token!==token.toLowerCase()||b.minimumNotice!==MIN_LOCK_NOTICE||!Array.isArray(b.rows))throw Error('Lock index is refreshing. Retry shortly.');
 if(b.state==='ready'&&(b.summary?.accounting!==LOCK_ACCOUNTING||b.summary.complete!==true||!['locked','released','held','withdrawn'].every(k=>typeof b.summary[k]==='string'&&/^(0|[1-9]\d*)$/.test(b.summary[k]))))throw Error('Lock amounts are refreshing. Retry shortly.');
 return b;
}
export function indexedLockRow(l){return {...l,id:BigInt(l.id),total:BigInt(l.total),claimed:BigInt(l.claimed),announced:BigInt(l.announced),readyAt:Number(l.readyAt),start:Number(l.start),cliff:Number(l.cliff),span:Number(l.span),duration:Number(l.span),notice:Number(l.notice),v1:l.version===1};}

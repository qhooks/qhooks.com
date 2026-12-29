// The five published QHOOKS locks use the same paged event index as token pages.
// No unbounded summary()/locksOf() call, even when someone adds dust locks.
import {TARGET,accountingSnapshot} from './qx-lock-accounting-core.mjs';
import {readLockIndex} from './qx-qlocks-index-read.locks-b29aea3050.locks2-c2430af424.mjs';
const word=n=>'0x'+BigInt(n).toString(16).padStart(64,'0');
export function createLockAccountingRead({fetchImpl=globalThis.fetch,now=Date.now}={}){
 let flight=null;
 async function load(){const proof=await readLockIndex(TARGET.chainId,TARGET.token,{fetchImpl});if(proof.state!=='ready'||!proof.blockHash||!proof.custodyByLocker)throw Error('Current lock amounts are refreshing.');
  const sum=proof.byLocker?.[TARGET.contract];if(!sum?.complete)throw Error('Original QLocks index is refreshing.');
  const rows=proof.rows.filter(r=>r.locker===TARGET.contract&&TARGET.ids.includes(Number(r.id)));if(rows.length!==5)throw Error('The five published locks are not in this page.');
  const tag='0x'+BigInt(proof.throughBlock).toString(16),data={chainId:TARGET.chainId,contract:TARGET.contract,token:TARGET.token,readAt:now(),block:{number:String(proof.throughBlock),tag,hash:proof.blockHash,timestamp:proof.observedAt,statePin:'event-index + per-id reads'},rows:rows.map(r=>({id:Number(r.id),blockTag:tag,get:r.raw,vested:word(r.vested)})),summary:{blockTag:tag,locked:sum.held,unlocked:sum.released,announced:sum.announced,nextReady:sum.nextReady,locks:String(sum.count)},balance:{blockTag:tag,amount:proof.custodyByLocker[TARGET.contract]}};
  accountingSnapshot(data);return data;
 }
 return {read(){return flight||=(load().finally(()=>{flight=null;}));}};
}

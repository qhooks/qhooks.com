export const ORDERS_SAFETY_PAUSED='Orders on this chain are paused for a safety upgrade';
export const CANCELLED_HERE='Cancelled here; revoke on-chain to make it final';
export const V3_CHAINS=Object.freeze(['4663','8453','56']);
export const DEFAULT_STOP_SLIP_BPS=300,MAX_STOP_SLIP_BPS=2000;
export const isSafeOrder=(chain,order)=>V3_CHAINS.includes(String(chain))&&String(order?.filler||'').toLowerCase()==='0x9f57ea4801259f12ad68564615a7ddf5a1c820e5'&&typeof order?.upToBalance==='boolean';
export function requireSafeOrder(chain,order){if(!isSafeOrder(chain,order))throw Object.assign(Error(ORDERS_SAFETY_PAUSED),{code:'orders_safety_paused',status:409});return order;}
export function floorWithinTrigger(order,key){
 if(BigInt(order.triggerSqrtPriceX96||0)===0n)return true;
 if(!key||![key.currency0,key.currency1].includes(order.tokenIn)||![key.currency0,key.currency1].includes(order.tokenOut))return false;
 const s=BigInt(order.triggerSqrtPriceX96),q=1n<<192n,scale=10n**36n;
 const num=key.currency0===order.tokenIn?s*s*scale:q*scale,den=key.currency0===order.tokenIn?q:s*s;
 return num>0n&&den>0n&&BigInt(order.minOutPerIn)*10000n*den>=num*8000n;
}
export function nonceRevocations(rows,owner,chain){
 if(!Array.isArray(rows)||rows.length>256||!/^0x[0-9a-f]{40}$/i.test(owner||''))throw Error('Refresh the listed orders before revoking.');
 const words=new Map();for(const r of rows){const o=r?.order;if(String(r.chainId)!==String(chain)||String(o?.trader).toLowerCase()!==owner.toLowerCase()||!/^\d{1,78}$/.test(String(o?.nonce)))throw Error('These orders do not match this wallet and chain.');const n=BigInt(o.nonce);if(n>=(1n<<256n))throw Error('This order nonce is invalid.');const word=n>>8n;words.set(word,(words.get(word)||0n)|(1n<<(n&255n)));}
 return[...words].map(([word,mask])=>({word:String(word),mask:String(mask),to:'0x000000000022d473030f116ddee9f6b43ac78ba3',data:'0x3ff9dcb1'+word.toString(16).padStart(64,'0')+mask.toString(16).padStart(64,'0'),value:'0',kind:'cancel'}));
}
export function nonceWasRevoked(row,owner,storage){try{return storage?.getItem('qhooks.order-revoked.v1:'+owner.toLowerCase()+':'+row.chainId+':'+row.order.nonce)==='1';}catch{return false;}}
export async function revokeKnownOrders({rows,owner,chain,storage,bitmap,receipt,send,assert=()=>{}}){
 const transactions=nonceRevocations(rows,owner,chain),hashes=[];if(!storage?.getItem||!storage?.setItem||!storage?.removeItem)throw Error('Order recovery storage is unavailable. Retry before signing.');
 for(const tx of transactions){
  await assert();const key='qhooks.order-revoke.pending.v1:'+owner.toLowerCase()+':'+chain+':'+tx.word;let prior;try{prior=JSON.parse(storage.getItem(key)||'null');}catch{throw Error('Check wallet activity before retrying this revocation.');}
  if(prior){
   if(!/^\d{1,78}$/.test(String(prior.mask))||BigInt(prior.mask)>=(1n<<256n)||BigInt(prior.mask)===0n)throw Error('Check wallet activity before retrying this revocation.');
   const mask=BigInt(prior.mask),bits=BigInt(await bitmap(tx.word));await assert();
   if((bits&mask)!==mask){
    if(!/^0x[0-9a-f]{64}$/i.test(prior.hash||''))throw Object.assign(Error('The previous wallet request is unresolved. Check wallet activity before retrying.'),{mayHaveSubmitted:true});
    const rc=await receipt(prior.hash);await assert();if(rc?.status==='0x0'){storage.removeItem(key);throw Error('The revocation reverted. Review it again.');}
    throw Object.assign(Error('Still confirming. Check wallet activity before retrying.'),{mayHaveSubmitted:true});
   }
   if(prior.hash)hashes.push(prior.hash);storage.removeItem(key);
  }
  const mask=BigInt(tx.mask),bits=BigInt(await bitmap(tx.word));await assert();if((bits&mask)===mask)continue;
  const intent={mask:tx.mask,hash:null};const save=v=>{const text=JSON.stringify(v);storage.setItem(key,text);if(storage.getItem(key)!==text)throw Error('Order recovery storage is unavailable. Retry before signing.');};save(intent);
  try{await send(tx,hash=>{if(!/^0x[0-9a-f]{64}$/i.test(hash||''))throw Error('The wallet response is unresolved.');intent.hash=hash;save(intent);});}
  catch(error){if(error?.code===4001||/user rejected|user denied|cancelled in.*wallet/i.test(error?.message||''))storage.removeItem(key);throw error;}
  await assert();if((BigInt(await bitmap(tx.word))&mask)!==mask)throw Object.assign(Error('Still confirming. Check wallet activity before retrying.'),{mayHaveSubmitted:true});
  storage.removeItem(key);if(intent.hash)hashes.push(intent.hash);
 }
 return hashes;
}

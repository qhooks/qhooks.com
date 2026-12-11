import {round2Chain,launchKind} from './qx-round-core.mjs';
// Qualified with unsigned real factory calls at 30000 and 50000 ppm; no network here.
export const POOL_FEE_FACTORIES=Object.freeze({'99901':'0xc7faaf2e1b01e5e2cae4f967a020b49b290ca0cc','4663':'0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc','8453':'0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc','42161':'0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc','56':'0x34ac8c4e6ca3d5b70a5321b648d0db9451c060cc','143':'0x0f73962ed759b0abdb92cbecbc3ef2bf462a20cc'});
export const POOL_FEES=Object.freeze([10000,20000,30000,40000,50000]);
export function poolFees(chainId,{factory=null,capped=false,round2=false}={}){if(!capped&&round2&&round2Chain(chainId)&&launchKind(chainId,factory,2).known)return POOL_FEES;return !capped&&POOL_FEE_FACTORIES[String(chainId)]&&(!factory||String(factory).toLowerCase()===POOL_FEE_FACTORIES[String(chainId)])?POOL_FEES:[10000];}
export function checkedPoolFee(value,chainId,options){const n=Number(value??10000);if(!poolFees(chainId,options).includes(n))throw new TypeError('Choose an available pool fee.');return String(n);}
const selected=new Map(),key=id=>'qhooks:create:pool-fee:v1:'+id;
export function quickPoolFee(chainId,options){const id=String(chainId);if(!selected.has(id)){let fee=10000;try{const v=Number(localStorage.getItem(key(id)));if(POOL_FEES.includes(v))fee=v;}catch{}selected.set(id,fee);}return poolFees(id,options).includes(selected.get(id))?selected.get(id):10000;}
export function renderQuickPoolFee({chainId,factory,busy=false,capped=false,round2=false,onChange=()=>{},document:doc=globalThis.document}={}){
 const opts={factory,capped,round2},fees=poolFees(chainId,opts),value=quickPoolFee(chainId,opts),sol=String(chainId)==='solana';
 const make=(id,label)=>{let n=doc.getElementById(id);if(!n){n=doc.createElement('select');n.id=id;n.setAttribute('aria-label',label);n.className='qxc-input';}return n;};
 const paint=n=>{const sig=fees.join(',');if(n.dataset.fees!==sig){n.replaceChildren(...fees.map(v=>{const o=doc.createElement('option');o.value=String(v);o.textContent=v/10000+'%';return o;}));n.dataset.fees=sig;}n.value=String(value);n.disabled=busy||fees.length===1;n.onchange=()=>{if(busy)return;const fee=Number(checkedPoolFee(n.value,chainId,opts));selected.set(String(chainId),fee);try{localStorage.setItem(key(chainId),String(fee));}catch{}onChange();};};
 const host=doc.querySelector('#cr5-customize .cr5-customize-body');if(host){let row=doc.getElementById('qq-pool-fee-row');if(!row){row=doc.createElement('label');row.id='qq-pool-fee-row';row.className='cr-field';const text=doc.createElement('span');text.textContent='Pool fee';const select=make('qq-pool-fee','Pool fee');row.append(text,select);const anchor=host.querySelector('.cr5-sol-chain');if(anchor)anchor.after(row);else host.append(row);}row.hidden=sol;paint(row.querySelector('select'));}
 const facts=doc.querySelector('#qq-model-preview .qq-model-facts');if(facts){const dd=[...facts.querySelectorAll('div')].find(n=>n.querySelector('dt')?.textContent==='Pool fee')?.querySelector('dd');if(dd){const n=make('qq-preview-pool-fee','Pool fee in preview');paint(n);dd.replaceChildren(n);}}
 return value;
}

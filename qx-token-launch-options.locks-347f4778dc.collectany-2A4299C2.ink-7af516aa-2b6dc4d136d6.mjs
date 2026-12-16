// Dormant until the reviewed contracts are deployed. These are build-time constants, never runtime env reads.
import {keccak_256} from './full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
import {DIVIDEND_LAUNCHER} from './qx-dividends.mjs';
import {LAUNCH_SUITE_ADDRESS} from './qx-launch-suite.locks-b289c4a0b8.collectany-F31BD436.ink-7af516aa-10ecd476fd16.mjs';
// Browser-only fallback reader. A non-literal path keeps the Worker bundle from pulling it in: qx-simple-collect.mjs uses
// absolute browser imports (/chains.mjs, /full-launch/...) that only resolve on the site (OPTSITE2 Worker-build fix, 2026-12-02).
const SIMPLE_COLLECT_MODULE='/qx-simple-collect.collectany-2041B99C.ink-7af516aa-a96d11d85011.mjs';
export const ARB_RECAPTURE_EXECUTOR = '0x21603040d5F40FbCf41F536E7ebfCb5006A96c0b';
// Recapture arbitrage is not offered on the site while the QHooks keeper is send-off (main review, 2026-12-02): no option,
// no disclosure line, no buy-wall step, and prepare refuses recapture. The contract support and the executor stay for later.
export let RECAPTURE_OFFERED = false;
// Tests of the dormant recapture mechanics switch it on; nothing on the site calls this.
export const __setRecaptureOfferedForTests = value => { RECAPTURE_OFFERED = value === true; };
export const RECAPTURE_OFF_MESSAGE = 'Arb recapture isn\u2019t available yet.';
export const TEAM_SPLIT_IMPL = '0x1730A88cEcA4462437a769110Ca4b1C28DCB5e90';
export const FLOOR_MAKER = '0x62e58B746C1de65448DBE8B6244D5B7a64A24A1D';
export const ZERO = '0x'+'0'.repeat(40);
export const COPY = Object.freeze({
 arbTitle:'Recapture arbitrage',
 arbSub:"When your token trades in more than one pool, the QHooks keeper closes price gaps and adds 90% of the profit to your token's buy wall. Robinhood Chain.",
 arbLine:"Arb recapture: on. When this token trades in more than one pool, the QHooks keeper closes price gaps: 90% of the profit goes to this token's buy wall, 10% pays the keeper.",
 teamTitle:'Share creator fees with your team',
 teamSub:"Up to 10 wallets with a % each, plus an optional treasury. Each wallet claims its share as fees come in. Set at launch and can't be changed later."
});
export const lc=v=>String(v||'').toLowerCase();
export const hash=v=>'0x'+Array.from(keccak_256(v),b=>b.toString(16).padStart(2,'0')).join('');
export const signature=s=>hash(new TextEncoder().encode(s));
export const selector=s=>signature(s).slice(0,10);
export const address=a=>{if(!/^0x[0-9a-f]{40}$/i.test(a||''))throw Error('Invalid address');return lc(a);};
export const word=v=>{const n=BigInt(v);if(n<0n||n>=1n<<256n)throw Error('Invalid word');return n.toString(16).padStart(64,'0');};
export const words=h=>{if(!/^0x(?:[0-9a-f]{64})+$/i.test(h||''))throw Error('Invalid ABI answer');return h.slice(2).match(/.{64}/g).map(v=>BigInt('0x'+v));};
export const asAddress=n=>{if(n<0n||n>>160n)throw Error('Invalid ABI address');return '0x'+n.toString(16).padStart(40,'0');};
export const enabled=(chain,executor=ARB_RECAPTURE_EXECUTOR,offered=RECAPTURE_OFFERED)=>offered===true&&String(chain)==='4663'&&!!executor;
export const optionsOn=()=>!!(ARB_RECAPTURE_EXECUTOR||TEAM_SPLIT_IMPL);
export const cloneCode=impl=>'0x363d3d373d3d3d363d73'+address(impl).slice(2)+'5af43d82803e903d91602b57fd5bf3';
export const codeHash=code=>{if(!/^0x(?:[a-f0-9]{2})*$/i.test(code||''))throw Error('Invalid code');return hash(Uint8Array.from(code.slice(2).match(/../g)||[],v=>parseInt(v,16)));};
export const isTeamCode=(code,impl=TEAM_SPLIT_IMPL)=>!!impl&&/^0x(?:[a-f0-9]{2})+$/i.test(code||'')&&codeHash(code)===codeHash(cloneCode(impl));
export function floorCall(factory,id,method='make') {
 if(!/^0x[a-f0-9]{64}$/i.test(id||''))throw Error('Invalid pool id');
 return {to:FLOOR_MAKER,data:selector(method+'(address,bytes32,address,uint16,int24,int24)')+word(address(factory))+id.slice(2)+word(ZERO)+word(10000)+word(2000)+word(2000),value:'0x0'};
}
// One canonical configuration is shared by launch, disclosure and event indexing.
export async function canonicalFloorState(factory,id,rpc,block='latest') {
 const p=floorCall(factory,id,'predict'),answer=words(await rpc('eth_call',[{to:p.to,data:p.data},block]));
 if(answer.length!==1)throw Error('Invalid floor prediction');
 const floor=asAddress(answer[0]);if(floor===ZERO)throw Error('Invalid floor prediction');
 const code=await rpc('eth_getCode',[floor,block]);
 if(!/^0x(?:[0-9a-f]{2})*$/i.test(code||''))throw Error('Invalid floor code answer');
 return {floor,exists:code!=='0x'};
}
export async function ensureCanonicalFloor({factory,poolId,rpc,send,onStatus=()=>{}}) {
 const state=await canonicalFloorState(factory,poolId,rpc);
 if(!state.exists){
  try{onStatus('Your token launched. Confirm one more wallet step to create its buy wall.');await send(floorCall(factory,poolId));}
  catch(error){
   // A floor may have appeared while the wallet/simulation was pending; retain that success.
   try{if((await canonicalFloorState(factory,poolId,rpc)).exists)return {floor:state.floor,created:false};}catch{}
   throw error;
  }
 }
 return {floor:state.floor,created:!state.exists};
}
export function validateTeam(split,wallets,shares,treasury) {
 split=address(split);wallets=wallets.map(address);shares=shares.map(Number);treasury=Number(treasury);
 if(wallets.length<1||wallets.length>10||shares.length!==wallets.length||new Set(wallets).size!==wallets.length||wallets.some(w=>w===ZERO||w===split)||shares.some(s=>!Number.isInteger(s)||s<100||s>10000)||shares.reduce((a,b)=>a+b,0)!==10000||!(treasury===255||Number.isInteger(treasury)&&treasury>=0&&treasury<wallets.length))throw Error('Invalid team split');
 return {split,wallets,shares,treasury};
}
export function decodeTeam(data,split,{event=false}={}) {
 const w=words(data),head=event?3:2;
 if(w.length<head)throw Error('Invalid team head');
 const array=i=>{if(w[i]%32n||w[i]<BigInt(head*32)||w[i]>BigInt((w.length-1)*32))throw Error('Invalid team offset');const at=Number(w[i]/32n),n=Number(w[at]);if(n<1||n>10||at+1+n>w.length)throw Error('Invalid team array');return w.slice(at+1,at+1+n);};
 return {wallets:array(0).map(asAddress),shares:array(1).map(Number),...(event?{treasury:Number(w[2])}:{}),split};
}
const call=(rpc,to,data,block='latest')=>rpc('eth_call',[{to,data},block]);
export async function readTeam(launch,rpc,{impl=TEAM_SPLIT_IMPL,block='latest',suite=LAUNCH_SUITE_ADDRESS,dividendLauncher=DIVIDEND_LAUNCHER}={}) {
 if(!impl)return null;
 const viewAddress=async(to,sig)=>{
  let raw;try{raw=await call(rpc,to,selector(sig),block);}catch(e){if(e?.semantic||e?.rpc?.code===3||/revert/i.test(e?.message||''))return null;throw e;}
  try{const w=words(raw);return w.length===1?asAddress(w[0]):null;}catch{return null;}
 };
 let creator,hint;try{
  creator=address(launch.poolCreator||launch.dividend?.vault||launch.launchSuite?.poolCreator||launch.creator);
  const extra=launch.launchExtras?.split||launch.teamSplit?.split;hint=extra&&lc(extra)!==ZERO?address(extra):null;
 }catch{return null;}
 const creatorCode=await rpc('eth_getCode',[creator,block]);if(!/^0x(?:[a-f0-9]{2})*$/i.test(creatorCode||''))return null;let split;
 if(isTeamCode(creatorCode,impl)){
  split=creator;if(await viewAddress(split,'feeder()')!==ZERO)return null;
 }else{
  if(!/^0x(?:[a-f0-9]{2})+$/i.test(creatorCode||''))return null;
  // Reuse the vault origin check: only the configured dividend launcher or suite may create this feeder.
  const origin=await viewAddress(creator,'LAUNCHER()');
  if(!origin||![dividendLauncher,suite].filter(Boolean).map(address).includes(origin))return null;
  split=await viewAddress(creator,'creator()');
  if(!split||split===ZERO||!isTeamCode(await rpc('eth_getCode',[split,block]),impl)||await viewAddress(split,'feeder()')!==creator)return null;
 }
 if(hint&&hint!==split)return null;
 const [ws,ts,id,token]=await Promise.all(['wallets()','treasury()','poolId()','token()'].map(sig=>call(rpc,split,selector(sig),block)));
 try{
  const tokenWords=words(token),treasuryWords=words(ts);
  if(tokenWords.length!==1||treasuryWords.length!==1||lc(id)!==lc(launch.poolId)||asAddress(tokenWords[0])!==address(launch.token))return null;
  const decoded=decodeTeam(ws,split);return validateTeam(split,decoded.wallets,decoded.shares,treasuryWords[0]);
 }catch{return null;}
}
export async function readFloor(launch,rpc,{executor=ARB_RECAPTURE_EXECUTOR}={}) {
 if(!enabled(launch.chainId,executor))return null;
 const {floor,exists}=await canonicalFloorState(launch.factory||launch.key.hooks,launch.poolId,rpc);
 if(!exists)return null;
 const [maker,bps,id]=await Promise.all(['maker()','floorBps()','launchId()'].map(s=>call(rpc,floor,selector(s))));
 return asAddress(words(maker)[0])===lc(FLOOR_MAKER)&&words(bps)[0]===10000n&&lc(id)===lc(launch.poolId)?{floor}:null;
}
export const short=a=>a.slice(0,6)+'…'+a.slice(-4);
export function teamLine(team){return 'Creator fees are split: '+team.wallets.map((w,i)=>(team.shares[i]/100)+'% '+(i===team.treasury?'treasury ':'')+short(w)).join(', ')+'. Fixed at launch.';}
export function optionFields(row,{executor=ARB_RECAPTURE_EXECUTOR,impl=TEAM_SPLIT_IMPL}={}) {
 if(!executor&&!impl)return {};
 let c;try{c=typeof row.config==='string'?JSON.parse(row.config):row.config;}catch{return {};}
 return {...(enabled(row.chain_id,executor)&&c?.arbRecapture?{arbRecapture:c.arbRecapture}:{}),...(impl&&c?.teamSplit?{teamSplit:c.teamSplit}:{})};
}
export function optionResponse(body,row,cfg) {
 const f=optionFields(row,cfg);if(!Object.keys(f).length||!body||typeof body!=='object')return body;
 const labels={...(f.arbRecapture?{[lc(f.arbRecapture.floor)]:'Buy wall (QFloor)'}:{}),...(f.teamSplit?{[lc(f.teamSplit.split)]:'Team fee split'}:{})};
 const label=rows=>Array.isArray(rows)?rows.map(r=>{const name=labels[lc(r.holder||r.owner||r.address)];return name?{...r,label:name}:r;}):rows;
 return {...body,...f,...(body.meta?{meta:{...body.meta,...f,holderLabels:{...body.meta.holderLabels,...labels}}}:{}),...(body.rows?{rows:label(body.rows)}:{}),...(body.holders?{holders:label(body.holders)}:{})};
}
// Reuse the existing atomic sender. Never retry a submitted/declined batch as a plain transaction.
export async function launchRecapture({chainId,executor=ARB_RECAPTURE_EXECUTOR,on=false,tx,factory,rpc,simulate,sendBatch,sendOne,readLaunch,onStatus=()=>{}}) {
 if(!on||!enabled(chainId,executor))return null;
 const result=words(await simulate(tx));if(result.length<2)throw Error('Could not read the launch pool');
 const id='0x'+word(result[1]),make=floorCall(factory,id),state=await canonicalFloorState(factory,id,rpc);
 const rs=await sendBatch([tx,...(state.exists?[]:[make])]);
 if(rs){const launch=readLaunch({logs:rs.flatMap(r=>r.logs||[])});if(!launch?.token||lc(launch.poolId)!==id)throw Error('Confirmed launch did not match the reviewed pool');return {...launch,floor:state.floor,hash:rs.find(r=>r.transactionHash)?.transactionHash||'',floorPending:false};}
 const receipt=await sendOne(tx),launch=readLaunch(receipt);
 if(!launch?.token||lc(launch.poolId)!==id)throw Error('Confirmed launch did not match the reviewed pool');
 try{const {floor}=await ensureCanonicalFloor({factory,poolId:id,rpc,send:sendOne,onStatus});return {...launch,floor,hash:receipt.transactionHash,floorPending:false};}
 catch(error){return {...launch,hash:receipt.transactionHash,floorPending:true,error:error.message,make};}
}
export function mountArbOption({host,chainId,executor=ARB_RECAPTURE_EXECUTOR,offered=RECAPTURE_OFFERED,document:doc=globalThis.document,onChange=()=>{},checked=false,busy=false}) {
 if(!enabled(chainId,executor,offered))return null;
 const box=doc.createElement('details'),title=doc.createElement('summary'),label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span'),sub=doc.createElement('p');
 box.id='qq-arb-options';box.className='qxc-options';title.textContent=COPY.arbTitle;input.type='checkbox';input.checked=checked;input.disabled=busy;name.textContent=COPY.arbTitle;sub.textContent=COPY.arbSub;sub.id='qq-arb-help';input.setAttribute('aria-describedby',sub.id);input.addEventListener('change',()=>onChange(input.checked));label.append(input,name);box.append(title,label,sub);const cost=doc.createElement('p');cost.textContent='Adds network gas for the buy wall. Your wallet shows the total.';box.append(cost);host.append(box);return box;
}
const pages=new WeakMap();
export function mountOptionsPage({document:doc=globalThis.document,window:win=globalThis.window,rpc=null,findLaunch=null}={}) {
 if(!optionsOn())return null;
 if(pages.has(doc))return pages.get(doc);
 let generation=0,box=null;
 const sync=async()=>{const mine=++generation;box?.remove();box=null;const display=win.qxTerminal?.display?.(),meta=display?.meta||win.__qhooksPool;if(!meta)return;
  const f={...meta};
  // Indexed metadata can predate canonical-only filtering: verify the fixed prediction before disclosing on.
  if(enabled(meta.chainId))f.arbRecapture=null;
  if((enabled(meta.chainId)||TEAM_SPLIT_IMPL&&!f.teamSplit)&&meta.chainId&&meta.token){try{
   let request=rpc,discover=findLaunch;const known=meta.factory&&meta.poolId?meta:null;
   if(!request||!known&&!discover){const m=await import(SIMPLE_COLLECT_MODULE);request||=m.makeRpc(meta.chainId);discover||=m.findLaunch;}
   const launch=known||await discover(meta.chainId,meta.token,{rpc:request,pools:meta.pools});
   if(launch){if(enabled(meta.chainId))try{f.arbRecapture=await readFloor(launch,request);}catch{}if(!f.teamSplit)try{f.teamSplit=await readTeam({...launch,launchExtras:meta.launchExtras,teamSplit:meta.teamSplit},request);}catch{}}
  }catch{}}
  if(mine!==generation)return;const host=doc.getElementById('ta-about');if(!host)return;const lines=[enabled(meta.chainId)&&f.arbRecapture?COPY.arbLine:null,TEAM_SPLIT_IMPL&&f.teamSplit?teamLine(f.teamSplit):null].filter(Boolean);if(!lines.length)return;
  box=doc.createElement('section');box.className='qsc';for(const line of lines){const p=doc.createElement('p');p.textContent=line;box.append(p);}host.append(box);
 };
 const events=['qxt:paint','qxt:ready','qxt:clear','qxt:token','qhooks:pool'];for(const event of events)doc.addEventListener(event,sync);void sync();const page={dispose(){generation++;box?.remove();for(const event of events)doc.removeEventListener(event,sync);pages.delete(doc);}};pages.set(doc,page);return page;
}

// Hidden one-off page (2026-12-21, Randall asked to open Baskets to many more assets): the QHooks Safe lists the round-2
// Basket assets and the pools their quotes use on the BasketRouter. The work is split into a few Safe transactions
// (MultiSendCallOnly batches of setPool/setAsset calls) that go in order. For each one: one owner calls approveHash,
// the other sends execTransaction with both signatures in approved-hash form, always at the Safe's live nonce. Nothing
// is sent before the router's owner reads as the Safe and an eth_call of the exact transaction succeeds. State is read
// with one Multicall3 tryAggregate per refresh.
import {getWalletHub} from "/wallet-hub-fresh.safe9-195abb319b.session-474a9853ae08.walletloop-b80e46034cb3.ink-7af516aa-2738cba09389.mjs";
import {chainById} from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';

const OWNERS=[{a:'0x88db60586866294409e47bbbb0b436104f09c1b5',name:'Qhooks 1',full:'0x88Db60586866294409E47BbBb0b436104F09c1B5'},
 {a:'0x9b13398df547c18e68d1cfe086ff1cb5f1a84127',name:'Qhooks2',full:'0x9B13398dF547C18e68d1cFE086Ff1cb5F1a84127'}];
const MC='0xca11bde05977b3631167028862be2a173976ca11';
const root=document.getElementById('qa2a-root'),hub=getWalletHub(window);
const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs))if(v!==false&&v!=null)n.setAttribute(k,v===true?'':v);n.append(...kids);return n;};
const pad=a=>a.toLowerCase().replace(/^0x/,'').padStart(64,'0');
let art,busy=false,status={text:'',tone:''};
async function rpc(method,params){
 const r=await fetch(chainById(art.chainId).rpc,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
 const j=await r.json();if(j.error)throw Error(j.error.message||'Network read failed');return j.result;
}
const call=(to,data,from)=>rpc('eth_call',[{to,data,...(from?{from}:{})},'latest']);
/// Multicall3 tryAggregate(false, calls) -> array of return data (null when a call failed)
async function multi(calls){
 const head='0xbce38bd7'+pad('0')+pad('40')+pad(calls.length.toString(16));
 const parts=calls.map(([to,data])=>{const d=data.replace(/^0x/,''),len=d.length/2;return pad(to)+pad('40')+pad(len.toString(16))+d.padEnd(Math.ceil(len/32)*64,'0');});
 let offs='',cur=calls.length*32;for(const p of parts){offs+=pad(cur.toString(16));cur+=p.length/2;}
 const h=(await call(MC,head+offs+parts.join(''))).slice(2),n=parseInt(h.slice(64,128),16),res=[];
 for(let i=0;i<n;i++){const off=parseInt(h.slice(128+i*64,192+i*64),16)*2+128,ok=parseInt(h.slice(off,off+64),16)===1;
  const doff=parseInt(h.slice(off+64,off+128),16)*2+off,len=parseInt(h.slice(doff,doff+64),16)*2;res.push(ok?h.slice(doff+64,doff+64+len):null);}
 return res;
}
/// getTransactionHash for nonce n: the nonce is the 10th head word of the fixed nonce-3 call.
const hashCall=(c,n)=>{const o=2+8+9*64;return c.getHash3.slice(0,o)+n.toString(16).padStart(64,'0')+c.getHash3.slice(o+64);};
async function read(){
 const items=art.chunks.flatMap(c=>[...c.pools.map(id=>[art.router,'0xb5217bb4'+id.slice(2)]),...c.assets.map(a=>[art.router,'0xf11b8188'+pad(a.address)])]);
 const [nonceHex,ownerHex,...vals]=await multi([[art.safe,'0xaffed0e0'],[art.router,'0x8da5cb5b'],...items]);
 const nonce=BigInt('0x'+nonceHex),list='0x'+ownerHex.slice(-40)===art.safe?'ok':'other';
 let k=0;const chunks=art.chunks.map(c=>{
  const pools=c.pools.map(()=>BigInt('0x'+(vals[k++]||'0'))===1n);
  const assets=c.assets.map(a=>{const w=vals[k++]||'';return BigInt('0x'+(w.slice(0,64)||'0'))===1n&&BigInt('0x'+(w.slice(64,128)||'0'))===(a.isStock?1n:0n);});
  return {pools,assets,done:[...pools,...assets].every(Boolean)};});
 const next=chunks.findIndex(c=>!c.done);
 if(next<0)return {nonce,list,chunks,next,done:true};
 const hash=await call(art.safe,hashCall(art.chunks[next],nonce));
 const approved=await Promise.all(OWNERS.map(o=>call(art.safe,'0x7d832974'+pad(o.a)+hash.slice(2)).then(v=>BigInt(v)!==0n)));
 return {nonce,list,chunks,next,hash,approved,done:false};
}
const say=(text,tone='')=>{status={text,tone};render();};
const total=()=>art.chunks.reduce((n,c)=>n+c.assets.length,0);
async function send(kind){
 if(busy)return;let conn=hub.snapshot().current;if(!conn){hub.open();return;}
 busy=true;say('');const C=art.chainId;
 try{
  const s=await read();
  if(s.done){say('All '+total()+' assets are already listed. Nothing to send.','ok');return;}
  if(s.list!=='ok')throw Error('The Basket router is not owned by this Safe. Nothing was sent.');
  if(conn.chainId!==C){say('Switching your wallet to Robinhood Chain…');conn=await hub.switchChain(C);if(conn?.chainId!==C)throw Error('Switch your wallet to Robinhood Chain, then try again.');}
  const from=conn.owner,me=OWNERS.find(o=>o.a===String(from).toLowerCase());
  if(!me)throw Error('This wallet is not an owner of the QHooks Safe. Nothing was sent.');
  const c=art.chunks[s.next],data=kind==='exec'?c.exec:'0xd4d9bdcd'+s.hash.slice(2),tx={from,to:art.safe,data,value:'0x0'};
  let sim;try{sim=await call(art.safe,data,from);}catch(e){throw Error('This would fail right now ('+(e.message||'reverted')+'). Nothing was sent.');}
  if(kind==='exec'&&BigInt(sim||'0x0')!==1n)throw Error('The Safe would not run it right now. Nothing was sent.');
  try{const est=BigInt(await rpc('eth_estimateGas',[{from,to:art.safe,data,value:'0x0'}]));tx.gas='0x'+(est*13n/10n).toString(16);}
  catch{throw Error('This would fail right now. Nothing was sent.');}
  try{const b=await rpc('eth_getBlockByNumber',['latest',false]),tip=BigInt(await conn.entry.provider.request({method:'eth_maxPriorityFeePerGas'}).catch(()=>'0x0'));
   if(b?.baseFeePerGas){tx.maxPriorityFeePerGas='0x'+tip.toString(16);tx.maxFeePerGas='0x'+(BigInt(b.baseFeePerGas)*2n+tip).toString(16);}}catch{}
  if(hub.snapshot().current?.owner!==from)throw Error('Your wallet changed. Try again.');
  say('Confirm in your wallet…');
  const hash=await conn.entry.provider.request({method:'eth_sendTransaction',params:[tx]});
  say('Sent. Waiting for the network…');
  let r=null;for(let i=0;i<180&&!r;i++){r=await rpc('eth_getTransactionReceipt',[hash]).catch(()=>null);if(!r)await new Promise(res=>setTimeout(res,2000));}
  if(!r)throw Error('Still pending. Check your wallet activity, then reload this page.');
  if(r.status!=='0x1')throw Error('The network refused it. Only gas was spent.');
  const after=await read();
  if(kind==='exec')say(after.done?'Done. All '+total()+' assets are listed in Baskets.':after.chunks[s.next].done?'Part '+(s.next+1)+' of '+art.chunks.length+' is listed. Next part is ready.':'Confirmed, but the router does not show every item yet. Reload to check.',after.chunks[s.next].done?'ok':'bad');
  else say('Approved.','ok');
 }catch(e){say(/reject|denied|cancel/i.test(e?.message||'')?'Cancelled in your wallet. Nothing was sent.':(e?.message||'That did not go through.'),'bad');}
 finally{busy=false;render();}
}
async function render(){
 art||=await fetch('/full-launch/basketry-assets-r2-v1.json',{cache:'no-store'}).then(r=>r.json());
 let s=null;try{s=await read();}catch{}
 const conn=hub.snapshot().current,me=conn&&OWNERS.find(o=>o.a===String(conn.owner).toLowerCase()),other=me&&OWNERS.find(o=>o!==me);
 const listed=s?s.chunks.reduce((n,c)=>n+c.assets.filter(Boolean).length,0):null;
 const parts=art.chunks.map((c,i)=>el('li',{},'Part '+(i+1)+': '+c.assets.length+' assets, '+c.pools.length+' pools · '+(!s?'Refreshing…':s.chunks[i].done?'listed':i===s.next?'next':'waiting')));
 const facts=el('dl',{},el('dt',{},'Adds'),el('dd',{},total()+' assets in '+(art.chunks.length===1?'one Safe transaction':art.chunks.length+' parts')+(s?' · '+listed+' listed so far':'')),
  el('dt',{},'To'),el('dd',{},'Basket router '+art.router),
  el('dt',{},'From'),el('dd',{},'QHooks Safe '+art.safe+' on Robinhood Chain'),el('dt',{},'Value'),el('dd',{},'0 · network gas only'),
  el('dt',{},'Safe nonce'),el('dd',{},s?String(s.nonce):'Refreshing…'),
  ...(s&&!s.done?OWNERS.flatMap((o,i)=>[el('dt',{},o.name),el('dd',{},o.full+' · part '+(s.next+1)+' '+(s.approved[i]?'approved':'not yet'))]):[]));
 const list=el('details',{},el('summary',{},'Every asset'),el('p',{},art.chunks.flatMap(c=>c.assets.map(a=>a.symbol+(a.isStock?' (stock)':''))).join(', ')));
 let label='Connect an owner wallet',action=()=>hub.open(),disabled=busy,note='';
 if(!s){disabled=true;label='Refreshing…';}
 else if(s.done){disabled=true;label='Already done';note='Every asset and pool is listed.';}
 else if(s.list==='other'){disabled=true;label='Not available';note='The Basket router is not owned by the QHooks Safe. Nothing can be sent from this page.';}
 else if(conn&&!me){label='Switch to an owner wallet';note='This wallet is not an owner. Connect Qhooks 1 or Qhooks2.';}
 else if(me){const i=OWNERS.indexOf(me),j=1-i,p=art.chunks.length===1?'the listing':'part '+(s.next+1)+' of '+art.chunks.length;
  if(s.approved[j]){label='Send '+p;action=()=>send('exec');note=OWNERS[j].name+' has approved '+p+'. Sending from '+me.name+' lists it.';}
  else if(s.approved[i]){disabled=true;label='Waiting for '+other.name;note='Approved by '+me.name+'. Open this page with '+other.name+' ('+other.full+') to send '+p+'.';}
  else{label='Approve '+p+' as '+me.name;action=()=>send('approve');note='Then open this page with '+other.name+' to send it.';}}
 const btn=el('button',{type:'button',class:'qtx-mini qas-go',disabled},label);btn.addEventListener('click',action);
 root.replaceChildren(facts,el('ul',{},...parts),list,el('p',{},note),btn,el('p',{class:'qas-status',role:'status','aria-live':'polite','data-tone':status.tone||false},status.text));
}
render().catch(e=>{root.textContent=e.message;});
hub.subscribe(()=>{if(art)render();});

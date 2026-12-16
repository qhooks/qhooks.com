import {launchSuiteOn, SUITE_COPY as C} from './qx-launch-suite.locks-b289c4a0b8.collectany-F31BD436.ink-7af516aa-10ecd476fd16.mjs';
const date=n=>new Date(n*1000).toISOString().slice(0,10);
const pct=(n,s)=>s>0n?(Number(n*10000n/s)/100).toFixed(2):'0.00';
export function creatorLinkedDisclosure(s,decimals=18,now=Math.floor(Date.now()/1000)){
 if(!s)return null;const supply=BigInt(s.totalSupply),rows=[],proof=s.lockAccounting;let bought=0n,locked=0n,released=0n,unverified=false;
 const display=n=>{const unit=10n**BigInt(decimals);return String(n/unit)+(n%unit?'.'+(n%unit).toString().padStart(decimals,'0').replace(/0+$/,''):'');};
 for(const b of s.bundle||[]){bought+=BigInt(b.tokenOut);rows.push({wallet:b.wallet,amount:b.tokenOut,source:C.bought,locked:false,until:0,status:'bought at launch',percent:pct(BigInt(b.tokenOut),supply),displayAmount:display(BigInt(b.tokenOut))});}
 for(const a of s.allocations||[]){const live=proof?.state==='ready'&&proof.rows?.find(r=>r.locker===s.locker&&r.id===String(a.lockId));
  if(live){locked+=BigInt(live.locked);released+=BigInt(live.released);}else unverified=true;
  rows.push({wallet:a.beneficiary,amount:a.amount,source:C.allocated,locked:!!live&&BigInt(live.locked)>0n,until:live?live.start+live.cliff+live.span:0,allocation:true,purpose:C.purposes[a.purpose],percent:pct(BigInt(a.amount),supply),displayAmount:display(BigInt(a.amount)),status:live?display(BigInt(live.locked))+' Locked · '+display(BigInt(live.released))+' Released'+(live.backdated?' · Start precedes creation':''):'Current lock amounts Refreshing'});
 }
 const wallets=new Set(rows.map(r=>r.wallet));return {rows,unlocked:String(bought+released),locked:String(locked),released:String(released),unverified,line:'Creator-linked: '+wallets.size+' wallets received '+pct(bought,supply)+'% at launch'+((s.allocations||[]).length?'; allocation locks: '+(unverified?'Refreshing':pct(locked,supply)+'% Locked · '+pct(released,supply)+'% Released'):'')+'.'};
}

export function mountCreatorLinked(host,s,{enabled=launchSuiteOn(),document:doc=globalThis.document,decimals=18,now=()=>Math.floor(Date.now()/1000),schedule=globalThis.setTimeout,cancel=globalThis.clearTimeout}={}) {
 if(!enabled||!s)return null;
 let d=creatorLinkedDisclosure(s,decimals,now());const box=doc.createElement('section');box.className='qx-creator-linked';
 const el=(tag,text)=>{const n=doc.createElement(tag);n.textContent=text;return n;};
 const line=el('p',d.line);box.append(line);const details=doc.createElement('details');details.append(el('summary',C.details));const list=doc.createElement('ul');
 const text=r=>[r.wallet,r.displayAmount,r.percent+'%',r.source,r.status,r.purpose?C.purpose(r.purpose):''].filter(Boolean).join(' · ');
 const items=d.rows.map(r=>el('li',text(r)));list.append(...items);
 details.append(list,el('p',C.snapshot));box.append(details);host.append(box);
 let timer,disposed=false;
 const refresh=()=>{if(disposed)return;d=creatorLinkedDisclosure(s,decimals,now());line.textContent=d.line;d.rows.forEach((r,i)=>items[i].textContent=text(r));arm();};
 const arm=()=>{const until=Math.min(...d.rows.filter(r=>r.locked&&r.until>now()).map(r=>r.until));if(Number.isFinite(until)&&schedule){timer=schedule(refresh,Math.min(2147483647,Math.max(1,(until-now())*1000)));timer?.unref?.();}};
 arm();return {dispose(){disposed=true;if(timer!==undefined)cancel?.(timer);box.remove();}};
}
const pages=new WeakMap();
export function mountCreatorLinkedPage({document:doc=globalThis.document,window:win=globalThis.window}={}) {
 if(!launchSuiteOn())return;
 if(pages.has(doc))return pages.get(doc);
 if(!doc.getElementById('qx-creator-linked-css')){const css=doc.createElement('link');css.id='qx-creator-linked-css';css.rel='stylesheet';css.href='/qx-token-creator-linked.css';doc.head.append(css);}
 let mounted;
 const sync=()=>{mounted?.dispose();mounted=null;const display=win.qxTerminal?.display?.(),s=display?.meta?.launchSuite||display?.launchSuite,host=doc.getElementById('holders');if(host&&s)mounted=mountCreatorLinked(host,s,{document:doc,decimals:display.meta?.decimals??18});};
 const events=['qxt:paint','qxt:ready','qxt:clear','qxt:token'];for(const e of events)doc.addEventListener(e,sync);sync();
 const page={dispose(){mounted?.dispose();for(const e of events)doc.removeEventListener(e,sync);pages.delete(doc);}};pages.set(doc,page);return page;
}

if(launchSuiteOn()&&globalThis.document)mountCreatorLinkedPage();

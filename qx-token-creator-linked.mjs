import {launchSuiteOn, SUITE_COPY as C} from './qx-launch-suite.mjs';
const date=n=>new Date(n*1000).toISOString().slice(0,10);
const pct=(n,s)=>s>0n?(Number(n*10000n/s)/100).toFixed(2):'0.00';
export function creatorLinkedDisclosure(s, decimals=18, now=Math.floor(Date.now()/1000)) {
 if(!s)return null;
 const supply=BigInt(s.totalSupply),rows=[];
 for(const b of s.bundle||[])rows.push({wallet:b.wallet,amount:b.tokenOut,source:C.bought,locked:false,until:0});
 for(const a of s.allocations||[])rows.push({wallet:a.beneficiary,amount:a.amount,source:C.allocated,locked:s.start+a.cliff+a.duration>now,until:s.start+a.cliff+a.duration,allocation:true,purpose:C.purposes[a.purpose]});
 let unlocked=0n,locked=0n;const wallets=new Set(),purposes=new Set();let until=0;
 for(const r of rows){wallets.add(r.wallet);if(r.locked){locked+=BigInt(r.amount);until=Math.max(until,r.until);if(r.purpose)purposes.add(r.purpose);}else{unlocked+=BigInt(r.amount);}r.percent=pct(BigInt(r.amount),supply);const units=10n**BigInt(decimals),amount=BigInt(r.amount);r.displayAmount=String(amount/units)+(amount%units?'.'+(amount%units).toString().padStart(decimals,'0').replace(/0+$/,''):'');r.status=r.locked?C.locked(date(r.until)):r.allocation?C.finished:C.unlocked;}
 return {rows,unlocked:String(unlocked),locked:String(locked),line:C.line(wallets.size,pct(unlocked,supply),pct(locked,supply),until?date(until):'',Array.from(purposes).join(', '))};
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
 const arm=()=>{const until=Math.min(...d.rows.filter(r=>r.locked).map(r=>r.until));if(Number.isFinite(until)&&schedule){timer=schedule(refresh,Math.min(2147483647,Math.max(1,(until-now())*1000)));timer?.unref?.();}};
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

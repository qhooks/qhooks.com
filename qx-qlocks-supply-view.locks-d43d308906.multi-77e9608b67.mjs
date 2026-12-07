import{mountLaunchAuthority}from"/qx-launch-authority-view.multi-891c81cd11.mjs";
import {readLockIndex} from './qx-qlocks-index-read.locks-b29aea3050.mjs';
const CHAINS={robinhood:'4663',base:'8453',ethereum:'1',arbitrum:'42161',bnb:'56',elysium:'99901'};
const element=(doc,tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const percent=(raw,supply)=>Number(BigInt(raw)*1000000n/BigInt(supply))/10000;
const fmt=n=>(n<1?n.toFixed(2):n.toFixed(1)).replace(/\.0$/,'')+'%';
export function renderHonestSupplySection(observations,subject,{document:doc=globalThis.document,read=readLockIndex}={}){
 if(['wallet','repository'].includes(subject?.type))return null;
 const section=element(doc,'section','qp-sec'),title=element(doc,'h3','qp-sec__h','Supply map');section.append(title);const authority=mountLaunchAuthority(subject,{document:doc});if(authority)section.append(authority);
 const raw=(observations?.shares||[]).filter(x=>Number.isFinite(x.share)&&x.share>0),legend=element(doc,'ul','qp-legend-list');
 if(raw.length){const bar=element(doc,'div','qp-bar');bar.setAttribute('role','img');const labels=[];
  for(const row of raw){const label=row.label==='Locked'?'Lock custody':row.label,cls=label==='Lock custody'?'contract':/Stak/.test(label)?'staked':/Burn/.test(label)?'burned':/wallet|Everyone/.test(label)?'wallets':'pool';const seg=element(doc,'i','qp-seg is-'+cls);seg.style.width=Math.max(0.6,row.share)+'%';seg.title=label+' '+fmt(row.share);bar.append(seg);labels.push(seg.title);const li=element(doc,'li'),sw=element(doc,'i','qp-sw is-'+cls);sw.setAttribute('aria-hidden','true');const amount=element(doc,'b',null,fmt(row.share));amount.style.whiteSpace='nowrap';amount.style.flexShrink='0';li.append(sw,element(doc,'span',null,label),amount);legend.append(li);}
  bar.setAttribute('aria-label','Supply: '+labels.join(', '));section.append(bar,legend);
 }else section.append(element(doc,'p','qp-p','No supply split was readable for this token.'));
 const chain=CHAINS[subject?.chain]||String(subject?.chain||''),token=subject?.address;if(!/^(4663|8453|1|42161|56|99901)$/.test(chain)||!/^0x[0-9a-f]{40}$/i.test(token||''))return section;
 const live=element(doc,'div','qp-current-locks'),status=element(doc,'p','qp-detail','Current QLocks · Refreshing'),facts=element(doc,'ul','qp-legend-list');const note=element(doc,'p','qp-detail');note.hidden=true;live.append(status,facts,note);section.append(live);let busy=false;
 const refresh=async()=>{if(busy)return;busy=true;try{const proof=await read(chain,token);if(proof.state!=='ready'||!proof.supply||BigInt(proof.supply)===0n)throw Error('refreshing');facts.replaceChildren();for(const [label,key]of [['Locked','locked'],['Released','released']]){const li=element(doc,'li');li.append(element(doc,'span',null,label),element(doc,'b',null,fmt(percent(proof.summary[key],proof.supply))));facts.append(li);}for(const lock of proof.rows){if(lock.locked==='0'&&lock.released==='0')continue;const li=element(doc,'li','qp-lock-row');li.dataset.lockId=lock.id;li.append(element(doc,'span',null,'QLocks '+(lock.version===1?'v1':'v2')+' #'+lock.id+(lock.backdated?' · Start precedes creation':'')),element(doc,'b',null,fmt(percent(lock.locked,proof.supply))+' Locked · '+fmt(percent(lock.released,proof.supply))+' Released'));facts.append(li);}status.textContent='Current QLocks · '+new Date(proof.observedAt*1000).toISOString().slice(0,16).replace('T',' ')+' UTC';note.textContent=proof.summary.noticeLine||'';note.hidden=!proof.summary.noticeLine;}
  catch{status.textContent='Current QLocks · Refreshing. Retry shortly.';}finally{busy=false;}};
 const retry=element(doc,'button','qa-btn qa-btn--secondary qa-btn--sm','Refresh locks');retry.type='button';retry.addEventListener('click',refresh);live.append(retry);void refresh();return section;
}

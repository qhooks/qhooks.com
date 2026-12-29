// Only verified unvested amounts and measured LP share earn a lock badge.
import {h} from "/qx-chain.locks2-da3676d6b7.mjs";
import {badgeModel} from '/qx-qlocks-core.locks-32c9e21410.locks2-0fb1c6461c.mjs';
import {readLockIndex} from '/qx-qlocks-index-read.locks-b29aea3050.locks2-c2430af424.mjs';
let seq=0;
const slot=()=>document.getElementById('qlk-badge')||(()=>{const c=document.getElementById('qtl');if(!c)return null;const s=h('div',{id:'qlk-badge'});c.before(s);return s;})();
async function show(pool){const mine=++seq,el=slot();if(!el||!pool?.chainId)return;try{const c=pool.constructor,token=c.currency0===c.quote?c.currency1:c.currency0;const proof=await readLockIndex(pool.chainId,token);if(mine!==seq)return;
 if(proof.state!=='ready'||!proof.supply){el.replaceChildren(h('span',{class:'qlk-refreshing',role:'status'},'Locks · Refreshing'));return;}
 const m=badgeModel({supply:proof.supply,summary:proof.summary,lp:proof.lp,now:proof.observedAt});if(!m.any){el.replaceChildren();return;}el.replaceChildren(h('a',{class:'qlk-pill'+(m.level==='notice'?' qlk-notice':''),href:'/qlocks?chain='+pool.chainId+'&token='+token,title:m.lines.join(' · ')},m.title+' · '+m.lines.join(' · ')));
 }catch{if(mine===seq)el.replaceChildren(h('span',{class:'qlk-refreshing',role:'status'},'Locks · Refreshing'));}}
document.addEventListener('qhooks:pool',e=>show(e.detail));if(window.__qhooksPool)show(window.__qhooksPool);

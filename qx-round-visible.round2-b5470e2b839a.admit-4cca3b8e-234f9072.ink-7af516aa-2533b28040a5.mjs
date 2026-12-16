// Legacy presentation only: move the EXISTING reviewed round control out of collapsed details.
// No wallet, RPC, config encoding, createRound or launch-execution code here.
import {roundOption,ROUND_FEE_LINE} from './qx-round-option.round2-c5969c527fea.admit-4cca3b8e-6cd4cd65.mjs';
import {roundLaunchChoice} from './qx-round-choice.round2-1080778779de.admit-4cca3b8e-2184a1b5.ink-7af516aa-7b9f484fe4ca.mjs';
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
export function visibleRound(doc=document) {
  const section=doc.createElement('section');section.className='qxc-panel';section.id='qrd-main-option';
  const title=doc.createElement('h3');title.textContent='Launch option';
  const placeholder=doc.createElement('label'),disabled=doc.createElement('input');disabled.type='checkbox';disabled.disabled=true;placeholder.append(disabled,' Contributor round');
  const line=doc.createElement('p');line.className='qxc-fine';line.setAttribute('role','status');section.append(title,placeholder,line);
  let kit='',queued=false;
  function state() {
    const id=doc.documentElement.dataset.qxQuickChain||doc.querySelector('#qc-chainId')?.value||'4663',chain=chainById(id);
    const active=kit||doc.querySelector('#qq-cards [data-launch][aria-pressed=true]')?.dataset.launch||'';
    const type=/sale/.test(active)?'sale':/multi/.test(active)?'multi':/range/.test(active)||doc.querySelector('#qq-arb-options input:checked')?'range':doc.querySelector('[data-extra-pool][aria-pressed=true]')?'multi':Number(doc.querySelector('[data-pair][aria-pressed=true]')?.dataset.pair)>0?'paired':doc.querySelector('#qq-team-enabled:checked,#qq-locks-enabled:checked,#qq-div-on:checked')?'suite':'standard';
    const fee=Number(doc.querySelector('#qq-preview-pool-fee')?.value||doc.querySelector('#qq-pool-fee')?.value||10000);
    let choice;try{choice=roundLaunchChoice({chainId:id,factory:chain?.simpleLaunchClean?.address||chain?.simpleLaunchNext?.address||chain?.simpleLaunch,type,quoteIndex:Number(doc.querySelector('[data-pair][aria-pressed=true]')?.dataset.pair||0)})}catch{}
    return roundOption({chainId:id,chainName:chain?.name,factory:choice?.factory,fee,type});
  }
  function paint() {
    queued=false;const anchor=doc.querySelector('#qq-quick')||doc.querySelector('#cr5-customize');if(!anchor)return;
    if(section.parentNode!==anchor.parentNode)anchor.before(section);
    const node=doc.querySelector('#qrd'),a=state();
    if(node&&node.parentNode!==section)section.append(node);
    const toggle=node?.querySelector('#qrd-on');if(!a.available&&toggle?.checked){toggle.checked=false;toggle.dispatchEvent(new Event('change',{bubbles:true}));}
    const showing=!!node&&!node.hidden&&a.available;
    if(placeholder.hidden===showing){}else placeholder.hidden=showing;
    const text=a.available?(showing?a.reason:'Checking contributor rounds…'):a.reason;
    if(line.textContent!==text)line.textContent=text;
    if(node){const display=a.available?'':'none';if(node.style.display!==display)node.style.display=display;}
    const selected=showing&&!!node.querySelector('#qrd-on:checked');
    for(const picker of doc.querySelectorAll('#qq-preview-pool-fee,#qq-pool-fee'))if(selected&&a.version!==2&&!picker.disabled)picker.disabled=true;
  }
  function schedule(){if(!queued){queued=true;queueMicrotask(paint)}}
  // Prevent an unsupported choice before its existing handler can alter the draft.
  doc.addEventListener('click',e=>{if(e.target?.id==='qrd-on'&&!state().available){e.preventDefault();e.stopImmediatePropagation();schedule();}},true);
  doc.addEventListener('change',schedule);doc.addEventListener('qhooks:quick-chain',schedule);
  doc.addEventListener('qq:pick',e=>{kit=e.detail?.id||'';schedule()});
  const observer=new MutationObserver(schedule);observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-qx-quick-chain']});
  paint();return {section,paint,disconnect:()=>observer.disconnect()};
}
if(typeof document!=='undefined')visibleRound();

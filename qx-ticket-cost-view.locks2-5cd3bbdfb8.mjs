import {poolFeeRows} from './qx-pool-fee-warning.mjs';
import {cashbackShare} from './qx-trade-fee-policy.mjs';
import {amountText,costIsCurrent,walletSpend,totalTicketFees} from './qx-ticket-cost-core.locks2-dc9a478d76.mjs';
export function mountTicketCosts({h,now=Date.now}) {
  if(!document.querySelector('link[href="/qx-ticket-cost.css"]'))document.head.append(h('link',{rel:'stylesheet',href:'/qx-ticket-cost.css'}));
  const element=h('section',{class:'qxt-costs',hidden:true,ariaLabel:'Trade costs'});
  const heading=h('strong',{class:'qxt-cost-heading'},'Trade costs'),list=h('dl',{class:'qxt-cost-summary'}),note=h('p',{class:'qxt-cost-note'});
  const full=h('dl',{}),detailNote=h('p',{class:'qxt-cost-note'}),details=h('details',{class:'qxt-cost-details'},h('summary',{},'Fee breakdown'),full,detailNote);
  const poolWarning=h('div',{class:'qxt-pool-fee-warning',hidden:true});
  element.append(heading,poolWarning,list,note,details);let record=null,network=null,context=null,rebate=null;
  const pair=(target,name,value,title='')=>target.append(h('dt',{},name),h('dd',{title},value));
  function paint(){
    element.hidden=!record;poolWarning.replaceChildren();poolWarning.hidden=true;if(!record)return;
    list.replaceChildren();full.replaceChildren();
    const valid=costIsCurrent(record,context,now());details.hidden=!valid;heading.hidden=valid;
    if(!valid){heading.textContent='Refresh costs';note.textContent='Quote changed or is over 30s old. Refresh quote for current costs.';return;}
    const disclosed=poolFeeRows(record);poolWarning.hidden=!disclosed.length;for(const row of disclosed)poolWarning.append(h('p',{'data-pool-fee-ppm':String(row.feePpm),...(row.poolId?{title:row.poolId}:{})},row.text));
    heading.textContent='Trade costs';const c=record.context,p=record.platform,n=network||record.network,total=totalTicketFees(record,n);
    pair(list,'Minimum received',amountText(record.minimum,c.output),amountText(record.minimum,c.output,true));
    // The original ticket already shows known impact immediately above this card.
    // Only add the summary line if that original line is absent; do not alter trade output.
    const existing=element.parentElement?.querySelector('.qxt-out .qxt-impact');
    if(!existing?.getClientRects().length)pair(list,'Price impact',record.impactPct===null?'Unavailable':record.impactPct.toFixed(2)+'% · estimate');
    pair(list,'Total fees · '+total.state,total.groups.length?total.groups.map(g=>amountText(g.amount,g.asset)).join(' + '):'Not itemized',total.scope);
    if(record.cashback){const r=rebate||record.cashback;pair(list,'Cashback · claimable',amountText(r.amount,r.asset)+' · '+r.share+'% of fee');}
    else if(p.discountShare)pair(list,'Cashback',p.discountShare+'% of fee · already discounted');
    else pair(list,'Cashback','Not itemized for this route');
    note.textContent=total.scope+(total.state==='budget'?' Current gas price; transaction not simulated.':'');
    pair(full,'Route',record.route);
    pair(full,c.family==='evm'?'QHooks fee':'Platform fee',p.amount!==null?amountText(p.amount,p.asset)+' · '+(p.bps/100)+'%'+(p.included==='input'?' · within spend':p.included==='output'?' · from proceeds':' · included'):p.note||'Not itemized',p.amount!==null?amountText(p.amount,p.asset,true):'');
    pair(full,'Pool / route charges',record.pool);
    const hook=record.hookReferral,recipient=hook?.appliedHookReferrer;
    if(hook?.state==='applied'&&/^0x[0-9a-f]{40}$/i.test(recipient||'')&&hook.pin?.blockNumber){
      pair(full,'Hook referral recipient',recipient.slice(0,8)+'…'+recipient.slice(-6),recipient+' · Configured share of the hook charge; snapshot at block '+hook.pin.blockNumber+'.');
    }
    if(n.state==='loading')pair(full,'Network','Estimating…');
    else if(n.state==='estimated'){
      pair(full,'Network · '+(n.kind==='budget'?'gas-price budget':'estimate'),amountText(n.amount,n.asset),n.reason);
      if(n.setup)pair(full,'First-time setup',amountText(n.setup,n.asset)+' · budget');
      if(n.approval)pair(full,'Token approval',amountText(n.approval,n.asset)+' · budget');
      const spend=walletSpend(record,n);if(spend!==null)pair(full,'Wallet spend · estimate',amountText(spend,c.input),'Entered amount + network/setup/approval. Platform fee is already inside the amount.');
    }else if(n.state==='sol'){
      const sol = {decimals: 9, symbol: 'SOL'};
      const charge = (value, payer) => value == null ? 'not known' : amountText(value, sol) +
        (payer === 'wallet' ? ' · paid by your wallet' : payer === 'other' ? ' · paid by another account' : ' · payer not known');
      pair(full, 'Network signature fee', charge(n.signature, n.signaturePayer));
      pair(full, 'Priority fee', charge(n.priority, n.priorityPayer));
      pair(full, 'Recoverable account rent', charge(n.setup, n.rentPayer) + ' · returns when the account is closed');
    }else pair(full,'Network / setup',n.reason||'Unavailable · check wallet');
    detailNote.textContent=(n.reason?n.reason+'. ':'')+record.mev+'. Estimates can change before signing.';
  }
  return {element,set(value){record=value;network=null;rebate=null;context=value?.context;paint();},network(value,forRecord){if(record!==forRecord)return;network=value;paint();},cashback(share,forRecord){if(record!==forRecord||!record.cashback)return;rebate={...record.cashback,share,amount:cashbackShare(record.platform.amount,share===40)};paint();},context(value){context=value;paint();},tick(){paint();},clear(){record=null;network=null;context=null;paint();}};
}

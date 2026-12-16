// /create option state and suite wrapping. Importing this module never touches the DOM or network.
import {SUITE_V2_ADDRESS,SUITE_V2_CHAINS,SUITE_V2_COPY,validateSuiteV2,encodeSuiteLaunchV2,predictV2} from './qx-launch-suite-v2.locks-af2568ee8b.collectany-643831AA.ink-7af516aa-80704a4275e3.mjs';
import {launchSuiteOn} from './qx-launch-suite.locks-b289c4a0b8.collectany-F31BD436.ink-7af516aa-10ecd476fd16.mjs';
import {COPY,teamLine} from './qx-token-launch-options.locks-347f4778dc.collectany-2A4299C2.ink-7af516aa-2b6dc4d136d6.mjs';
import {dividendsFlagOn} from './qx-dividends.mjs';

// Page wording (lead, 2026-12-02): plain % for people. SUITE_V2_COPY stays the API/agent wording.
export const CREATE_PAGE_COPY=Object.freeze({
 lockIntro:'Lock part of the supply for your team or partners. Each lock lasts at least 30 days, then unlocks in full.',
 lockLimits:'Up to 5 locks, 30% of supply in total.',
 team:'Add 1 to 10 different wallets. Shares must add up to 100%, at least 1% each.',
 allocation:'Up to 5 locks, each at least 0.1% of supply, 30% in total, each to a different wallet.',
 lock:'Each lock must last at least 30 days.',
 bundle:'Up to 10 different wallets, with shares adding up to 100%.',
 recapture:'Arb recapture works only on Robinhood Chain.',
});
const pageMessage=e=>CREATE_PAGE_COPY[e.field]||e.message;
export const MONTH = 30*86400;
export const CREATE_OPTIONS_COPY = Object.freeze({
 call:'Use a single launch or paired launch with no reserve, quantum key or role lock.',
});
// Team fee split vs the fee-routing kits (main, 2026-12-02): the split takes the launch's LP fees for good, and these kits
// need the launcher's wallet to point the LP fees at a range or a buy wall after launch, so the two never combine.
export const FEE_ROUTING_KITS = Object.freeze(['auto-range','locked-pool']);
export const TEAM_KIT_COPY = Object.freeze({
 kitsHidden:'Adaptive liquidity and One-tap locked pool are off while Team fee split is on: the split receives all your LP fees.',
 teamHidden:'Team fee split is off with this kit: the kit sends all your LP fees to liquidity.',
});
export const teamBlockedByKit = kitId => FEE_ROUTING_KITS.includes(String(kitId||''));
export const kitsBlockedByTeam = state => !!state?.teamEnabled;
export function optionVisibility(chainId,{suiteOn=launchSuiteOn(),dividends=dividendsFlagOn()}={}) {
 const suite=!!suiteOn&&SUITE_V2_CHAINS.includes(String(chainId));
 return {team:suite,locks:suite,rewards:!!dividends,anti:true};
}
export const usesSuiteOptions=(state,chainId)=>optionVisibility(chainId).team&&!!(state?.teamEnabled||state?.locksEnabled);
export function percentBps(value) {
 if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(String(value)))return NaN;
 const [whole,fraction='']=String(value).split('.');return Number(whole)*100+Number(fraction.padEnd(2,'0'));
}
export function optionsToSuite(state={},extras={}) {
 return {
  bundle:extras.bundle??{wallets:[],bps:[]},
  team:state.teamEnabled?{wallets:(state.teamRows||[]).map(r=>r.wallet.trim()),shares:(state.teamRows||[]).map(r=>percentBps(r.percent)),treasury:state.treasury??null}:{wallets:[],shares:[],treasury:null},
  allocations:state.locksEnabled?(state.lockRows||[]).map(r=>({beneficiary:r.wallet.trim(),bps:percentBps(r.percent),cliff:Number(r.months)*MONTH,duration:0,notice:259200,purpose:0})):[],
  rewards:extras.rewards||{shareBps:0,assets:[],weights:[]},recapture:!!extras.recapture,
 };
}
export function validateCreateOptions(state,context,extras={}) {
 const input=optionsToSuite(state,extras),errors=validateSuiteV2(input,context);
 if(state.teamEnabled&&!input.team.wallets.length)errors.push({field:'team',message:SUITE_V2_COPY.team});
 if(state.locksEnabled&&!input.allocations.length)errors.push({field:'allocation',message:SUITE_V2_COPY.allocation});
 return errors;
}
const optionError=(errors,predicted)=>Object.assign(Error(errors[0].message),{createOptions:true,errors,predicted});
export async function buildCreateCall({legacyCall,factoryCall=legacyCall,state,chainId,factory,sender,salt,quoteIndex=0,quote,rewards,recapture,rpc,params={}}) {
 // Keep every existing destination, byte, value and post-launch action when both new options are off.
 if(!usesSuiteOptions(state,chainId))return {call:legacyCall,usedSuite:false};
 const extras={rewards,recapture},input=optionsToSuite(state,extras),context={chainId,quoteIndex,quote,factory,sender};
 let errors=validateCreateOptions(state,context,extras);
 if(!['0x00cadb72','0x04e6619e'].includes(factoryCall.data.slice(0,10))||params.pqKey||params.lockRoles||params.reserveBps||params.quotes||params.style==='flywheel')errors.push({field:'call',message:CREATE_OPTIONS_COPY.call});
 if(errors.length)throw optionError(errors);
 const predicted=await predictV2(rpc,{factory,sender,salt,rewards:input.rewards.shareBps>0,allocations:input.allocations.length>0,team:input.team.wallets.length>0});
 errors=validateCreateOptions(state,{...context,predicted},extras);if(errors.length)throw optionError(errors,predicted);
 return {call:{to:SUITE_V2_ADDRESS,data:encodeSuiteLaunchV2({factory,call:factoryCall.data,...input}),value:factoryCall.value},factoryCall,input,predicted,usedSuite:true};
}

export function mountCreateOptions({document:doc,host,onChange=()=>{}}) {
 const state={teamEnabled:false,locksEnabled:false,teamRows:[{wallet:'',percent:'100'}],lockRows:[{wallet:'',percent:'10',months:'1'}],treasury:null};
 let context={chainId:'4663',rewards:false,shareBps:0,kit:'Plain token',kitId:null,busy:false},errors=[],prediction=null;
 const make=(tag,attrs={},...kids)=>{const n=doc.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k in n)n[k]=v;else n.setAttribute(k,v);}n.append(...kids);return n;};
 const names={team:'Team fee split',locks:'Locks',rewards:'Holder rewards',anti:'Anti-snipe'},chips={},sheets={},bodies={},errorNodes={};
 const reason=make('p',{className:'co-reason qxc-fine',hidden:true});reason.setAttribute('role','status');
 const row=make('div',{className:'co-chips',role:'group','aria-label':'Launch options'});host.append(row,reason);
 for(const key of Object.keys(names)){
  const status=make('span',{className:'co-chip-state'},'Off'),chip=make('button',{type:'button',id:'qq-option-'+key,className:'co-chip','aria-haspopup':'dialog','aria-controls':'qq-sheet-'+key},make('span',{className:'co-chip-name'},names[key]),status);
  const dialog=make('dialog',{id:'qq-sheet-'+key,className:'co-sheet','aria-labelledby':'qq-sheet-title-'+key});
  const title=make('h2',{id:'qq-sheet-title-'+key},names[key]),close=make('button',{type:'button',className:'co-close','aria-label':'Close '+names[key]},'Close');
  const body=make('div',{className:'co-sheet-body'}),error=make('p',{className:'co-error',role:'status','aria-live':'polite',hidden:true}),done=make('button',{type:'button',className:'co-done'},'Done');
  body.append(error);dialog.append(make('header',{},title,close),body,make('footer',{},done));host.append(dialog);row.append(chip);
  chip.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();});
  for(const b of [close,done])b.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(!chip.hidden)chip.focus({preventScroll:true});});
  chips[key]={node:chip,status};sheets[key]=dialog;bodies[key]=body;errorNodes[key]=error;
 }
 const teamList=make('div',{className:'co-rows'}),lockList=make('div',{className:'co-rows'}),sum=make('p',{className:'co-sum',role:'status','aria-live':'polite'}),line=make('p',{className:'co-copy'});
 const treasury=make('select',{id:'qq-team-treasury','aria-label':'Treasury'});
 const teamToggle=make('input',{type:'checkbox',id:'qq-team-enabled'}),lockToggle=make('input',{type:'checkbox',id:'qq-locks-enabled'});
 const addTeam=make('button',{type:'button',className:'co-add'},'Add wallet'),addLock=make('button',{type:'button',className:'co-add'},'Add lock');
 bodies.team.prepend(make('p',{className:'co-copy'},COPY.teamSub),make('label',{className:'co-toggle'},teamToggle,'Team fee split'),teamList,addTeam,sum,make('label',{className:'co-label'},'Treasury (optional)',treasury),line);
 bodies.locks.prepend(make('p',{className:'co-copy'},CREATE_PAGE_COPY.lockIntro),make('label',{className:'co-toggle'},lockToggle,'Locks'),lockList,addLock,make('p',{className:'co-copy'},CREATE_PAGE_COPY.lockLimits));
 const rewardsSlot=make('div',{id:'qq-rewards-slot'}),antiSlot=make('div',{id:'qq-anti-slot'});bodies.rewards.prepend(rewardsSlot);bodies.anti.prepend(antiSlot);
 const predicted=make('div',{className:'co-predicted',hidden:true});host.append(predicted);
 const snapshot=()=>structuredClone(state);
 function changed(){errors=[];prediction=null;paint();onChange(snapshot());}
 function input(label,value,onInput,attrs={}){const control=make('input',{value,...attrs});control.addEventListener('input',()=>{onInput(control.value);changed();});return make('label',{className:'co-label'},label,control);}
 function rows(){
  teamList.replaceChildren(...state.teamRows.map((r,i)=>{
   const remove=make('button',{type:'button',className:'co-remove','aria-label':'Remove wallet '+(i+1)},'Remove');remove.onclick=()=>{state.teamRows.splice(i,1);if(state.treasury===i)state.treasury=null;else if(state.treasury>i)state.treasury--;rows();changed();};
   return make('div',{className:'co-row','data-team-row':String(i)},input('Wallet '+(i+1),r.wallet,v=>r.wallet=v,{placeholder:'0x…',spellcheck:false,autocomplete:'off','data-team-wallet':String(i)}),input('Share %',r.percent,v=>r.percent=v,{inputMode:'decimal','data-team-percent':String(i)}),remove);
  }));
  treasury.replaceChildren(make('option',{value:''},'None'),...state.teamRows.map((r,i)=>make('option',{value:String(i)},'Wallet '+(i+1))));treasury.value=state.treasury==null?'':String(state.treasury);
  lockList.replaceChildren(...state.lockRows.map((r,i)=>{
   const select=make('select',{'aria-label':'Lock length '+(i+1),'data-lock-months':String(i)},...[1,3,6,12].map(n=>make('option',{value:String(n)},n+' month'+(n===1?'':'s'))));select.value=r.months;select.onchange=()=>{r.months=select.value;changed();};
   const remove=make('button',{type:'button',className:'co-remove','aria-label':'Remove allocation '+(i+1)},'Remove');remove.onclick=()=>{state.lockRows.splice(i,1);rows();changed();};
   return make('div',{className:'co-row co-lock-row','data-lock-row':String(i)},input('Wallet '+(i+1),r.wallet,v=>r.wallet=v,{placeholder:'0x…',spellcheck:false,autocomplete:'off','data-lock-wallet':String(i)}),input('Supply %',r.percent,v=>r.percent=v,{inputMode:'decimal','data-lock-percent':String(i)}),make('label',{className:'co-label'},'Lock length',select),remove);
  }));
 }
 teamToggle.onchange=()=>{state.teamEnabled=teamToggle.checked;changed();};lockToggle.onchange=()=>{state.locksEnabled=lockToggle.checked;changed();};
 treasury.onchange=()=>{state.treasury=treasury.value===''?null:Number(treasury.value);changed();};
 addTeam.onclick=()=>{if(state.teamRows.length<10){state.teamRows.push({wallet:'',percent:''});rows();changed();teamList.lastElementChild.querySelector('input').focus();}};
 addLock.onclick=()=>{if(state.lockRows.length<5){state.lockRows.push({wallet:'',percent:'10',months:'1'});rows();changed();lockList.lastElementChild.querySelector('input').focus();}};
 function paint(){
  const blocked=teamBlockedByKit(context.kitId);if(blocked&&state.teamEnabled){state.teamEnabled=false;teamToggle.checked=false;}
  const visible=optionVisibility(context.chainId),total=state.teamRows.reduce((n,r)=>n+(percentBps(r.percent)||0),0),locked=state.lockRows.reduce((n,r)=>n+(percentBps(r.percent)||0),0);
  const statuses={team:state.teamEnabled?'On · '+state.teamRows.length+(state.teamRows.length===1?' wallet':' wallets'):'Off',locks:state.locksEnabled?'On · '+locked/100+'% locked':'Off',rewards:context.rewards?'On · '+context.shareBps/100+'% to stakers':'Off',anti:context.kit!=='Plain token'?'On · '+context.kit:'Off'};
  reason.textContent=TEAM_KIT_COPY.teamHidden;reason.hidden=!(visible.team&&blocked);
  for(const key of Object.keys(names)){chips[key].node.hidden=!visible[key]||(key==='team'&&blocked);chips[key].node.disabled=context.busy;chips[key].status.textContent=statuses[key];chips[key].node.setAttribute('aria-label',names[key]+' · '+statuses[key]);chips[key].node.dataset.on=String(statuses[key]!=='Off');if(!visible[key]&&sheets[key].open)sheets[key].close();}
  sum.textContent='Total '+total/100+'% / 100%';sum.dataset.valid=String(total===10000);
  const team=optionsToSuite(state).team;line.textContent=state.teamEnabled&&team.wallets.every(w=>/^0x[0-9a-f]{40}$/i.test(w))&&team.wallets.length&&team.shares.every(Number.isFinite)?teamLine({...team,treasury:team.treasury??255}):'';
  addTeam.disabled=context.busy||state.teamRows.length>=10;addLock.disabled=context.busy||state.lockRows.length>=5;
  for(const control of [...teamList.querySelectorAll('input,button'),...lockList.querySelectorAll('input,select,button'),teamToggle,lockToggle,treasury])control.disabled=context.busy;
  for(const key of Object.keys(names)){const fields=key==='team'?['team']:key==='locks'?['allocation','lock']:key==='rewards'?['rewards','rewardQuote']:[];const found=errors.filter(e=>fields.includes(e.field)||!['team','allocation','lock','rewards','rewardQuote'].includes(e.field)&&key===(state.teamEnabled?'team':'locks'));errorNodes[key].textContent=[...new Set(found.map(pageMessage))].join(' ');errorNodes[key].hidden=!found.length;}
 }
 function adopt(node,slot){if(node&&node.parentNode!==slot)slot.append(node);}
 rows();paint();
 return {snapshot,get predicted(){return prediction;},active:chain=>usesSuiteOptions(state,chain),open:key=>chips[key].node.click(),close:key=>sheets[key].close(),
  sync(next,{rewards,anti,teamBuy,round,firstBuy}={}){context={...context,...next};adopt(rewards,rewardsSlot);adopt(anti,antiSlot);const more=doc.getElementById('qq-more-options-body');if(more){adopt(teamBuy,more);adopt(round,more);}const first=doc.getElementById('qq-firstbuy-body');if(first)adopt(firstBuy,first);paint();},
  showErrors(list,{open=false}={}){errors=list;paint();if(open&&list.length)this.open(list.some(e=>e.field==='allocation'||e.field==='lock')?'locks':'team');},
  showPredicted(value){prediction=value;predicted.hidden=!value;predicted.replaceChildren();if(value){for(const [label,address]of [['Token',value.token],['Team split',value.split]]){if(label==='Team split'&&!state.teamEnabled)continue;predicted.append(make('p',{},label,make('code',{},address)));}}},
 };
}

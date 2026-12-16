import {createFirstRunController,firstRunOwner,FIRST_RUN_MONEY} from './qx-first-run-controller.mjs';
import {FIRST_RUN_STEPS as STEPS,FIRST_RUN_FOOTER} from './qx-first-run-model.mjs';
import {FIRST_RUN_COINS,firstRunHome,saveFirstRunHome} from "/qx-first-run-home.safe9-082a6a51da.session-59e4618ee381.walletpoll-5610E4E8.walletloop-4b8326093515.ink-7af516aa-024d66e7b6c7.mjs";
import {observeFirstRunSolana,allowFirstRunWalletSheet,firstRunSolanaChip,firstRunSolanaPendingText,firstRunHomeFeedback,firstRunHomeFailure,SOLANA_HOME_HINT} from './qx-first-run-solana.mjs';
import {firstRunPresets,saveFirstRunPresets} from './qx-first-run-presets.mjs';
import {firstRunDeposit,firstRunDepositLabel,firstRunQr,openFirstRunDeposit,connectFirstRunWallet,firstRunNativeSheet} from "/qx-first-run-deposit.safe9-356c9e138b.session-b824766f8119.walletpoll-A74200B9.walletloop-a42af6f26d19.ink-7af516aa-620eb7ffde99.mjs";
import {mountFirstRunSwipe} from './qx-first-run-swipe.mjs';
import {installFirstRunSheet} from './qx-first-run-layout.mjs';
const ALLOWED=Object.freeze({bring:'bring-r5',perps:'perps-r2',qproof:'qproof'});
const path=value=>{if(typeof value!=='string'||value.length>500||!value.startsWith('/')||value.startsWith('//'))return null;try{const u=new URL(value,'https://qhooks.com');return u.origin==='https://qhooks.com'&&!u.search&&!u.hash&&!u.pathname.startsWith('/api/')?u.pathname:null;}catch{return null;}};
export function firstRunMedia(media={}){
 const take=(kind,item)=>{if(!item||item.approved!==true||item.id!==ALLOWED[kind])return null;const poster=path(item.poster),mp4=path(item.mp4),webm=path(item.webm);if(!poster||!mp4&&!webm)return null;return{id:item.id,kind,poster,mp4,webm,title:kind==='bring'?'Bring traders':kind==='perps'?'Perps':'QProof',href:kind==='bring'?'/me#qa-rewards':kind==='perps'?'/perps':'/qproof'};};
 return Object.fromEntries(Object.keys(ALLOWED).map(kind=>[kind,take(kind,media[kind])]));
}
export function firstRunReferralLink(result,context){
 if(!result||result.family!==context.family||result.owner!==context.owner||typeof result.url!=='string')throw Error('Your referral link could not be verified.');let u;try{u=new URL(result.url);}catch{throw Error('Your referral link could not be read.');}const ref=u.searchParams.get('ref');if(u.origin!=='https://qhooks.com'||u.username||u.password||u.hash||u.pathname!=='/terminal'||ref!==(context.family==='evm'?context.owner:context.address))throw Error('The referral link does not match your wallet.');return u.href;
}
export function firstRunCanCopyReferral(owner,capabilities={}){
 return firstRunOwner(owner)?.family==='evm'&&typeof capabilities.referralLink==='function';
}
export function mountFirstRun({document:doc=globalThis.document,window:win=globalThis.window,owner=null,capabilities={},stateStore,onApplySafeStart,onStartTrading,onClose,media={},autoOpen=true,storage}={}){
 if(!doc?.body||!win)throw Error('The tour needs an open QHooks page.');
 installFirstRunSheet(doc);
 const h=(tag,attrs={},...children)=>{const node=doc.createElement(tag);for(const[key,value]of Object.entries(attrs)){if(value==null||value===false)continue;if(key==='class')node.className=value;else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);else node.setAttribute(key,value===true?'':String(value));}node.append(...children.flat().filter(x=>x!=null));return node;};
 const prefStore=storage===undefined?(()=>{try{return win.localStorage;}catch{return null;}})():typeof storage==='function'?storage():storage;
 const approved=firstRunMedia(media),releases=['perps','qproof','bring'].map(kind=>approved[kind]).filter(Boolean),controller=createFirstRunController({owner,stateStore,storage:prefStore,autoOpen,releases,onStartTrading,onClose});
 const dialog=h('dialog',{class:'qfr','data-sheet':'v2',role:'dialog','aria-modal':'true','aria-labelledby':'qfr-title','aria-describedby':'qfr-copy'}),top=h('header',{class:'qfr-top'}),progress=h('nav',{class:'qfr-progress','aria-label':'Tour steps'}),skip=h('button',{type:'button',class:'qfr-skip',onclick:()=>controller.close('skipped')},'Skip'),scroll=h('div',{class:'qfr-scroll'}),visual=h('div',{class:'qfr-visual'}),content=h('section',{class:'qfr-content'}),title=h('h2',{id:'qfr-title',tabindex:'-1'}),copy=h('p',{id:'qfr-copy'}),extra=h('div',{class:'qfr-extra'}),status=h('p',{class:'qfr-status',role:'status','aria-live':'polite'}),footer=h('footer',{class:'qfr-footer'}),back=h('button',{type:'button',class:'qfr-button qfr-secondary qfr-back',onclick:()=>{const s=controller.snapshot();if(s.optional==='profile'&&s.profilePhase==='social')controller.profilePhase('media');else if(s.optional==='profile'&&profileHandle?.pending)controller.notice('Wait for your picture, banner or save to finish. You can still skip.');else if(s.optional){if(s.afterTour)controller.step(3);else controller.optional(null);}else if(s.mode==='whats-new')controller.openTour();else controller.step(s.step-1);}},'Back'),primary=h('button',{type:'button',class:'qfr-button qfr-primary'},'Next');
 const stepButtons=STEPS.map((step,i)=>h('button',{type:'button','aria-label':'Step '+(i+1)+': '+step.name,onclick:()=>controller.step(i)},h('span',{'aria-hidden':'true'})));progress.append(...stepButtons);
 const trust=h('p',{class:'qfr-trust'},FIRST_RUN_FOOTER);
 top.append(progress,back,skip);content.append(title,copy,extra,status);scroll.append(visual,content);footer.append(trust,primary);dialog.append(top,scroll,footer);doc.body.append(dialog);
 let requestedFocus=null,previousFocus=null,bodyKey='',cleanup=()=>{},disposed=false,showing=false,primaryAction=()=>{},optionalRevision=0,playing=[],pendingNativeCloses=0,profileHandle=null,profileSteps=null,profilePhases=false,lastProfilePhase='';
 const rm=win.matchMedia?.('(prefers-reduced-motion: reduce)'),saveData=win.navigator?.connection?.saveData===true;
 const button=(text,fn,secondary=true)=>h('button',{type:'button',class:'qfr-button '+(secondary?'qfr-secondary':'qfr-primary'),'data-qfr-action':'',onclick:fn},text);
 function clean(){optionalRevision++;cleanup();cleanup=()=>{};profileHandle=null;profileSteps=null;profilePhases=false;lastProfilePhase='';for(const video of playing){video.pause();video.removeAttribute('src');for(const source of video.querySelectorAll('source'))source.removeAttribute('src');video.load();}playing=[];}
 function pauseMedia(){for(const video of playing)video.pause();}
 function releaseMedia(){for(const v of playing){v.pause();v.removeAttribute('src');for(const source of v.querySelectorAll('source'))source.removeAttribute('src');v.load();v.remove();}playing=[];}
 function playMedia(){const s=controller.snapshot();if(disposed||!s.open||s.suspended||doc.hidden||rm?.matches||saveData)return;for(const video of playing)void video.play().catch(()=>{});}
 function video(item){const v=h('video',{poster:item.poster,loop:true,muted:true,playsinline:true,controls:true,preload:'none','aria-label':item.title+' product demonstration'});v.muted=true;if(item.webm)v.append(h('source',{src:item.webm,type:'video/webm'}));if(item.mp4)v.append(h('source',{src:item.mp4,type:'video/mp4'}));playing.push(v);return v;}
 function art(kind){
  const box=h('div',{class:'qfr-scene qfr-scene-'+kind,'aria-hidden':'true'});
  for(const label of kind==='balance'?['USDC · ETH · SOL','BALANCE']:kind==='presets'?['$10','$25','$100']:['30%','40%'])box.append(h('div',{class:'qfr-scene-card'},label));
  return box;
 }
 async function oneClickState(){if(typeof capabilities.oneClickStatus==='function')return capabilities.oneClickStatus();if(win.QHOneClick?.status)return win.QHOneClick.status();return (await import("/qx-oneclick.safe9-1c666702e1.session-2d62cd12e61b.walletpoll-91563F0C.walletloop-2c2ba4b7aa0a.ink-7af516aa-e1d973690646.mjs")).oneClickStatus();}
 async function openOneClick(ctx){
  if(typeof capabilities.openOneClick==='function')return capabilities.openOneClick(ctx);
  if(win.QHOneClick?.open){
   return firstRunNativeSheet(win,ctx,{open:()=>win.QHOneClick.open(),find:()=>doc.querySelector('.oc-scrim')});
  }
  throw Error('Open one-click in your trade ticket to choose your limits.');
 }
 async function copyReferral(){if(!firstRunCanCopyReferral(controller.snapshot().owner,capabilities)){controller.notice('Connect your wallet to copy your link.');return;}await controller.action(async ctx=>{const result=await capabilities.referralLink(ctx);ctx.assertCurrent();const link=firstRunReferralLink(result,ctx);try{await win.navigator.clipboard.writeText(link);ctx.assertCurrent();return true;}catch(error){ctx.assertCurrent();const field=h('input',{class:'qfr-link',value:link,readonly:true,'aria-label':'Your referral link'});extra.querySelector('.qfr-link')?.remove();extra.append(field);field.focus();field.select();throw Error('Select and copy your referral link.');}},{success:'Your referral link is copied.'});}
 function build(s){
  clean();visual.replaceChildren();extra.replaceChildren();title.textContent='';copy.textContent='';copy.style.whiteSpace='normal';primaryAction=()=>controller.step(s.step+1);primary.textContent='Next';visual.hidden=false;
  if(s.optional){
   const profile=s.optional==='profile';visual.hidden=true;title.textContent=profile?'Your social profile.':'Choose what to share.';copy.textContent=profile?'Optional. Add a picture and banner, then a bio or verified X account.':'Nothing is shared until you choose and save.';
   const target=h('div',{class:'qfr-optional'});if(profile){profileSteps=h('nav',{class:'qfr-profile-progress','aria-label':'Profile setup steps',hidden:true},...[
    ['media','4a · Picture & banner'],['social','4b · Bio & X']
   ].map(([phase,label])=>h('button',{type:'button',class:'qfr-profile-step','data-profile-phase':phase,'data-qfr-action':'',onclick:()=>controller.profilePhase(phase)},label)));extra.append(profileSteps);}
   extra.append(target);primary.textContent='Continue';primaryAction=()=>{const current=controller.snapshot();if(profile&&profilePhases&&current.profilePhase==='media'){controller.profilePhase('social');return;}if(profile&&profileHandle?.pending){controller.notice('Wait for your picture, banner or save to finish. You can still skip.');return;}if(current.afterTour){controller.continueAfterTour();return;}if(profile){if(capabilities.roomsAvailable===true&&typeof capabilities.mountRooms==='function')controller.optional('rooms');else controller.step(3);}else controller.optional(null);};
   const mount=profile?capabilities.mountProfile:capabilities.mountRooms;
   if(typeof mount==='function'){const mine=optionalRevision,base=controller.capture(),ctx={...base,profilePhase:s.profilePhase,assertCurrent(){base.assertCurrent();if(disposed||mine!==optionalRevision||!controller.snapshot().open)throw Error('This profile setup was closed.');}};
    const runNativeAction=task=>{ctx.assertCurrent();return controller.action(async native=>{ctx.assertCurrent();const result=await task(native);ctx.assertCurrent();return result;},{native:true,rethrow:true});};
    Promise.resolve().then(()=>{ctx.assertCurrent();return mount(target,{...ctx,runNativeAction,openNative:runNativeAction});}).then(result=>{const dispose=typeof result==='function'?result:()=>result?.dispose?.();if(disposed||mine!==optionalRevision){dispose();return;}cleanup=dispose;if(profile){profileHandle=result;profilePhases=typeof profileHandle?.setPhase==='function';profileSteps.hidden=!profilePhases;if(profilePhases){profileHandle.setPhase(controller.snapshot().profilePhase);copy.textContent=controller.snapshot().profilePhase==='media'?'Add a picture and banner. Both are optional; Save publishes your profile.':'Add a bio or link your verified X account. Both are optional.';}else copy.textContent='Open your profile to make optional changes.';}}).catch(error=>{if(!disposed&&mine===optionalRevision)controller.notice(error?.message||'This setup could not open. You can continue.');});
   }else if(profile&&typeof capabilities.profileHref==='function'){
    try{const proposed=capabilities.profileHref(controller.capture()),url=new URL(proposed,'https://qhooks.com');if(url.origin==='https://qhooks.com'&&url.pathname==='/profile'&&url.searchParams.get('wallet')===s.owner?.owner)target.append(h('a',{class:'qfr-button qfr-secondary',href:url.pathname+url.search+url.hash,onclick:()=>controller.close('completed')},'Open your profile'));}catch{}
   }return;
  }
  if(s.mode==='whats-new'){
   title.textContent="See what's new.";copy.textContent='A quick look at the latest QHooks tools.';const latest=releases.slice(0,3);if(latest.length){visual.append(video(latest[0]));extra.append(h('div',{class:'qfr-release-list'},...latest.map((item,i)=>button(item.title,()=>{releaseMedia();visual.replaceChildren(video(item));controller.notice(item.kind==='bring'?FIRST_RUN_MONEY.bring:item.kind==='perps'?'Explore perpetual markets.':'Check a token before you trade.');playMedia();}))));}else{visual.hidden=true;copy.textContent='Read the latest QHooks updates.';}extra.append(h('a',{class:'qfr-text-link',href:'/changelog'},'Open changelog'));primary.textContent='Start trading';primaryAction=()=>controller.startTrading();return;
  }
  const step=STEPS[s.step];title.textContent=step.title;copy.textContent=step.body;
  copy.style.whiteSpace='pre-line';
  if(s.step===0){
   visual.append(art('balance'));
   const ctx=controller.capture();let selected=firstRunHome(ctx.owner,prefStore,{balance:win.QHBalance?.get?.()});
   const picker=h('div',{class:'qfr-home-picker',role:'group','aria-label':'Home coin'}),deposit=h('section',{class:'qfr-deposit','data-qfr-deposit':'','aria-label':'Deposit'});
   function paintDeposit(){
    const info=firstRunDeposit(selected,{owner:s.owner,target:win});deposit.setAttribute('data-chain',info.chainId);deposit.replaceChildren();
    if(!info.address){
     const prompt=h('div',{class:'qfr-deposit-empty'},h('p',{},'Connect a wallet to see your deposit address'),connectFamily?null:button('Connect wallet',()=>controller.action(ctx=>connectFirstRunWallet(win,ctx,info.family),{native:true})));deposit.append(prompt);return;
    }
    const address=h('code',{},firstRunDepositLabel(info.address,info.family)),copyAddress=button('Copy',()=>controller.action(async ctx=>{ctx.assertCurrent();const current=firstRunDeposit(selected,{owner:controller.snapshot().owner,target:win});if(current.address!==info.address)throw Error('Your deposit address changed. Review it before copying.');try{await win.navigator.clipboard.writeText(info.address);ctx.assertCurrent();}catch{ctx.assertCurrent();const field=h('input',{class:'qfr-link',value:info.address,readonly:true,'aria-label':'Full deposit address'});deposit.querySelector('.qfr-link')?.remove();deposit.append(field);field.focus();field.select();throw Error('Select and copy your deposit address.');}},{success:'Deposit address copied.'})),actions=h('div',{class:'qfr-deposit-actions'},button('Add funds',()=>controller.action(ctx=>typeof capabilities.openDeposit==='function'?capabilities.openDeposit(ctx):openFirstRunDeposit(win,ctx),{native:true})));
    deposit.append(firstRunQr(doc,info.address),h('div',{class:'qfr-deposit-info'},h('p',{},info.network+' · '+selected.asset),h('div',{class:'qfr-deposit-address'},address,copyAddress),actions));
   }
   let solPending=false,connectFamily=null;
   const hint=h('p',{class:'qfr-solana-hint',role:'status','aria-live':'polite',hidden:true},SOLANA_HOME_HINT),recovery=h('div',{class:'qfr-home-recovery','data-qfr-home-recovery':''});
   let signer=null;signer=observeFirstRunSolana(win,()=>{if(signer)paint();});
   function paint(){
    const busy=controller.snapshot().busy,available=signer.available();
    for(const node of picker.children){
     if(node.dataset.home==='SOL'){const chip=firstRunSolanaChip({pending:solPending,selected:selected.asset==='SOL',available});node.dataset.qfrUnavailable=String(!available);node.dataset.qfrPending=String(solPending);node.disabled=busy||chip.disabled;node.setAttribute('aria-pressed',String(chip.pressed));node.textContent=chip.label;}
     else{node.disabled=busy;node.setAttribute('aria-pressed',String(!solPending&&node.dataset.home===selected.asset));node.textContent=node.dataset.home;}
    }
    hint.textContent=solPending?firstRunSolanaPendingText(win):SOLANA_HOME_HINT;hint.hidden=!FIRST_RUN_COINS.includes('SOL')||!solPending&&available;
    recovery.replaceChildren();if(connectFamily)recovery.append(button('Connect wallet',()=>controller.action(context=>connectFirstRunWallet(win,context,connectFamily),{native:true,success:controller.snapshot().error||controller.snapshot().message})));
    paintDeposit();for(const node of [...deposit.querySelectorAll('button'),...recovery.querySelectorAll('button')])node.disabled=busy;
   }
   for(const coin of FIRST_RUN_COINS)picker.append(h('button',{type:'button',class:'qfr-button qfr-secondary','data-home':coin,'data-qfr-action':'',onclick:()=>controller.action(async context=>{
    const previous=selected;connectFamily=null;solPending=coin==='SOL';paint();
    const restoreSheet=coin==='SOL'?allowFirstRunWalletSheet(win,dialog,{isCurrent:()=>!disposed&&controller.snapshot().open&&!context.signal.aborted,beforeClose:()=>pendingNativeCloses++}):()=>{};
    try{const result=await saveFirstRunHome(context.owner,coin,{store:prefStore,current:selected,signal:context.signal,assertCurrent:context.assertCurrent,target:win,onLocalSave:pref=>{context.assertCurrent();selected=pref;solPending=false;connectFamily=null;paint();if(coin!=='SOL')controller.notice('Home saved.');}});context.assertCurrent();selected=result.pref;solPending=false;paint();}
    catch(error){selected=previous;solPending=false;connectFamily=firstRunHomeFeedback(error).connectFamily;paint();throw firstRunHomeFailure(error);}finally{restoreSheet();}
   },{success:'Home saved.'})},coin));
   paint();extra.append(picker,hint,deposit);status.after(recovery);cleanup=()=>{signer.dispose();recovery.remove();};
  }
  if(s.step===1){
   visual.append(art('presets'));
   const values=firstRunPresets(s.owner?.owner,prefStore),group=h('div',{class:'qfr-presets',role:'group','aria-label':'USD buy presets'}),inputs=values.map((value,i)=>h('input',{type:'text',inputmode:'decimal',value,'data-qfr-preset':i,'aria-label':'Buy amount '+(i+1)+' in USD',autocomplete:'off'}));
   for(const input of inputs)group.append(h('label',{},h('span',{'aria-hidden':'true'},'$'),input));extra.append(group);
   primary.textContent='Save';primaryAction=()=>controller.action(ctx=>{ctx.assertCurrent();return saveFirstRunPresets(ctx.owner,inputs.map(input=>input.value),{store:prefStore,target:win});},{advance:true,success:'Buy amounts saved.'});
  }
  if(s.step===2){
   const swipe=mountFirstRunSwipe(visual,{document:doc,window:win,amount:firstRunPresets(s.owner?.owner,prefStore)[1]});const mine=optionalRevision;
   let oneClickOn=false,refreshSequence=0;
   const refresh=()=>{const run=++refreshSequence;void oneClickState().then(value=>{if(!disposed&&mine===optionalRevision&&run===refreshSequence){oneClickOn=value?.on===true;primary.textContent=oneClickOn?'Next':'Turn on one-click';}}).catch(()=>{});};
   primary.textContent='Turn on one-click';primaryAction=()=>{
    if(oneClickOn){controller.step(3);return;}
    if(!win.QHOneClick?.open&&typeof capabilities.openOneClick!=='function'){
     if(extra.querySelector('.qx-oneclick')){extra.querySelector('input')?.focus();return;}
     void controller.action(async ctx=>{const m=await import("/qx-oneclick.safe9-1c666702e1.session-2d62cd12e61b.walletpoll-91563F0C.walletloop-2c2ba4b7aa0a.ink-7af516aa-e1d973690646.mjs");ctx.assertCurrent();const host=h('div',{style:'width:100%'});extra.append(host);const dispose=m.mountOneClickToggle(host,{doc});const prior=cleanup;cleanup=()=>{prior();dispose();host.remove();};});return;
    }
    void controller.action(openOneClick,{native:true}).then(refresh);
   };
   win.addEventListener('qh-oneclick',refresh);cleanup=()=>{swipe.dispose();win.removeEventListener('qh-oneclick',refresh);};refresh();
  }
  if(s.step===3){
   visual.append(art('cashback'));
   if(firstRunCanCopyReferral(s.owner,capabilities))extra.append(button('Copy my link',copyReferral));
   primary.textContent='Start trading';primaryAction=()=>controller.completeTour({profile:!!s.owner&&(typeof capabilities.mountProfile==='function'||typeof capabilities.profileHref==='function'),rooms:!!s.owner&&capabilities.roomsAvailable===true&&typeof capabilities.mountRooms==='function'});
  }
 }
 primary.addEventListener('click',()=>primaryAction());
 const unsubscribe=controller.subscribe(s=>{
  if(disposed)return;const key=[s.owner?.owner,s.mode,s.step,s.optional].join(':');if(s.open&&key!==bodyKey){bodyKey=key;build(s);scroll.scrollTop=0;}if(s.optional==='profile'&&profileSteps){for(const b of profileSteps.children)b.setAttribute('aria-current',b.dataset.profilePhase===s.profilePhase?'step':'false');if(lastProfilePhase!==s.profilePhase){lastProfilePhase=s.profilePhase;if(profilePhases)copy.textContent=s.profilePhase==='media'?'Add a picture and banner. Both are optional; Save publishes your profile.':'Add a bio or link your verified X account. Both are optional.';profileHandle?.setPhase?.(s.profilePhase);scroll.scrollTop=0;if(dialog.open)title.focus({preventScroll:true});}}for(let i=0;i<stepButtons.length;i++){stepButtons[i].setAttribute('aria-current',String(s.mode==='tour'&&i===s.step?'step':'false'));stepButtons[i].classList.toggle('is-past',s.mode==='tour'&&i<s.step);stepButtons[i].disabled=s.busy;}progress.hidden=s.mode==='whats-new';back.hidden=!s.optional&&(s.mode==='whats-new'||s.step===0);back.disabled=primary.disabled=s.busy;for(const node of dialog.querySelectorAll('[data-qfr-action],[data-qfr-preset]'))node.disabled=s.busy||node.dataset.qfrUnavailable==='true';status.textContent=s.error||s.message;status.classList.toggle('is-error',!!s.error);dialog.setAttribute('aria-busy',String(s.busy));
  if(s.open&&!s.suspended){if(!dialog.open){if(!showing){previousFocus=requestedFocus||doc.activeElement;requestedFocus=null;}dialog.showModal();showing=true;title.focus({preventScroll:true});}playMedia();}else{pauseMedia();if(dialog.open){pendingNativeCloses++;dialog.close();}if(!s.open){clean();bodyKey='';if(showing&&previousFocus?.isConnected&&previousFocus.getClientRects?.().length&&!dialog.contains(previousFocus)&&(doc.activeElement===doc.body||dialog.contains(doc.activeElement)))previousFocus.focus?.({preventScroll:true});showing=false;}}
 });
 dialog.addEventListener('keydown',event=>{if(event.key!=='Tab'||!dialog.open||controller.snapshot().suspended)return;const nodes=[...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,video[controls],[tabindex]')].filter(node=>node.tabIndex>=0&&node.getClientRects().length&&!node.hidden);if(!nodes.length){event.preventDefault();title.focus();return;}const at=nodes.indexOf(doc.activeElement),next=event.shiftKey?(at<=0?nodes.at(-1):nodes[at-1]):nodes[(at+1)%nodes.length];event.preventDefault();next.focus();});
 dialog.addEventListener('cancel',event=>{event.preventDefault();controller.close('skipped');});dialog.addEventListener('close',()=>{if(pendingNativeCloses){pendingNativeCloses--;return;}const s=controller.snapshot();if(s.open&&!s.suspended)controller.close('skipped');});const visible=()=>doc.hidden?pauseMedia():playMedia(),motion=()=>rm?.matches?pauseMedia():playMedia();doc.addEventListener('visibilitychange',visible);rm?.addEventListener?.('change',motion);
 return Object.freeze({openTour(invoker){requestedFocus=invoker?.currentTarget||invoker?.returnFocus||null;return controller.openTour();},openWhatsNew(invoker){requestedFocus=invoker?.currentTarget||invoker?.returnFocus||null;return controller.openWhatsNew();},close:controller.close,setOwner:controller.setOwner,status:controller.snapshot,subscribe:controller.subscribe,element:dialog,dispose(){if(disposed)return;disposed=true;unsubscribe();clean();controller.dispose();doc.removeEventListener('visibilitychange',visible);rm?.removeEventListener?.('change',motion);if(dialog.open){pendingNativeCloses++;dialog.close();}dialog.remove();}});
}

// Tiny shared boot. Wallet/session/editor/SDK modules stay behind verified owner
// admission or an explicit Tour action; guest pages start no new request.
import {SAFE_START,SAFE_START_SUMMARY,safeStartSelection,markSafeStart,filterOwner,readDiscoveryFilters,writeDiscoveryFilters} from './qx-safe-start.mjs';
const KEY=Symbol.for('qhooks.first-run.runtime.v1');
const canonical=(family,value)=>family==='solana'?/^solana:[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value||'')?value:/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value||'')?'solana:'+value:null:/^0x[\da-f]{40}$/i.test(value||'')?value.toLowerCase():null;
export function firstRunContext(target=globalThis.window){return target?.[KEY]?.identity||null;}
export function firstRunReturnFocus(target=globalThis.window,preferred=null){
 const doc=target?.document;if(!doc)return null;const candidates=[preferred,doc.getElementById('qhc-trigger'),doc.getElementById('qxt-connect'),...doc.querySelectorAll('[aria-controls="qa-menu"]')];
 return candidates.find(node=>node&&!node.hidden&&!node.disabled&&node.getClientRects?.().length&&target.getComputedStyle(node).visibility!=='hidden')||null;
}

export function firstRunRuntime(target=globalThis.window){
 if(!target?.document)return null;if(target[KEY])return target[KEY];
 const doc=target.document,state={sources:new Map(),sequence:0,bound:new WeakMap(),identity:null,ui:null,pending:null,generation:0,autoTimer:null,seenAuto:new Set(),status:null};target[KEY]=state;
 const emit=()=>{doc.dispatchEvent(new CustomEvent('qhooks:first-run-owner',{detail:{owner:state.identity?.owner||null}}));doc.dispatchEvent(new CustomEvent('qhooks:first-run-status',{detail:{owner:state.identity?.owner||null,newCount:state.status?.unseenReleaseIds?.length||0}}));};
 const storage=()=>{try{return target.localStorage;}catch{return null;}};
 function authHeaders(owner){try{const who=state.identity;if(who?.owner!==owner)return{};const raw=JSON.parse(storage()?.getItem(who.family==='solana'?'qhooks:solana-profile-session:v1':'qhooks:board-session:v1')||'null');return raw?.wallet===owner&&Number.isFinite(raw.expiresAt)&&raw.expiresAt>Date.now()&&typeof raw.token==='string'&&raw.token.length>0&&raw.token.length<1000?{authorization:'Bearer '+raw.token}:{};}catch{return{};}}
 const available=()=>!doc.hidden&&![...doc.querySelectorAll('dialog[open]:not(.qfr),[role="dialog"][aria-modal="true"]:not(.qfr)')].some(node=>!node.hidden&&node.getClientRects().length&&target.getComputedStyle(node).visibility!=='hidden')&&!/^#(?:m|t)=/.test(target.location.hash);
 function schedule(){
  clearTimeout(state.autoTimer);if(!state.identity||state.seenAuto.has(state.identity.owner))return;const version=state.generation;
  const admitted=()=>version===state.generation&&state.identity&&!state.seenAuto.has(state.identity.owner)&&available();
  state.autoTimer=setTimeout(()=>{if(!admitted())return;void ensure().then(ui=>{
   if(!ui||!admitted())return;const s=ui.status();if(s.loading||s.open)return;
   state.seenAuto.add(state.identity.owner);if(!s.completed)ui.openTour({returnFocus:firstRunReturnFocus(target)});else if(s.unseenReleaseIds.length)ui.openWhatsNew({returnFocus:firstRunReturnFocus(target)});
  }).catch(()=>{});},500);
 }
 async function ensure(){
  if(state.ui)return state.ui;if(state.pending)return state.pending;const version=state.generation;
  state.pending=(async()=>{
   const [{mountFirstRun},{createFirstRunState},{FIRST_RUN_MEDIA}]=await Promise.all([import("/qx-first-run.safe9-0a08e2deac.session-dd5f66b7a89e.walletpoll-FD556738.walletloop-3c2fb3342fb7.ink-7af516aa-982aceb3f412.mjs"),import('./qx-first-run-state.mjs'),import('./qx-first-run-media.mjs')]);
   if(version!==state.generation)return null;
   await Promise.all(['/qx-first-run.css','/qx-first-run-integration.css'].map(href=>new Promise(resolve=>{if(doc.querySelector('link[href="'+href+'"]'))return resolve();const l=doc.createElement('link');l.rel='stylesheet';l.href=href;l.onload=l.onerror=resolve;doc.head.append(l);})));if(version!==state.generation)return null;
   const store=createFirstRunState({owner:()=>state.identity?.owner,authHeaders,storage});
   const still=ctx=>{ctx.assertCurrent();if(ctx.owner!==state.identity?.owner)throw Error('Your wallet changed.');};
   function profileSheet(){return new Promise((resolve,reject)=>{let link=doc.querySelector('link[href="/qx-member-profile.css"]');if(link?.sheet){resolve();return;}const fresh=!link;if(fresh){link=doc.createElement('link');link.rel='stylesheet';link.href='/qx-member-profile.css';}const finish=error=>{clearTimeout(timer);link.removeEventListener('load',loaded);link.removeEventListener('error',failed);error?reject(error):resolve();},loaded=()=>finish(),failed=()=>{if(fresh)link.remove();finish(Error('The profile form could not load. You can continue or reopen it.'));},timer=setTimeout(failed,2500);link.addEventListener('load',loaded,{once:true});link.addEventListener('error',failed,{once:true});if(fresh)doc.head.append(link);});}
   async function realCapabilities(ctx,profile=false){still(ctx);if(profile){await profileSheet();still(ctx);}const [{createFirstRunCapabilities},{getWalletHub},sessions]=await Promise.all([import('./qx-first-run-capabilities.ink-7af516aa-48d65d8653be.mjs'),import("/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.walletloop-4be472de037d.ink-7af516aa-b5514b5644e3.mjs"),profile?import("/qx-board-session.safe9-70a45ed72d.session-5214ef30ec28.walletpoll-6D43182F.walletloop-daecff36e8ff.ink-7af516aa-a9654deb7867.mjs"):Promise.resolve(null)]);still(ctx);return createFirstRunCapabilities({hub:getWalletHub(target),sessions,target});}
   const capabilities={
    canRevealKey:ctx=>ctx.family==='evm'&&ctx.kind==='embedded',
    async revealKey(ctx){return (await realCapabilities(ctx)).revealKey(ctx);},
    async mountProfile(element,ctx){still(ctx);if(ctx.family==='evm'){const dispose=await (await realCapabilities(ctx,true)).mountProfile(element,ctx);try{still(ctx);const scroll=element.closest('.qfr-scroll');if(scroll)scroll.scrollTop=0;element.closest('.qfr')?.querySelector('h2')?.focus({preventScroll:true});return dispose;}catch(error){dispose?.();throw error;}}const {profileUrl}=await import('./qx-profile-address.ink-7af516aa-2d071db5881a.mjs');still(ctx);const p=doc.createElement('p'),a=doc.createElement('a');p.textContent='Edit your Solana profile with your wallet’s message-signing connection.';a.textContent='Open your profile';a.href=profileUrl({wallet:ctx.owner,edit:true});a.addEventListener('click',()=>{still(ctx);state.ui?.close('skipped');});element.append(p,a);return()=>{p.remove();a.remove();};},
    mountSafeStartPreview(element,ctx){const selection=safeStartSelection(readDiscoveryFilters(storage(),ctx.owner)||{});const title=doc.createElement('strong');title.textContent='Safe-start selection';const grid=doc.createElement('div');grid.className='qfr-preview-grid';for(const [label,value] of [['Hide QProof Danger','On'],['Hide pulled LP','On'],['Unchecked tokens','Shown'],...(selection.liquidityMin?[['Your min liquidity, $',selection.liquidityMin]]:[]),...(selection.verifiedLiquidityOnly==='yes'?[['Your verified LP only','On']]:[])]){const row=doc.createElement('label'),name=doc.createElement('span'),input=doc.createElement('input');name.textContent=label;input.value=value;input.readOnly=true;input.tabIndex=-1;row.append(name,input);grid.append(row);}const note=doc.createElement('p');note.textContent=SAFE_START_SUMMARY;element.append(title,grid,note);return()=>element.replaceChildren();},
    ...(state.identity?.family==='evm'?{async referralLink(ctx){return (await realCapabilities(ctx)).referralLink(ctx);}}:{})
   };
   const ui=mountFirstRun({document:doc,window:target,owner:state.identity,stateStore:store,autoOpen:false,media:FIRST_RUN_MEDIA,capabilities,
    async onApplySafeStart(ctx){still(ctx);const {validateDiscoveryFilters}=await import('./qx-discovery-model.mjs');still(ctx);const filters=validateDiscoveryFilters(safeStartSelection(readDiscoveryFilters(storage(),ctx.owner)||{}));if(!writeDiscoveryFilters(storage(),ctx.owner,markSafeStart(filters)))throw Error('This device could not save these filters. You can still skip.');const request={owner:ctx.owner,filters};doc.dispatchEvent(new CustomEvent('qhooks:discovery-apply-safe-start',{detail:request}));if(doc.getElementById('qxt-discover')&&!request.result?.applied)throw Error(request.error||'Open the token list to apply these filters.');return request.result||{applied:true,filters,owner:ctx.owner};},
    onStartTrading(){if(!/^\/terminal(?:\.html)?\/?$/.test(target.location.pathname))target.location.assign('/terminal');},onClose:()=>emit()});
   if(version!==state.generation){ui.dispose();store.dispose();return null;}state.ui=ui;ui.subscribe(status=>{state.status=status;emit();if(!status.loading&&!status.open)schedule();});return ui;
  })().finally(()=>{if(version===state.generation)state.pending=null;});return state.pending;
 }
 state.update=(source,identity,activate=false)=>{const prior=state.sources.get(source);if(!activate&&identity&&prior?.owner===identity.owner&&prior.kind===identity.kind)return;if(identity)state.sources.set(source,{...identity,order:++state.sequence});else state.sources.delete(source);const next=[...state.sources.values()].sort((a,b)=>b.order-a.order)[0]||null;if(next?.owner===state.identity?.owner&&next?.kind===state.identity?.kind)return;state.generation++;state.pending=null;clearTimeout(state.autoTimer);state.ui?.dispose();state.ui=null;state.status=null;state.identity=next;emit();schedule();};
 state.open=async(mode,invoker,requestedOwner)=>{if(requestedOwner){const requested=canonical(String(requestedOwner).startsWith('solana:')?'solana':'evm',requestedOwner),entry=[...state.sources].find(([,who])=>who.owner===requested);if(!entry)return false;if(state.identity?.owner!==requested)state.update(entry[0],entry[1],true);}const generation=state.generation,owner=state.identity?.owner;
  // Manual intent owns admission before lazy imports; an already-delivered timer must also stand down.
  clearTimeout(state.autoTimer);if(owner)state.seenAuto.add(owner);
  const ui=await ensure();if(!ui||generation!==state.generation||owner!==state.identity?.owner||ui!==state.ui)return false;return mode==='whats-new'?ui.openWhatsNew(invoker):ui.openTour(invoker);};
 target.addEventListener('qhooks:first-run-context-request',emit);doc.addEventListener('qxt:discover',schedule);doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)schedule();});doc.addEventListener('close',schedule,true);target.addEventListener('pagehide',()=>clearTimeout(state.autoTimer));target.addEventListener('pageshow',schedule);
 return state;
}
export function bindFirstRunWallet(hub,{family='evm',target=globalThis.window}={}){const runtime=firstRunRuntime(target);if(!runtime||!hub?.subscribe)return()=>{};if(runtime.bound.has(hub))return()=>{};runtime.bound.set(hub,true);const stop=hub.subscribe(snapshot=>{const current=snapshot.current,owner=canonical(family,current?.owner||current?.address);runtime.update(hub,owner?{family,owner,kind:family==='evm'&&current.entry?.rdns==='io.qhooks.privy'?'embedded':'external'}:null);});return()=>{stop();runtime.bound.delete(hub);runtime.update(hub,null);};}
export function publishSolanaFirstRun(source,address,target=globalThis.window){const runtime=firstRunRuntime(target),owner=canonical('solana',address);runtime?.update(source,owner?{family:'solana',owner,kind:'external'}:null);}
export function openFirstRun(mode='tour',invoker,target=globalThis.window,owner){return firstRunRuntime(target)?.open(mode,invoker,owner)||Promise.resolve(false);}

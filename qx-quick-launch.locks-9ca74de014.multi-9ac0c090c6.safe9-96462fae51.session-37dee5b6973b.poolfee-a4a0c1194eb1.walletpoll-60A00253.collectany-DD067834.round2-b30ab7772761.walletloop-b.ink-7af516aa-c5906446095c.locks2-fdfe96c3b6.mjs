import {sendEvmTeamShares,teamPlans} from './qx-team-buy-evm.locks2-2d8b87f2a1.mjs';
import {launchOfCoin} from './qx-team-launch.locks2-5b558ecdb3.mjs';
import {ARB_RECAPTURE_EXECUTOR,enabled as arbAvailable,mountArbOption,launchRecapture,floorCall,canonicalFloorState,ensureCanonicalFloor} from './qx-token-launch-options.locks-347f4778dc.collectany-2A4299C2.ink-7af516aa-2b6dc4d136d6.mjs';
import {LAUNCHBUY_COPY,firstBuyAvailable,parseLaunchBuy,launchBuyValue,readLaunchBuy,launchBuyApproval,launchBuyAllowanceCall,simulateLaunchBuy} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {setGlossaryContext} from './qx-glossary-context.mjs';
import {kitTradeoff} from './qx-launch-kit-copy.mjs';
import {createFeePresentation} from './qx-create-fee-presentation.mjs';
import {evmModel,mountCreateModelPreview,mountChainModelLabels} from './qx-create-model-preview.ink-7af516aa-4e180cbe6cef.locks2-bdefe0f2ec.mjs';
import {validLaunchTicker,mountLaunchTickerInput} from './qx-launch-ticker.mjs';
import {launchReadiness,paintLaunchReadiness} from './qx-quick-launch-readiness.mjs';
import {launchIdentityDraft} from './qx-create-draft.mjs';
import {editableTokenProfileDraft} from "/qx-token-profile.safe9-dc4585030b.session-a718a417606b.walletpoll-841108C8.walletloop-202ba0547f45.ink-7af516aa-67554bed5411.locks2-4bee8fbb50.mjs";
import {paintQuickLaunchResult} from './qx-quick-launch-result.locks-244d33fbf3.multi-22051907b7.poolfee-d9551d862f1a.collectany-097B9F22.round2-650393c04f1d.admit-4cca3b8e-8cc31a8c.ink-7af516aa-fe6ed8b464fd.locks2-7327401fa7.mjs';
import {QUICK_LAUNCH_DEFAULTS,quickLaunchEntry} from './qx-quick-launch-defaults.mjs';
import {quickSplitPreview,splitPreviewNode} from './qx-create-split-preview.locks2-8156b12f2f.mjs';
import {prepareTokenBanner,uploadTokenBanner,LAUNCH_ICON_LIMIT} from './qx-token-banner.mjs';
import {readFactoryStart} from './qx-guided-start.locks-db27abf87c.multi-490f0e0de9.poolfee-a3a06a4ca397.collectany-10218AA3.round2-2a85c041a365.admit-4cca3b8e-1c477e26.ink-7af516aa-c0f09850b760.locks2-bfe7f9f629.mjs';
import {selectedStart,START_PRICE_HOLD} from './qx-guided-start-core.locks-538ed96d96.multi-f1504b691f.poolfee-48567cc026d9.collectany-FFF4C272.round2-f37b044b3a52.admit-4cca3b8e-7e34a543.ink-7af516aa-001320615d2b.locks2-f30c89d655.mjs';
import {assertQuickStart,startTierLabel,startCapText} from './qx-quick-start-check.locks-462f9e6cff.multi-77b789d4f7.poolfee-e2fa6b837b5b.collectany-48457558.round2-7b2049723233.admit-4cca3b8e-ff8ce59c.ink-7af516aa-56233a55c711.locks2-a3783438b1.mjs';
import {mountAnyTokenPicker,ANY_TOKEN_NOTE} from './qx-launch-any-token.multi-1c3eced59f.mjs';
import {appendArbRecaptureLine} from "/qx-create-display.locks-a6b4546964.safe9-27c2ee8105.session-7724c07d359b.walletpoll-F28D73ED.collectany-AE1C5547.round2-41a544407b85.walletloop-fee0d9194481.admit-4cca3b8e-4b63d211.ink-7af516aa-4f872f6ebece.locks2-a46f37dc69.mjs";
import {readLaunchPrefill} from './qx-launch-prefill.locks-ac349ce588.multi-ac2b1e50ca.poolfee-6d53cab10af6.collectany-B3873539.round2-0010b87f626e.admit-4cca3b8e-8b94728c.ink-7af516aa-00950bb67f0d.locks2-ebba72b360.mjs';
import {readHandoff} from './qcaster-handoff.mjs';
// Quick launch and launch-idea cards on /create. An extra path beside the guided flow, which it never changes.
// One transaction: QSimpleLaunch.launch with the card's preset. The person types name and ticker and picks an image.
import {checkTicker,assertTickerFree,TickerTaken,tickerBlockNodes} from '/qx-ticker-guard.mjs';
import {chainById,visibleChains} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {getWalletHub} from "/wallet-hub.mjs";
import {CREATE_EXECUTION_ENABLED,CREATE_EXECUTION_HOLD} from './qx-create-release.mjs';
import {readCreateNativeUSD} from './qx-create-prices.ink-7af516aa-f0b048a941bc.mjs';
import {launchError} from './qx-create-plan.round2-7a73cc28dc1d.admit-4cca3b8e-f48c814a.ink-7af516aa-73a4df6d460e.locks2-298eec6840.mjs';
import {quoteNextChain,recheckNextChain} from '/full-launch/packages/multichain/fees.mjs';
import {quoteBaseCall,recheckBaseCall} from './qx-base-call-fees.mjs';
const quoteCall=a=>String(a.chainId)==='8453'?quoteBaseCall(a):quoteNextChain(a),recheckCall=(chainId,a)=>String(chainId)==='8453'?recheckBaseCall(a):recheckNextChain(a);
import {startCapFactory,START_TIERS,START_STEPS_MAX,stepsForUsd,capAtSteps} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {pqFactory,primeCleanFactory} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {multiFactory,multiQuotes,primeMultiFactory,multiLive,alignTick,poolWeights} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {pairsFactory,pairQuotes,primePairsFactory,pairsLive,pairStartAtCall,readPairStartAt,usdFromSqrt} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {mountAccountQuantum} from "/qx-account-quantum-control.locks-ab9a7f9820.multi-d155efb689.safe9-d4cbcb69ce.session-4f780d6b3700.poolfee-847f8ea17cca.walletpoll-20372AE4.collectany-1863EA41.round2-475ae6a8dcec.w.ink-7af516aa-461bc34425ff.locks2-a90e6753fe.mjs";
import {dividendsFlagOn,DIVIDEND_LAUNCHER,DIVIDEND_COPY,SHARE_OPTIONS,DEFAULT_SHARE,MAX_ASSETS,DIVIDEND_EXTRA_GAS,dividendAssets,quoteSupported,equalWeights,encodeDividendLaunch,checkDividendTx} from './qx-dividends.mjs';
import {rangeKitReady,planRange,makeCall,pointCall,pointCallPq,checkPqMessage,payoutOf,sendBatch,RANGE_SHARES,DEFAULT_RANGE_BPS,RANGE_GAS} from './qx-range-kit.mjs';
import {ideaCards,ideaCard,visibleGroups,quickFactory,encodeQuickLaunch,validateQuick,launchFeeWei,quickCost,ethText,launchedToken,randomSalt,PLANNING_GAS,QUICK_PRESET} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {mountTeamBuy} from './qx-team-buy-ui.locks2-ab3232a8fc.mjs';
import {TEAM_TEXT,LAUNCH_BUY_QUOTE,teamSplit} from './qx-team-buy-core.locks2-28e517c02f.mjs';
import {mountRoundCreate} from './qx-round-create.round2-b0bd28be1264.admit-4cca3b8e-af35e807.ink-7af516aa-b77531c0a24a.mjs';
import {SIMPLE_STYLE_IDS} from './qx-quick-launch-core.locks-aee603ebe1.multi-322780ae63.poolfee-7657e412762d.collectany-7657E412.round2-311341fd56a7.admit-4cca3b8e-696331ac.ink-7af516aa-d8085a1d5943.locks2-edf678972a.mjs';
import {mountCreateOptions,buildCreateCall,validateCreateOptions,CREATE_OPTIONS_COPY,FEE_ROUTING_KITS,TEAM_KIT_COPY,kitsBlockedByTeam} from './qx-create-options.locks-748d1f4623.collectany-31EF7B16.ink-7af516aa-28b75e031ef0.mjs';
import {SUITE_V2_ADDRESS} from './qx-launch-suite-v2.locks-af2568ee8b.collectany-643831AA.ink-7af516aa-80704a4275e3.mjs';

let banner='',bannerData='',bannerRevision=0,imageRevision=0,bannerSource='',lastImageFile=null;
let simpleDefault=false;
const $=id=>document.getElementById('qq-'+id),hub=getWalletHub(window),LAST='qhooks:create:quick:v1';
const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='class')n.className=v;else if(k in n)n[k]=v;else n.setAttribute(k,v);}n.append(...kids.filter(x=>x!=null));return n;};
let createOptions=null;
const suiteActive=()=>!!createOptions?.active(chainId);
const executionTarget=()=>suiteActive()?SUITE_V2_ADDRESS:divOnNow()?DIVIDEND_LAUNCHER:launchFactory();
const buySpender=()=>suiteActive()?SUITE_V2_ADDRESS:launchFactory();
const buyIsToken=()=>suiteActive()?!buyQuoteNow().wrapNative:erc20Buy();
function suiteErrors(){
 if(!suiteActive())return [];
 const errors=validateCreateOptions(createOptions.snapshot(),{chainId,quoteIndex:curPair()?.index||0,quote:buyQuoteNow().address,factory:launchFactory(),sender:hub.snapshot().current?.owner||'0x'+'1'.repeat(40),predicted:createOptions.predicted},{rewards:divConfig(),recapture:arbOn()});
 if(multiOn()||isRangeKit()||pick?.style==='flywheel'||roundCreate.on)errors.push({field:'call',message:CREATE_OPTIONS_COPY.call});
 return errors;
}
const SVG='http://www.w3.org/2000/svg';
// Line icons per block, drawn in currentColor. Each icon carries the block's name for screen readers and on hover.
const PATHS={
 antiSnipe:'M12 3l7 3v5c0 4.4-3 8.3-7 10-4-1.7-7-5.6-7-10V6z',walletCap:'M4 7h14a2 2 0 012 2v8a2 2 0 01-2 2H4zM4 7l11-3v3M16 13h2',
 cooldown:'M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z',sandwich:'M4 8h16M4 12h16M4 16h16',exitClock:'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9',
 stormFee:'M3 15l4-6 4 4 4-8 6 10',sessionFee:'M12 3v2M12 19v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M3 12h2M19 12h2M12 8a4 4 0 100 8 4 4 0 000-8z',
 tax:'M6 18L18 6M7.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM16.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',referrals:'M9 15l6-6M8 11l-2 2a3 3 0 004 4l2-2M16 13l2-2a3 3 0 00-4-4l-2 2',
 autoBurn:'M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z',buyback:'M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3M18 3v4h-4M6 21v-4h4',
 king:'M4 18h16M5 18l-1-10 5 4 3-6 3 6 5-4-1 10',clockPot:'M9 3h6M12 8v5M12 6a7 7 0 100 14 7 7 0 000-14z',points:'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z'};
function icon(block){const s=document.createElementNS(SVG,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');
 const p=document.createElementNS(SVG,'path');p.setAttribute('d',PATHS[block.id]||'M12 12h.01');s.append(p);return el('span',{class:'qq-icon',title:block.name,role:'img','aria-label':block.name},s);}

const QUICK_CHAIN='4663';
let arbSelected=false;
function renderArbOption(){
 if(!ARB_RECAPTURE_EXECUTOR)return;
 const old=$('arb-options'),open=old?.open;old?.remove();
 const count=$('quick')?.querySelector('.cr5-formhead > span');if(count)count.textContent=arbOn()&&!suiteActive()?'Launch + buy wall':'1 transaction';
 const node=mountArbOption({host:$('quick'),chainId,checked:arbSelected,busy,onChange:value=>{arbSelected=value;if(suiteActive()){cost=null;costRun++;costSoon();}renderQuick();}});
 if(node){node.open=!!open;document.getElementById('cr5-fees').before(node);}
}
const arbOn=()=>arbSelected&&arbAvailable(chainId);
function arbRecovery(conn,factory,poolId){
 const b=el('button',{type:'button',class:'qxc-primary'},'Create buy wall');
 b.onclick=async()=>{if(hub.snapshot().current!==conn||chainId!==conn.chainId){note('Reconnect the wallet used for this launch.',true);return;}b.disabled=true;try{await ensureCanonicalFloor({factory,poolId,rpc:walletRequest(conn),send:make=>sendOne(conn.entry.provider,conn.owner,make)});b.remove();note('Your token launched. Arb recapture: on.');}catch(e){note(e.message,true);b.disabled=false;}};
 $('done').append(b);
}

// ---- Auto-range liquidity kit (qx-range-kit.mjs): ready where QRangeMaker has code and knows this launch contract ----
let rangeCfg=null,rangeBps=DEFAULT_RANGE_BPS;const rangeReady=new Map();
const isRangeKit=()=>pick?.kit==='range';
const rangeOn=id=>rangeReady.get(String(id))===true;
async function primeRange(id){
 rangeCfg||=await fetch('/full-launch/range-v1.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);if(!rangeCfg)return false;
 const was=rangeOn(id),f=quickFactory(id);if(!f)return false;
 const ok=await rangeKitReady(id,f,getCodeOn(id),rangeCfg);rangeReady.set(String(id),ok);return ok!==was;
}
let taken=null,tickerRun=0,tickerTimer=0;
let costError='',chainId=null,group='all',pick=null,image='',cost=null,costRun=0,busy=false,usd=null,feeRead=new Map();
let modelPreview=null,chainModelLabels=false,feeKey='';
const feePresentation=createFeePresentation({onChange:()=>{if(pick&&chainId!=='solana')renderQuick();}});
function retryFeePreview(){if(busy)return;clearTimeout(costTimer);costRun++;cost=null;costError='';feePresentation.retry(feeKey,costRun);renderQuick();void refreshCost();}
function evmPreview(){if(!modelPreview){const fees=document.getElementById('cr5-fees');if(fees)modelPreview=mountCreateModelPreview({before:fees,feeDetails:fees,id:'qq-model-preview'});}return modelPreview;}

const chainSelect=document.getElementById('qc-chainId');
// One-tap has its own chain picker (2026-11-09): ?chain= wins over the wallet's network and over the guided form
// (which an unfinished guided launch can lock to another chain). Launch asks the wallet to switch (adding the chain if needed).
const urlChain=()=>new URLSearchParams(location.search).get('chain');
let quickChain=null,solQuickPrevious=null,teamKitsHidden=false;
const identityDraft=launchIdentityDraft();let draftDiscord='';
function keepDraft(){const saved=identityDraft.replace({...fields(),chain:String(currentChain()),bannerData,bannerSource,discord:draftDiscord});const n=document.getElementById('qq-draft-notice');if(n){n.hidden=saved;n.textContent=saved?'':'Your draft is only in this tab. Browser storage is unavailable; it will not survive a reload.';}return saved;}
function restoreDraft(d){if(!d)return;draftDiscord=d.discord||d.links?.discord||'';for(const k of ['name','symbol','description','x','telegram','website'])if($(k))$(k).value=d[k]||'';image=d.image||'';banner=d.banner||'';bannerData=d.bannerData||'';bannerSource=d.bannerSource||'';if(image){$('preview').src=image;$('preview').hidden=false;$('image-status').textContent='Image ready.';}if(bannerData){$('banner-preview').src=bannerData;$('banner-preview').hidden=false;$('banner-status').textContent='Banner ready.';}}
function chainPresentation(kind){createOptions?.sync({chainId,busy});mountLaunchTickerInput($('symbol')).paint();if(kind!=='evm'){modelPreview?.hide();feePresentation.hide();}const sol=kind==='solana',unavailable=kind==='unavailable';$('quick').hidden=false;$('quick').dataset.chainState=kind;$('launch').closest('.cr-go').hidden=sol;document.getElementById('cr5-fees').hidden=sol||unavailable;document.getElementById('cr5-defaults').hidden=sol||unavailable;$('need-banner').hidden=sol||unavailable;let n=document.getElementById('qq-unavailable');if(!n){n=el('p',{id:'qq-unavailable',class:'qxc-message',role:'status'});$('message').before(n);}n.hidden=!unavailable;if(unavailable){n.textContent='Quick Launch is not available on '+(chainById(chainId)?.name||'this chain')+'. Choose another chain; your draft is kept.';$('launch').disabled=true;$('launch').textContent='Choose another chain';paintLaunchReadiness(quickReadinessHost(),launchReadiness({available:false,hold:n.textContent,image,name:$('name').value,symbol:$('symbol').value,wallet:!!hub.snapshot().current}));}}
const currentChain=()=>quickChain||chainSelect?.value||urlChain()||'4663';
const quickChains=()=>[...visibleChains().filter(c=>ideaCards(c.id).length).sort((a,b)=>Number(b.id==='4663')-Number(a.id==='4663')),{id:'solana',name:'Solana',native:'SOL'}];
// R10 (2026-12-02): the guided form starts on the chain this quick form shows; it reads the chain from here.
const publishQuickChain=()=>{try{document.documentElement.dataset.qxQuickChain=String(currentChain());document.dispatchEvent(new CustomEvent('qhooks:quick-chain',{detail:{chain:String(currentChain())}}));}catch{}};
// The opening buy is an amount of the chain's own coin: 0.5 BNB must not turn into 0.5 ETH.
const openingCoin=id=>id==='solana'?'SOL':LAUNCH_BUY_QUOTE?id:chainById(id)?.native;
function setQuickChain(id){
 if(busy)return;
 const wasSol=quickChain==='solana';
 if(id!==currentChain()){
  if(openingCoin(id)!==openingCoin(currentChain()))buyInput.value='0';
  extraPools=[];poolPrices=null;pairIdx=0;createOptions?.showPredicted(null);
 }
 quickChain=id;publishQuickChain();try{const u=new URL(location.href);u.searchParams.set('chain',id);history.replaceState(history.state,'',u);}catch{}
 renderIdeas();if(pick)openQuick(pick.id);else if(id!=='solana'&&ideaCards(id).length)openQuick(QUICK_LAUNCH_DEFAULTS.cardId);keepDraft();if(id==='solana'||wasSol)document.dispatchEvent(new CustomEvent('qhooks:sol-create',{detail:{chain:id,quick:true}}));checkTickerSoon();costSoon();}
let draftBannerRecovery=null;
function restoreBannerReference(){
 if(chainId==='solana'||banner||!bannerData||draftBannerRecovery)return;
 const data=bannerData,revision=bannerRevision;$('banner-status').textContent='Restoring your banner…';
 draftBannerRecovery=uploadTokenBanner(data).then(hash=>{if(data!==bannerData||revision!==bannerRevision)return;banner=hash;$('banner-status').textContent='Banner ready.';$('banner-retry').hidden=true;keepDraft();renderQuick();costSoon();}).catch(e=>{if(data!==bannerData||revision!==bannerRevision)return;$('banner-status').textContent=e.message;$('need-banner').textContent='Your banner did not save. Retry under Customize launch.';$('banner-retry').hidden=false;}).finally(()=>{draftBannerRecovery=null;});
}
function renderPicker(){
 let sel=$('chain');
 if(!sel){const label=el('label',{class:'qq-chain'},el('span',{},'Chain'));sel=el('select',{id:'qq-chain','aria-label':'Chain for one-tap launch'});label.append(sel);$('chips').before(label);
  sel.addEventListener('change',()=>setQuickChain(sel.value));}
 const list=quickChains(),want=chainId;if(want&&!list.some(c=>c.id===want))list.push({id:want,name:chainById(want)?.name||'Unavailable chain',native:chainById(want)?.native||''});
 if(sel.options.length!==list.length||[...sel.options].some((o,i)=>o.value!==list[i].id))sel.replaceChildren(...list.map(c=>el('option',{value:c.id},c.name+' · '+c.native)));
 if(list.some(c=>c.id===want))sel.value=want;
 if(!chainModelLabels&&document.getElementById('cr-chains')){mountChainModelLabels(document.getElementById('cr-chains'));chainModelLabels=true;}
}
const note=(text,error=false)=>{$('message').textContent=text;$('message').dataset.error=String(error);};
// Anti-copycat ticker block: a ticker already launched through QHooks is refused before the wallet opens.
const noteNodes=(nodes,error=true)=>{$('message').replaceChildren(...nodes);$('message').dataset.error=String(error);};
function showTaken(r){taken=r;noteNodes(tickerBlockNodes(r));}
function checkTickerSoon(){clearTimeout(tickerTimer);const run=++tickerRun;tickerTimer=setTimeout(async()=>{
 const symbol=$('symbol').value,owner=hub.snapshot().current?.owner||'';if(!pick||!validLaunchTicker(symbol)){taken=null;renderQuick();return;}
 const r=await checkTicker({symbol,chainId,creator:owner});if(run!==tickerRun)return;
 if(!r.available)showTaken(r);else if(taken){taken=null;note('');}renderQuick();},350);}

// USD for the cost line in the chain's own coin (ETH, BNB, HYPE): the price of the selected chain, read again on change.
let usdFor=null;function readUsd(){const id=currentChain(),sym=chainById(id)?.native||'ETH';if(usdFor===id)return;usdFor=id;usd=null;
 void readCreateNativeUSD(sym).then(v=>{if(usdFor===id){usd=v;renderQuick();}}).catch(()=>{});}
const kitDetailsOpen=new Map();
function kitDetails(card,...nodes){return el('details',{class:'qq-kit-details',open:kitDetailsOpen.get(card.id)||false,'data-kit-details':card.id},el('summary',{},'Details'),...nodes);}
function renderIdeas(){for(const n of $('cards').querySelectorAll('[data-kit-details]'))kitDetailsOpen.set(n.dataset.kitDetails,n.open);chainId=currentChain();renderPicker();if(chainId==='solana'){if(pick)solQuickPrevious=pick;pick=null;cost=null;costRun++;clearTimeout(costTimer);clearTimeout(tickerTimer);tickerRun++;$('chips').replaceChildren();$('cards').replaceChildren();$('none').hidden=true;$('open').hidden=true;chainPresentation('solana');return;}if(!pick&&solQuickPrevious){pick=ideaCard(chainId,solQuickPrevious.id);solQuickPrevious=null;}readUsd();
 // Clean-token launch contract: once it has code on this chain, new launches go to it (redraw once when it switches).
 {const id=chainId;primeClean(id).then(r=>{if(r.changed&&id===chainId){costRun++;cost=null;renderIdeas();if(pick)void refreshCost();}}).catch(()=>{});}
 // Pairs launch contract (Robinhood): the pair picker appears once it has code on this chain.
 {const id=chainId;primePairs(id).then(r=>{if(r.changed&&id===chainId&&pick){renderPair();renderStart();renderQuick();}}).catch(()=>{});}
 for(const id of new Set([chainId,QUICK_CHAIN]))primeRange(id).then(changed=>{if(changed)renderIdeas();}).catch(()=>{});
 {const id=chainId;primeMulti(id).then(r=>{if(r.changed&&id===chainId){renderIdeas();if(pick){renderPair();void readStartBase();renderStart();renderPq();renderQuick();costSoon();}}}).catch(()=>{});}
 chainId=currentChain();const own=ideaCards(chainId),offChain=!own.length,allCards=offChain?ideaCards(QUICK_CHAIN).filter(card=>card.id!=='arb-burns'):own;
 // Team fee split on: the fee-routing kits are hidden (they can't point LP fees the split already receives).
 const teamOn=kitsBlockedByTeam(createOptions?.snapshot?.()),cards=teamOn?allCards.filter(card=>!FEE_ROUTING_KITS.includes(card.id)):allCards,kitsHidden=teamOn&&cards.length<allCards.length;
 if(teamOn&&pick&&FEE_ROUTING_KITS.includes(pick.id))pick=ideaCard(chainId,QUICK_LAUNCH_DEFAULTS.cardId)||null;
 const groups=visibleGroups(cards),c=chainById(chainId);
 if(!groups.some(([id])=>id===group))group='all';
 $('chips').replaceChildren(...groups.map(([id,label])=>{const b=el('button',{type:'button','aria-pressed':String(id===group),'data-group':id},label);b.addEventListener('click',()=>{group=id;renderIdeas();});return b;}));
 $('chips').hidden=!cards.length;
 $('cards').replaceChildren(...(kitsHidden?[el('p',{class:'qq-kit-reason qxc-fine',role:'status'},TEAM_KIT_COPY.kitsHidden)]:[]),...cards.map(card=>{
  const off=card.kit==='range'&&!rangeOn(offChain?QUICK_CHAIN:chainId);
  const btn=el('button',{type:'button',class:'qq-launch-card','data-launch':card.id,'aria-label':'Use kit: '+card.name,'aria-pressed':String(pick?.id===card.id),disabled:off},off?'Unavailable':'Use kit');btn.addEventListener('click',()=>launchCard(card.id));
  const blocks=card.blocks.length?el('div',{class:'qq-blocks'},...card.blocks.map(icon)):el('div',{class:'qq-blocks qq-blocks-none'},el('span',{},'No extra rules'));
  return tapCard(el('article',{class:'qq-card','data-card':card.id,'data-group':card.group,hidden:group!=='all'&&card.group!==group},
   el('div',{class:'qq-kit-main'},el('h3',{},card.name),card.chip?el('span',{class:'qq-chip'},card.chip):null,el('p',{class:'qq-kit-tradeoff'},kitTradeoff(card)),kitDetails(card,el('p',{class:'qq-what'},card.what),el('p',{class:'qq-why'},card.why),blocks,off?el('p',{class:'qq-why qq-off-note'},'Adaptive liquidity isn’t set up on '+(c?.name||'this chain')+' yet.'):null)),btn),btn);
 }),...[saleKit(group)].filter(Boolean));
 // Off Robinhood Chain the cards stay visible (lead, 2026-11-08); "Launch this" switches the chain first.
 $('none').hidden=!offChain;$('use-robinhood').hidden=true;$('open').hidden=false;
 if(offChain)$('none-text').textContent='One-tap launches run on Robinhood Chain';
 if(pick&&!ideaCard(chainId,pick.id))pick=null;
 chainPresentation(offChain?'unavailable':'evm');if(!offChain)restoreBannerReference();
}

// A card picked while another chain is selected: switch the page to Robinhood Chain, then open that card.
// Sale first as a kit: only on chains where the Sale first card (qx-sale-create.mjs) found QSaleLaunch code.
// Tapping anywhere on an idea picks it, like its button (Randall 2026-11-12: the panel under the ideas has to follow the pick).
function tapCard(card,btn){card.addEventListener('click',e=>{if(e.target.closest('button,a,input,select,label,textarea,summary,details')||btn.disabled)return;btn.click();});return card;}
// One panel under the ideas follows the pick: Quick launch for an idea, the sale form (qx-sale-create.mjs) for Sale first.
const announcePick=id=>document.dispatchEvent(new CustomEvent('qq:pick',{detail:{id}}));
function saleKit(group){
 return null; // SAFETY HOLD SALE v1; keep the rest of Create unchanged.
 const ready=window.__qsfChains;if(!ready||!ready.includes(String(chainId)))return null;
 const btn=el('button',{type:'button',class:'qq-launch-card','data-launch':'sale-first'},'Set up the sale');
 btn.addEventListener('click',()=>{if(document.getElementById('qq-sheet-anti')?.open)createOptions.close('anti');const custom=document.getElementById('cr5-customize');if(custom)custom.open=true;pick=null;$('quick').hidden=true;announcePick('sale-first');for(const a of document.querySelectorAll('#qq-cards [data-launch]'))a.setAttribute('aria-pressed',String(a.dataset.launch==='sale-first'));const r=document.getElementById('qsf-root'),s=document.getElementById('qsf-chain');if(s&&[...s.options].some(o=>o.value===String(chainId))){s.value=String(chainId);s.dispatchEvent(new Event('change',{bubbles:true}));}r?.scrollIntoView({block:'start'});document.getElementById('qsf-name')?.focus({preventScroll:true});});
 return tapCard(el('article',{class:'qq-card','data-card':'sale-first','data-group':'kits',hidden:group!=='all'&&group!=='kits'},
  el('div',{class:'qq-kit-main'},el('h3',{},'Sale first'),el('p',{class:'qq-kit-tradeoff'},kitTradeoff({id:'sale-first'})),kitDetails({id:'sale-first'},el('p',{class:'qq-what'},'A fair sale before trading opens, at a fixed or falling price. Under the minimum, everyone gets a full refund.'),
  el('p',{class:'qq-why'},'Everyone pays the same price, so there is nothing to snipe, and the pool opens with the money raised on both sides.'),el('div',{class:'qq-blocks qq-blocks-none'},el('span',{},'1 transaction to open')))),btn),btn);
}
document.addEventListener('qsf:ready',()=>{if(document.getElementById('qq-cards'))renderIdeas();});
function launchCard(id){
 if(simpleDefault){simpleDefault=false;pqOptOut=false;}
 if(document.getElementById('qq-sheet-anti')?.open){openQuick(id);createOptions.close('anti');return;}
 const custom=document.getElementById('cr5-customize');if(custom)custom.open=true;
 if(!ideaCards(currentChain()).length){setQuickChain(QUICK_CHAIN);}
 openQuick(id,{scroll:true});
}

// ---- Starting market cap (start-cap generation only; DESIGN.md §6) ----
// Standard keeps today's start. A higher start costs bundlers and snipers more; the price can't fall below it.
// Randall 2026-11-08: Elysium launches default to the Floor start (~$20K).
const DEFAULT_TIER={'99901':'floor'};
// QCaster's "Review in Create" link may carry ?start=standard|floor|high (2026-11-12). The person still sees and can change it.
const URL_TIER=(()=>{try{const v=new URLSearchParams(location.search).get('start');return ['standard','floor','high'].includes(v)?v:null;}catch{return null;}})();
let startTier='standard',customUsd='',startSteps=0,startBase=null,startRun=0,startRetry=null;
/// Floor/High are USD targets: without a live USD price their steps can't be known, so launching waits ("Refreshing price…").
const priceBlocked=()=>{if(!startCapOn())return true;if(!startBase?.usd)return true;try{selectedStart({tier:startTier,steps:startSteps,customUsd,standardUsd:startBase.usd});return false;}catch{return true;}};
const startCapOn=()=>!!curPair()||multiOn()||!!startCapFactory(chainId);
// ---- Pair (Robinhood Chain, pairs launch contract only) ----
// 0 = the chain's standard quote (WETH). Stakers' share stays on ETH (the contract refuses it on a pair).
let pairIdx=0;
// Stock-token pairs are not offered to US visitors (Robinhood stock tokens aren't available to US persons). Country from the
// Worker (/api/geo, Cloudflare's geolocation). Fail closed: until it answers, or when it can't tell, only USDG is offered.
let geo={country:null,read:false};
function readGeo(){if(geo.read)return;geo.read=true;fetch('/api/geo',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{const c=typeof j?.country==='string'&&/^[A-Z]{2}$/.test(j.country)?j.country:null;if(c!==geo.country){geo.country=c;if(pick){renderPair();renderQuick();}}}).catch(()=>{});}
const stocksOk=()=>!!geo.country&&geo.country!=='US';
const offeredPairs=()=>(multiLive(chainId)?multiQuotes(chainId):pairQuotes(chainId)).filter(q=>q.risk!=='stock'||stocksOk());
const curPair=()=>pairIdx&&pick&&pick.style!=='flywheel'&&!isRangeKit()&&(multiLive(chainId)||pairsLive(chainId))?offeredPairs().find(q=>q.index===pairIdx)||null:null;
const pairFactory=()=>multiLive(chainId)?multiFactory(chainId):pairsFactory(chainId);
const launchFactory=()=>multiOn()?multiFactory(chainId):curPair()?pairFactory():quickFactory(chainId);
const pqOnChain=()=>multiOn()||!!curPair()||pqFactory(chainId);
// ---- Team buy (2026-11-21, Randall approved): optional first buy in the launch call (paid with its value on wrapped-native
// chains, before the launch blocks exist), then one plain token transfer per team wallet, sent by the creator. ----
const teamEvm=mountTeamBuy({chain:'evm',creator:()=>hub.snapshot().current?.owner||null,onChange:()=>{renderQuick();costSoon();}});
const buyInput=el('input',{id:'qq-buy',inputmode:'decimal',autocomplete:'off',value:'0','aria-describedby':'qq-buy-note'}),buyHint=el('p',{class:'qxc-fine',id:'qq-buy-pct',role:'status'}),buyUnit=el('span',{});
const firstBuyBox=el('div',{id:'qq-firstbuy',class:'qq-firstbuy',hidden:''},el('label',{},el('span',{},'Your optional first buy · '),buyUnit,buyInput),el('p',{class:'qxc-fine',id:'qq-buy-note'},'Included in the launch transaction, before the anti-snipe rules start. Leave 0 to launch without buying.'),buyHint,teamEvm.node);
const firstBuyOk=()=>firstBuyAvailable({chainId,picked:!!pick,paired:curPair(),multi:multiOn(),range:isRangeKit(),round:roundCreate.on,stocks:stocksOk(),factory:launchFactory()});
const buyQuoteNow=()=>curPair()||chainById(chainId).quote;
const erc20Buy=()=>LAUNCH_BUY_QUOTE&&!buyQuoteNow().wrapNative&&buyQuoteNow().risk!=='weth';
const guardedBuy=()=>LAUNCH_BUY_QUOTE&&firstBuyWei()>0n&&(erc20Buy()||multiOn()||!!curPair());
let approvalNeeded=null,resetPending=null;
const approveBuyButton=el('button',{type:'button',class:'qxc-primary',hidden:true});
firstBuyBox.append(approveBuyButton);
approveBuyButton.addEventListener('click',()=>void approveFirstBuy());
async function approveFirstBuy(){
 const p=approvalNeeded,conn=hub.snapshot().current;if(!p||busy)return;
 if(conn!==p.conn||conn.chainId!==p.chainId||buySpender()!==p.factory||firstBuyWei()!==p.buy||buyQuoteNow().address!==p.quote.address){note(LAUNCHBUY_COPY.walletChanged,true);return;}
 busy=true;renderQuick();try{
  const state=await readLaunchBuy({request:walletRequest(conn),quote:p.quote,owner:conn.owner,factory:p.factory,buy:p.buy});
  if(hub.snapshot().current!==conn||conn.chainId!==p.chainId||firstBuyWei()!==p.buy||buySpender()!==p.factory||buyQuoteNow().address!==p.quote.address)throw Error(LAUNCHBUY_COPY.walletChanged);
  if(state.approval){note(LAUNCHBUY_COPY.approveStep(p.quote.symbol));await sendOne(conn.entry.provider,conn.owner,state.approval);}
  approvalNeeded=null;cost=null;await refreshCost();note('Check the cost, then launch.');
 }catch(e){note(launchError(e),true);}finally{busy=false;renderQuick();}
}
function paintResetApproval(){
 $('reset-approval')?.remove();const p=resetPending;if(!p||String(p.chainId)!==String(chainId))return;
 const b=el('button',{id:'qq-reset-approval',type:'button',class:'qxc-primary'},LAUNCHBUY_COPY.reset);b.disabled=busy;
 b.addEventListener('click',async()=>{const conn=hub.snapshot().current;if(busy)return;if(!conn||conn.owner.toLowerCase()!==p.owner.toLowerCase()||conn.chainId!==p.chainId){note(LAUNCHBUY_COPY.walletChanged,true);return;}busy=true;renderQuick();try{note(LAUNCHBUY_COPY.resetStep);await sendOne(conn.entry.provider,conn.owner,launchBuyApproval(p.quote,p.factory,0n));resetPending=null;note(LAUNCHBUY_COPY.resetDone);}catch(e){note(launchError(e),true);}finally{busy=false;renderQuick();}});
 const done=$('done');if(done&&!done.hidden)done.append(b);else $('launch')?.before(b);
}
// ---- Contributor round (2026-11-21, qx-round-create.mjs): instead of launching now, the creator makes a round; the pot is
// the launch's first buy at settle. Offered only for a single-pool launch to a known launch contract, and only where the
// RoundFactory has code (the module reads it and stays hidden on any read error). The one-tap fields are its launch fields.
const roundCreate=mountRoundCreate({hub,
 context:()=>{if(!pick||chainId==='solana'||curPair()||multiOn()||isRangeKit()||!CREATE_EXECUTION_ENABLED)return null;const f=launchFactory();if(!f)return null;
  return {chainId:String(chainId),factory:String(f).toLowerCase(),steps:startCapOn()?startSteps:0,style:SIMPLE_STYLE_IDS[pick.style],snipe:pick.snipe,pqKey:!!(pqOn&&pqOnChain())};},
 prepare:async conn=>{const f=fields(),v=validateQuick(f);if(priceBlocked())throw Error('Refreshing price… The starting market cap needs a live price. Try again in a moment, or choose Standard.');
  try{await assertTickerFree({symbol:f.symbol,chainId,creator:conn.owner});}catch(e){if(e instanceof TickerTaken){showTaken(e.result);throw Error('That ticker is taken. Choose another.');}throw e;}
  if(await uploadTokenBanner(bannerData)!==f.banner)throw Error('Your banner changed. Review your launch again.');return v;},
 onChange:()=>renderQuick()});
function firstBuyWei(){return firstBuyOk()?parseLaunchBuy(buyInput.value,LAUNCH_BUY_QUOTE?buyQuoteNow().decimals:18):0n;}
function teamDraft(){if(!firstBuyOk())return null;try{const t=teamEvm.value();if(t&&firstBuyWei()<=0n)return {__error:'Add a first buy to share with your team.'};return t;}catch(e){return {__error:e.message};}}
let buyPctTimer=null,buyPctKey='';
function paintBuyPct(){const wei=firstBuyWei(),f=launchFactory();if(wei<=0n||!f||LAUNCH_BUY_QUOTE&&(erc20Buy()||multiOn()||curPair())){clearTimeout(buyPctTimer);buyPctKey='';buyHint.textContent='';return;}const k=[chainId,f,startCapOn()?startSteps:0,wei].join('|');if(k===buyPctKey)return;clearTimeout(buyPctTimer);buyPctKey=k;buyHint.textContent='';
 buyPctTimer=setTimeout(async()=>{try{const q=new URLSearchParams({chain:String(chainId),factory:f,buy:wei.toString(),steps:String(startCapOn()?startSteps:0),pq:pqOnChain()?'1':'0',startCap:startCapOn()?'1':'0'}),r=await fetch('/api/team-buy/evm-quote?'+q),j=await r.json();if(k===buyPctKey)buyHint.textContent=r.ok?TEAM_TEXT.supply(Number((j.supplyBps/100).toFixed(2))):'';}catch{}},400);}
buyInput.addEventListener('input',()=>{renderQuick();costSoon();});
const teamPlansEvm=teamPlans();let teamPendingEvm=teamPlansEvm.open();
// A second tab waits its turn, then goes by what the first one saved.
async function onlyOneTab(key,run){
 const locks=globalThis.navigator?.locks;if(!locks?.request)return run();
 return locks.request(key,{ifAvailable:true},lock=>{if(!lock)throw Error('Another tab is sending these team shares. Finish there first.');return run();});
}
function paintTeamSendEvm() {
  $('team-send')?.remove();
  const plans = teamPlansEvm.list();
  const pending = teamPendingEvm && teamPlansEvm.latest(teamPendingEvm);
  if (pending && !plans.some(p => p.chainId === pending.chainId && p.token === pending.token && p.owner === pending.owner)) {
    plans.push(pending);
  }
  const here = plans.filter(p => String(p.chainId) === String(chainId));
  if (!here.length) return;
  const group = el('div', {id: 'qq-team-send'});
  for (const p of here) {
    // With more than one coin waiting, each button names its own.
    const label = TEAM_TEXT.send(p.team.wallets.length) + (here.length > 1 ? ' for ' + p.token.slice(0, 6) + '…' + p.token.slice(-4) : '');
    const b = el('button', {type: 'button', class: 'qxc-primary'}, label);
    b.disabled = busy;
    b.addEventListener('click', () => void sendTeamEvm(p));
    group.append(b);
  }
  // Right after launch, show every unfinished coin below the market link; otherwise above the launch action.
  const done = $('done');
  if (done && !done.hidden && $('open-market')) $('open-market').after(group);
  else $('launch')?.before(group);
}
window.addEventListener('storage', event => {
  if (event.key?.startsWith('qhooks:team-buy:')) paintTeamSendEvm();
});
// Receipts, logs and "nothing yet" are answers too; rpc() above only takes text.
async function readChainAnswer(id,method,params){
 const r=await fetch(readRpcUrl(id),{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})}),j=await r.json();
 if(!j||j.error||j.result===undefined)throw Error('The network could not be read. Try again in a minute.');
 return j.result;
}
async function sendTeamEvm(selected = teamPendingEvm) {
  let p = selected;
  if (!p || busy) return;
  const conn = hub.snapshot().current;
 if(!conn||conn.owner.toLowerCase()!==p.owner.toLowerCase()){note('Connect the wallet that launched the token to send team shares.',true);return;}
 if(conn.chainId!==p.chainId){note('Switch your wallet to '+chainById(p.chainId).name+' to send team shares.',true);return;}
 busy=true;renderQuick();try{
  // The shares are fixed once from what the launch delivered, and a transfer is looked up before it is ever repeated.
  const left=await onlyOneTab('qhooks-team-shares:'+p.chainId+':'+p.token,async()=>{
   // Another tab may have sent some of these, or all, since this page opened.
   const now=teamPlansEvm.latest(p);if(!now)return null;
   p=teamPendingEvm=now;
   await sendEvmTeamShares(p,{read:(method,params)=>readChainAnswer(p.chainId,method,params),onStatus:note,
    save(){if(!teamPlansEvm.keep(p))throw Error('This browser cannot save your progress. Nothing more was sent. Allow site storage, then try again.');},
    launchOf:plan=>launchOfCoin(plan.chainId,plan.token),
    transfer:(call,steps)=>sendOne(conn.entry.provider,conn.owner,call,steps)});
   return p;
  });
  if(!left){teamPendingEvm=teamPlansEvm.open();note('Another tab already finished these team shares. Your wallet activity shows them.');return;}
  if(p.team.disclosed){const r=await fetch('/api/team-buy/record',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chain:String(p.chainId),token:p.token,txs:p.sent})});if(!r.ok)throw Error('Team shares sent. The disclosure record is refreshing; tap again to retry it.');}
  teamPlansEvm.finish(p);teamPendingEvm=teamPlansEvm.open();teamEvm.clear();note(TEAM_TEXT.sent);
 }catch(e){note(launchError(e),true);}finally{busy=false;renderQuick();paintTeamSendEvm();}}

const RISK={stable:s=>s+' is a dollar stablecoin. Its issuer can freeze any address, this pool included, and can pause it. Either one stops trading in this pool.',
 stock:s=>s+' is a Robinhood stock token. Its issuer can block any address, this pool included, pause the token, burn from any holder, and apply splits. Blocking or pausing stops trading in this pool. Stock tokens are not offered to US persons.'};
function renderPair(){
 readGeo();let box=$('pair');const list=offeredPairs(),hiddenStocks=geo.country==='US'&&pairQuotes(chainId).some(q=>q.risk==='stock');
 if(!pick||!list.length||!multiLive(chainId)&&!pairsLive(chainId)){box?.remove();renderPools();return;}
 if(!box){box=el('div',{id:'qq-pair',class:'qq-startcap qq-pair'});$('pools').before(box);}
 if(pick.style==='flywheel'){box.replaceChildren(el('p',{class:'qq-start-k'},'Pair with'),el('p',{class:'qq-start-note'},'Stakers’ share launches pair with ETH. Pick another idea to pair with USDG or a stock token.'));renderPools();return;}
 if(isRangeKit()){box.replaceChildren(el('p',{class:'qq-start-k'},'Pair with'),el('p',{class:'qq-start-note'},'Adaptive liquidity launches use one '+chainById(chainId).quote.symbol.replace(/^W/,'')+' pool.'));renderPools();return;}
 const opt=(idx,label)=>{const b=el('button',{type:'button',class:'qq-start-opt','aria-pressed':String(idx===pairIdx),'data-pair':String(idx)},label+(idx===pairIdx&&multiLive(chainId)&&extraPools.length?' · '+poolWeights(extraPools.length)[0]/100+'%':''));
  b.addEventListener('click',()=>{if(busy)return;pairIdx=idx;extraPools=extraPools.filter(i=>i!==idx);poolPrices=null;renderPair();void readStartBase();renderStart();renderPq();renderQuick();costSoon();});return b;};
 if(pairIdx&&!list.some(q=>q.index===pairIdx)){pairIdx=0;void readStartBase();renderStart();costSoon();} // not offered here: back to ETH
 renderPools();const p=curPair(),kids=[el('p',{class:'qq-start-k'},'Pair with'),el('div',{class:'qq-start-opts',role:'group','aria-label':'Pair with'},opt(0,chainById(chainId).quote.symbol.replace(/^W/,'')),...list.map(q=>opt(q.index,q.symbol)))];
 if(hiddenStocks)kids.push(el('p',{class:'qq-start-note',id:'qq-pair-region'},'Stock-token pairs aren’t available in your region.'));
 if(p){const native=chainById(chainId).native,line='Buyers pay in '+p.symbol+'. The terminal also takes '+native+(p.risk==='weth'?'.':' and routes it through '+(p.risk==='stock'?'USDG and '+p.symbol:p.symbol)+'.');kids.push(el('p',{class:'qq-start-note'},line));if(RISK[p.risk])kids.push(el('p',{class:'qq-start-note qq-pair-risk'},RISK[p.risk](p.symbol)));}
 box.replaceChildren(...kids);renderPools();
}
async function readStartBase(){
 const run=++startRun,c=chainById(chainId);startBase=null;
 try{
  const p=curPair(),quote=p||c.quote,reference=await readFactoryStart({chainId,quote,factory:p?pairFactory():multiLive(chainId)?multiFactory(chainId):startCapFactory(chainId),steps:0,request:rpc});
  const cap=Number(reference.startCapWei)/10**quote.decimals;
  if(run===startRun)startBase={cap,unit:quote.symbol.replace(/^W/,''),usd:reference.capUsd,quoteUsd:reference.quoteUsd};
 }catch{}
 if(run===startRun){const was=startSteps;renderStart();renderQuick();if(startSteps!==was)costSoon(); // a USD tier's steps are known only now: re-price so one tap is enough
  // A USD tier (Floor/High) never silently becomes the standard start: keep reading the price until it answers.
  clearTimeout(startRetry);if(startCapOn()&&!startBase?.usd)startRetry=setTimeout(()=>{if(run===startRun&&pick)void readStartBase().then(()=>{startSteps=tierSteps(startTier);renderStart();renderQuick();costSoon();});},10000);}
}
// A stock token's USD price from its USDG pool (StateView.getSlot0 on the chain's own pool), for the start-cap tiers.
async function stockUsd(p){const c=chainById(chainId),usdg=pairQuotes(chainId).find(q=>q.risk==='stable')?.address;
 const r=await rpc('eth_call',[{to:c.contracts.stateView,data:'0xc815641c'+p.usdPool.slice(2)},'latest']);return usdg?usdFromSqrt('0x'+r.slice(2,66),p.address,usdg):null;}
// ---- Extra pools (v4 only, opt-in; prices and table bounds are read before enabling a chip) ----
let extraPools=[],poolPrices=null,poolRun=0,poolReadKey='',poolDefaults=new Map(),anyQuotes=new Map(),anyPicker=null,anyPanel=null;
const multiOn=()=>!!pick&&pick.style!=='flywheel'&&!isRangeKit()&&multiLive(chainId)&&extraPools.length>0;
const isAddressPool=q=>typeof q.index==='string';
const anyOnChain=()=>[...(anyQuotes.get(chainId)?.values()||[])].filter(q=>q.risk!=='stock'||stocksOk());
const allPoolQuotes=()=>[{index:0,...chainById(chainId).quote,risk:chainById(chainId).quote.wrapNative?'weth':'stable'},...offeredPairs(),...anyOnChain()];
const poolKey=()=>[chainId,pairIdx,startSteps,stocksOk(),anyOnChain().map(q=>q.address).join(',')].join(':');
const pricesFresh=()=>poolPrices?.key===poolKey()&&(!anyOnChain().length||Date.now()-poolPrices.at<600000);
const mainQuote=()=>curPair()||{index:0,...chainById(chainId).quote,risk:chainById(chainId).quote.wrapNative?'weth':'stable'};
const quoteUsd=p=>isAddressPool(p)?readAnyQuote(p):p.risk==='stock'?stockUsd(p):p.risk==='stable'?Promise.resolve(1):readCreateNativeUSD(chainById(chainId).native);
const poolsBlocked=()=>multiOn()&&(!pricesFresh()||extraPools.some(i=>!poolPrices.rows.find(r=>r.index===i)?.ok));
function multiFields(){
 if(!multiOn())return {};
 if(poolsBlocked())throw Error('Refresh pool prices before launching.');
 return {quotes:[pairIdx,...extraPools.map(i=>typeof i==='string'?BigInt(i):i)],ticks:[0,...extraPools.map(i=>poolPrices.rows.find(r=>r.index===i).tick)],weights:poolWeights(extraPools.length)};
}
function selectedAddresses(){const list=allPoolQuotes();return [mainQuote().address,...extraPools.map(i=>list.find(q=>q.index===i)?.address).filter(Boolean)];}
async function addAnyPool(q){
 if(busy)throw Error('Finish this launch before adding a pool.');
 if(extraPools.length>=6)throw Error('The 70/30 split fits up to six extra pools.');
 if(extraPools.length+2>8)throw Error('Choose up to eight pools.');
 if(!anyQuotes.has(chainId))anyQuotes.set(chainId,new Map());anyQuotes.get(chainId).set(q.address,q);
 extraPools=[...extraPools,q.index];poolDefaults.set(poolChoice(),[...extraPools]);poolPrices=null;poolReadKey='';poolRun++;costRun++;cost=null;renderPair();renderPq();renderQuick();costSoon();
}
async function readAnyQuote(q){
 if(q.usd>0&&Date.now()-q.checkedAt<600000)return q.usd;
 const r=await fetch('/api/launch/quote-check?'+new URLSearchParams({chain:chainId,token:q.address}),{cache:'no-store'}),check=r.ok?await r.json():null;
 if(check?.ok!==true){q.usd=null;return null;}Object.assign(q,{symbol:check.symbol,decimals:check.decimals,usd:check.usd,checkedAt:Date.now()});return q.usd;
}
// Newcomer walk (2026-11-12): a Plain token starts with one pool (its own default key), and the pair, extra pools and
// the post-quantum key fold under one Advanced row whose line says what is set. The key stays on by default (product
// rule, 2026-11-09); the fold opens by itself when the key is what stands between a connected wallet and the launch.
const poolChoice=()=>chainId+':'+pairIdx+(pick?.id==='plain'?':plain':'');
let advAuto=false;
function renderAdv(){
 const adv=$('adv');if(!adv)return;
 const pair=$('pair'),pools=$('pools'),pq=$('pq'),poolsOn=!!pools&&!pools.hidden;
 renderDividends();const divBox=$('div');
 adv.hidden=!pick||!(pair||poolsOn||pq||divBox);if(adv.hidden)return;
 const sym=q=>String(q?.symbol||'').replace(/^W(ETH|BNB|MON|HYPE)$/,'$1'),lines=[];
 if(pair||poolsOn){const list=allPoolQuotes(),main=sym(mainQuote());
  if(multiOn()){const w=poolWeights(extraPools.length);lines.push([main,...extraPools.map(i=>sym(list.find(q=>q.index===i)))].map((s,i)=>s+' '+w[i]/100+'%').join(' · '));}
  else lines.push('One '+main+' pool');}
 if(divOnNow()&&divPick.length){const as=divAssetsNow();lines.push(DIVIDEND_COPY.summary(divShare,divPick.map(x=>as.find(a=>a.address===x)?.symbol).filter(Boolean)));}
 if(pq)lines.push(pqOn?'Post-quantum key on: changing where your fees go needs a second key.':'Post-quantum key off.');
 const sum=$('adv-sum');sum.replaceChildren(...lines.map(t=>el('span',{},t)));
}
function renderPools(){
 const box=$('pools');if(!box)return;
 const show=!!pick&&!divOnNow()&&pick.style!=='flywheel'&&!isRangeKit()&&multiLive(chainId)&&multiQuotes(chainId).length>0;box.hidden=!show;
 if(!show){if(pick?.style==='flywheel'||isRangeKit()||divOnNow())extraPools=[];return;}
 const list=allPoolQuotes().filter(q=>q.address.toLowerCase()!==mainQuote().address.toLowerCase()),choice=poolChoice();
 if(!poolDefaults.has(choice)){poolDefaults.set(choice,pick.id==='plain'?[]:[pairIdx===0?multiQuotes(chainId)[0].index:0]);costRun++;cost=null;}
 extraPools=poolDefaults.get(choice).filter(i=>list.some(q=>q.index===i));
 const weights=poolWeights(extraPools.length),fresh=pricesFresh();
 const chips=list.map(q=>{const r=fresh?poolPrices.rows.find(r=>r.index===q.index):null,selected=extraPools.includes(q.index),duplicate=extraPools.some(i=>i!==q.index&&list.find(p=>p.index===i)?.address.toLowerCase()===q.address.toLowerCase()),full=!selected&&extraPools.length>=6;
  const note=duplicate?'This pool is already selected.':full?'The 70/30 split fits up to six extra pools.':r&&!r.ok?r.tick!=null?"Can't open this pool at today's price.":"Couldn't read this pool's price.":!r?'Reading price…':'';
  const b=el('button',{type:'button',class:'qq-start-opt','aria-pressed':String(selected),disabled:busy||!r?.ok||duplicate||full,'data-extra-pool':String(q.index),...(note?{'aria-describedby':'qq-pool-note-'+q.index}:{}),...(q.risk==='stock'?{title:RISK.stock(q.symbol)}:{})},q.symbol+(selected?' · '+weights[extraPools.indexOf(q.index)+1]/100+'%':''));
  b.addEventListener('click',()=>{if(busy||!r?.ok||duplicate||full||!selected&&extraPools.length>=6)return;extraPools=selected?extraPools.filter(i=>i!==q.index):[...extraPools,q.index];poolDefaults.set(choice,[...extraPools]);costRun++;cost=null;renderPair();renderPq();renderQuick();costSoon();$('pools').querySelector?.('[data-extra-pool="'+q.index+'"]')?.focus();});
  return el('div',{class:'qq-pool-chip'},b,isAddressPool(q)?el('span',{class:'qq-start-note'},'Any token'):null,note?el('span',{class:'qq-start-note',id:'qq-pool-note-'+q.index},note):null,isAddressPool(q)?el('span',{class:'qq-start-note'},ANY_TOKEN_NOTE):null);});
 const single=el('button',{type:'button',class:'qq-pq-skip',disabled:busy},'Use one pool');single.addEventListener('click',()=>{if(busy)return;extraPools=[];poolDefaults.set(choice,[]);costRun++;cost=null;renderPair();renderPq();renderQuick();costSoon();});
 if(!anyPanel){anyPanel=el('div',{class:'qq-any-token'});anyPicker=mountAnyTokenPicker(anyPanel,{chainId:()=>chainId,stocksOk,selected:selectedAddresses,onAdd:addAnyPool,enabled:()=>!busy,doc:document,fetchImpl:(...a)=>fetch(...a)});}anyPicker.setChain(chainId);
 box.replaceChildren(el('p',{class:'qq-start-k'},'Pools'),el('p',{class:'qq-start-note'},'Open more pools for your token in the same launch. Your main pool keeps 70% of the supply; the others share 30%.'),el('div',{class:'qq-start-opts',role:'group','aria-label':'Extra pools'},...chips),...(extraPools.length?[single]:[]),...list.filter(q=>q.risk==='stock'&&extraPools.includes(q.index)).map(q=>el('p',{class:'qq-start-note qq-pair-risk'},RISK.stock(q.symbol))),anyPanel);
 if(!fresh&&poolReadKey!==poolKey())void readPoolPrices();
}
async function readPoolPrices(){
 const run=++poolRun,key=poolKey(),steps=startSteps,main=mainQuote(),list=allPoolQuotes(),fixed=list.filter(q=>!isAddressPool(q));poolReadKey=key;
 try{
  const tables=await rpcMany(fixed.map(q=>['eth_call',[{to:multiFactory(chainId),data:pairStartAtCall(q.index,steps)},'latest']])),byIndex=new Map(fixed.map((q,i)=>[q.index,readPairStartAt(tables[i])]));
  const prices=await Promise.all(list.map(q=>quoteUsd(q).catch(()=>null))),mi=list.findIndex(q=>q.index===main.index),table=byIndex.get(main.index),usdPerToken=table&&prices[mi]>0?Number(table.startCapWei)/10**main.decimals*prices[mi]/1e9:null;
  const rows=list.map((q,i)=>{const table=byIndex.get(q.index);let tick=null;try{tick=alignTick({usdPerToken,quoteUsd:prices[i],quoteDecimals:q.decimals});}catch{}return {...q,tick,ok:tick!==null&&(isAddressPool(q)?tick!==0&&Math.abs(tick)<=887200:!!table&&Math.abs(tick-table.tick0)<=7000)};});
  if(run===poolRun&&key===poolKey()){poolPrices={key,rows,at:Date.now()};renderPools();renderQuick();if(extraPools.length){costRun++;cost=null;costSoon();}}
 }catch{if(run===poolRun&&key===poolKey()){poolPrices={key,rows:[],at:Date.now()};renderPools();renderQuick();}}
 finally{if(run===poolRun)poolReadKey='';}
}
// Robinhood reads go through the same-origin RPC proxy: the public RH RPC intermittently sends a doubled CORS header.
const readRpcUrl=id=>String(id)==='4663'?'/api/rpc/4663':chainById(id).rpc;
async function rpcMany(calls){const r=await fetch(readRpcUrl(chainId),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(calls.map(([method,params],id)=>({jsonrpc:'2.0',id,method,params})))}),j=await r.json();if(!Array.isArray(j))throw Error('RPC error');return calls.map((_,id)=>j.find(r=>r.id===id)?.result||'0x');}
function tierSteps(t){if(t==='custom'&&customUsd&&startBase?.usd){try{return selectedStart({tier:t,steps:startSteps,customUsd,standardUsd:startBase.usd}).steps;}catch{return startSteps;}}const tier=START_TIERS.find(x=>x[0]===t);if(!tier||tier[2]===null)return startSteps;if(!tier[2])return 0;return startBase?.usd?stepsForUsd(tier[2],startBase.usd):0;}
function capText(steps){if(!startBase)return '';const text=startCapText(startBase.usd,steps);return text?text:+capAtSteps(startBase.cap,steps).toPrecision(3)+' '+startBase.unit;}
function renderStart(){
 let box=$('startcap');
 if(!startCapOn()){box?.remove();startSteps=0;startTier='standard';return;}
 if(!box){box=el('div',{id:'qq-startcap',class:'qq-startcap'});($('adv')||$('style-blocks')).before(box);}
 startSteps=tierSteps(startTier);
 const radios=START_TIERS.map(([id,label])=>{const b=el('button',{type:'button',class:'qq-start-opt','aria-pressed':String(id===startTier)},startTierLabel(id,startBase?.usd));
  b.addEventListener('click',()=>{startTier=id;if(id==='custom'&&!startSteps)startSteps=tierSteps('floor');renderStart();renderQuick();costSoon();});return b;});
 const kids=[el('p',{class:'qq-start-k'},'Starting market cap'),el('div',{class:'qq-start-opts',role:'group','aria-label':'Starting market cap'},...radios)];
 if(startTier==='custom'){const r=el('input',{type:'range',min:'0',max:String(START_STEPS_MAX),step:'1',value:String(startSteps),'aria-label':'Starting market cap'});
  r.addEventListener('input',()=>{customUsd='';input.value='';startSteps=Number(r.value);out.textContent=capText(startSteps);renderPools();renderQuick();costSoon();});
  const out=el('span',{class:'qq-start-val'},capText(startSteps)),input=el('input',{type:'text',inputMode:'decimal',maxLength:32,value:customUsd,placeholder:'Market cap in USD','aria-label':'Custom starting market cap in USD'});
  input.addEventListener('input',()=>{customUsd=input.value;startSteps=tierSteps('custom');r.value=String(startSteps);out.textContent=capText(startSteps);renderPools();renderQuick();costSoon();});
  kids.push(el('div',{class:'qq-start-custom'},input,r,out));}
 kids.push(el('p',{class:'qq-start-note'},'A higher start makes bundling and sniping cost more: buyers pay more for the same share of the supply. The price can’t go below where it starts, and Bonded comes at 25× the start.'));
 if(startSteps>0&&startBase)kids.push(el('p',{class:'qq-start-sum'},'Starts at '+capText(startSteps)+' · Bonded at '+capText(startSteps+161)));
 box.replaceChildren(...kids);renderPools();
}

// ---- Optional post-quantum key (next-generation factory only, chains.mjs simpleLaunchNext.abi 'pq') ----
// On by default for new launches (2026-11-09, Randall); one tap opts out. On: the launch's creator role (where its LP fees go, handing the role on) is held by the shared
// QPQCreator, so changing it needs the creator's wallet AND this account quantum key. Fees keep flowing either way.
// ---- Dividends at launch (2026-12-01, qx-dividends.mjs; OFF until the flag, the launcher and Randall's copy yes) ----
// The launch goes through QDividendLaunch wrapping this exact factory call; the launch's vault holds its fee role for good,
// so the block needs one pool, no post-quantum key, no Stakers' share idea and no adaptive liquidity.
let divOn=false,divShare=DEFAULT_SHARE,divPick=[],divRenderKey='';const divLive=new Map();
const divQuote=()=>curPair()?.address||chainById(chainId)?.quote?.address||null;
const divAssetsNow=()=>dividendAssets(chainId,divQuote(),{stocksOk:stocksOk()});
const divAvail=()=>!!pick&&chainId!=='solana'&&dividendsFlagOn()&&divLive.get(String(chainId))===true&&pick.style!=='flywheel'&&!isRangeKit()&&!roundCreate.on&&
 (!!curPair()||pqFactory(chainId))&&quoteSupported(chainId,divQuote())&&divAssetsNow().length>0;
const divOnNow=()=>divOn&&divAvail();
const divConfig=()=>divOnNow()&&divPick.length?{shareBps:divShare,assets:[...divPick],weights:equalWeights(divPick.length)}:null;
const divKey=()=>divOnNow()?[divShare,divPick.join()]:null;
// The launcher must have code on the chain (fail closed: any read error keeps the block hidden).
function primeDividends(){
 const id=String(chainId);if(!dividendsFlagOn()||divLive.has(id)||id==='solana')return;divLive.set(id,false);
 getCodeOn(id)(DIVIDEND_LAUNCHER).then(c=>{if(typeof c==='string'&&c.length>2){divLive.set(id,true);renderQuick();}}).catch(()=>{});
}
function afterDividends(){if(divOnNow())extraPools=[];divRenderKey='';renderDividends();renderPools();renderPq();renderQuick();costSoon();}
function renderDividends(){
 primeDividends();let box=$('div');
 if(!divAvail()){box?.remove();divRenderKey='';return;}
 const assets=divAssetsNow();divPick=divPick.filter(a=>assets.some(x=>x.address===a));
 const key=JSON.stringify([chainId,divQuote(),divOn,divShare,divPick,assets.map(a=>a.address),busy]);
 if(box&&key===divRenderKey)return;divRenderKey=key;
 if(!box){box=el('div',{id:'qq-div',class:'qq-startcap qq-div'});$('adv-body').append(box);}
 const check=el('input',{type:'checkbox',id:'qq-div-on',checked:divOn,disabled:busy});
 check.addEventListener('change',()=>{if(busy)return;divOn=check.checked;if(divOn&&!divPick.length)divPick=[assets[0].address];afterDividends();});
 const kids=[el('label',{class:'qxc-check qq-pq-toggle'},check,el('strong',{},DIVIDEND_COPY.toggle))];
 if(divOn){
  const shares=SHARE_OPTIONS.map(bps=>{const b=el('button',{type:'button',class:'qq-start-opt','aria-pressed':String(bps===divShare),disabled:busy,'data-div-share':String(bps)},bps/100+'%');
   b.addEventListener('click',()=>{if(busy)return;divShare=bps;afterDividends();});return b;});
  const chips=assets.map(a=>{const on=divPick.includes(a.address),full=!on&&divPick.length>=MAX_ASSETS;
   const b=el('button',{type:'button',class:'qq-start-opt','aria-pressed':String(on),disabled:busy||full,'data-div-asset':a.address},a.symbol);
   b.addEventListener('click',()=>{if(busy||full)return;divPick=on?divPick.filter(x=>x!==a.address):[...divPick,a.address];afterDividends();});return b;});
  const syms=divPick.map(x=>assets.find(a=>a.address===x)?.symbol).filter(Boolean);
  kids.push(el('p',{class:'qq-start-k'},DIVIDEND_COPY.shareLabel),el('div',{class:'qq-start-opts',role:'group','aria-label':DIVIDEND_COPY.shareLabel},...shares),
   el('p',{class:'qq-start-k'},DIVIDEND_COPY.assetsLabel),el('div',{class:'qq-start-opts',role:'group','aria-label':DIVIDEND_COPY.assetsLabel},...chips),
   el('p',{class:'qq-start-note',id:'qq-div-line'},syms.length?DIVIDEND_COPY.line(divShare,syms):DIVIDEND_COPY.pickNote),
   el('p',{class:'qq-start-note'},DIVIDEND_COPY.lockedNote+(multiLive(chainId)?' '+DIVIDEND_COPY.poolsNote:'')));
 }
 box.replaceChildren(...kids);
}
let pqOn=false,pqOptOut=false,pqSigner=null,pqReady=false,pqControl=null,pqPanel=null;
const pqKeyHex=()=>pqOn&&pqReady&&pqSigner&&!pqSigner.locked&&pqSigner.backupVerified&&/^0x[0-9a-f]{64}$/i.test(pqSigner.publicKeyHex||'')?pqSigner.publicKeyHex.toLowerCase():null;
const pqBlocked=()=>pqOn&&!pqKeyHex();
function renderPq(){
 let box=$('pq');
 if(!pqOnChain()){box?.remove();pqOn=false;return;}
 if(divOnNow()||suiteActive()){if(!box){box=el('div',{id:'qq-pq',class:'qq-pq'});$('adv-body').append(box);}pqOn=false;box.replaceChildren(el('p',{class:'qq-start-note'},suiteActive()?CREATE_OPTIONS_COPY.call:DIVIDEND_COPY.pqNote));return;}
 pqOn=!pqOptOut;
 if(!box){box=el('div',{id:'qq-pq',class:'qq-pq'});$('adv-body').append(box);}
 const check=el('input',{type:'checkbox',id:'qq-pq-on',checked:pqOn});
 check.addEventListener('change',()=>{pqOptOut=!check.checked;renderPq();renderQuick();costSoon();});
 const kids=[el('label',{class:'qxc-check qq-pq-toggle'},check,el('strong',{},'Add a post-quantum key')),
  el('p',{class:'qq-start-note'},'Optional. With it on, changing where this launch’s LP fees go, or handing that role on, needs your wallet and your QHooks quantum key. Fees keep flowing whatever happens to either key.')];
 if(pqOn){
  if(!pqPanel){pqPanel=el('div',{class:'qq-pq-key'});pqControl=mountAccountQuantum(pqPanel,{hub,id:'qqk',mode:'launch',enabled:()=>!busy,onChange:st=>{pqSigner=st.signer||null;pqReady=!!st.ready;renderPqStatus();renderQuick();costSoon();}});}
  const skip=el('button',{type:'button',id:'qq-pq-skip',class:'qq-pq-skip'},'Launch without a post-quantum key');
  skip.addEventListener('click',()=>{pqOptOut=true;renderPq();renderQuick();costSoon();});
  kids.push(pqPanel,el('p',{id:'qq-pq-status',class:'qxc-fine'}),skip);
 }
 box.replaceChildren(...kids);renderPqStatus();
}
function renderPqStatus(){const p=$('pq-status');if(!p)return;const k=pqKeyHex();
 p.textContent=k?'Key ready: '+k.slice(0,10)+'…'+k.slice(-6)+'. It is set in the same launch transaction.':'Unlock your quantum key above, with its backup saved, to launch with it.';}

// One line: how much of the LP fees stays as liquidity (the rest goes to the creator's wallet).
function renderRangeShare(){
 let box=$('rangeshare');
 if(!isRangeKit()){box?.remove();return;}
 if(!box){box=el('div',{id:'qq-rangeshare',class:'qq-startcap qq-rangeshare'});$('style-blocks').after(box);}
 const opts=RANGE_SHARES.map(([v,label])=>{const b=el('button',{type:'button',class:'qq-start-opt','aria-pressed':String(v===rangeBps),disabled:busy,'data-range-bps':String(v)},label);
  b.addEventListener('click',()=>{if(busy)return;rangeBps=v;renderRangeShare();renderQuick();});return b;});
 box.replaceChildren(el('p',{class:'qq-start-k'},'LP fees kept as liquidity'),el('div',{class:'qq-start-opts',role:'group','aria-label':'LP fees kept as liquidity'},...opts),
  el('p',{class:'qq-start-note'},rangeBps===10000?'All of your LP fees become liquidity around the price.':'The other '+(100-rangeBps/100)+'% of your LP fees comes to your wallet.'));
}
function openQuick(id,{scroll=false}={}){
 const card=ideaCard(chainId,id)||ideaCard(chainId,'fair');if(!card)return;pick=card;$('quick').hidden=false;announcePick(card.id);
 renderPair();customUsd='';startTier=simpleDefault?QUICK_LAUNCH_DEFAULTS.startTier:card.startUsd?'custom':URL_TIER||DEFAULT_TIER[chainId]||'standard';startSteps=0;if(startCapOn()){void readStartBase().then(()=>{if(card.startUsd&&startBase?.usd){startSteps=stepsForUsd(card.startUsd,startBase.usd);renderStart();renderQuick();costSoon();}});}renderStart();
 renderPq();$('style-name').textContent=card.name;$('style-line').textContent=card.what;
 $('style-blocks').replaceChildren(...card.blocks.map(icon));renderRangeShare();
 for(const a of document.querySelectorAll('#qq-cards [data-launch]'))a.setAttribute('aria-pressed',String(a.dataset.launch===card.id));
 if(!$('done').hidden){$('done').hidden=true;$('launch').hidden=false;$('name').value='';$('symbol').value='';note('');}
 cost=null;renderQuick();void refreshCost();
 if(scroll){$('quick').scrollIntoView({block:'start',behavior:'auto'});$('name').focus({preventScroll:true});}
}

const costKey=v=>JSON.stringify(v,(_k,value)=>typeof value==='bigint'?value.toString():value);
// Team buy: the first buy is part of the launch call's value and of the total shown.
const withBuy=(c,buy)=>({...c,buyWei:buy.toString(),totalWei:(BigInt(c.totalWei)+(buyIsToken()?0n:buy)).toString(),valueWei:(BigInt(c.valueWei)+(buyIsToken()?0n:buy)).toString()});
const buyText=buy=>buyIsToken()?String(Number(BigInt(buy))/10**buyQuoteNow().decimals)+' '+buyQuoteNow().symbol:ethText(buy)+' '+chainById(chainId).native;
function fields(){return {name:$('name').value,symbol:$('symbol').value,image,banner,description:$('description')?.value||'',x:$('x')?.value||'',telegram:$('telegram')?.value||'',website:$('website')?.value||'',buyQuote:firstBuyWei(),teamBuy:teamDraft(),...(suiteActive()?{launchOptions:createOptions.snapshot()}:{}),...(suiteActive()?{recapture:arbOn()}:{} )};}
function quickReadinessHost(){let host=$('readiness');if(!host){host=el('div',{id:'qq-readiness',class:'qq-readiness',role:'status','aria-live':'polite','aria-atomic':'true'});$('launch').before(host);$('launch').setAttribute('aria-describedby','qq-readiness');}return host;}
function renderQuick(){
 renderArbOption();
 mountLaunchTickerInput($('symbol')).paint();
 if(!pick)return;const c=chainById(chainId),conn=hub.snapshot().current;
 if(!firstBuyBox.isConnected)$('launch')?.before(firstBuyBox);if(!roundCreate.node.isConnected)firstBuyBox.after(roundCreate.node);void roundCreate.refresh();firstBuyBox.hidden=!firstBuyOk();buyUnit.textContent=(LAUNCH_BUY_QUOTE?buyQuoteNow().symbol.replace(/^W/,''):c.native)+' ';teamEvm.setAvailable(firstBuyOk());buyInput.disabled=busy;paintBuyPct();paintTeamSendEvm();paintResetApproval();approveBuyButton.hidden=!approvalNeeded||!firstBuyOk()||firstBuyWei()!==approvalNeeded.buy||buySpender()!==approvalNeeded.factory||hub.snapshot().current!==approvalNeeded.conn||buyQuoteNow().address!==approvalNeeded.quote.address;approveBuyButton.disabled=busy;approveBuyButton.textContent=LAUNCHBUY_COPY.approve(buyQuoteNow().symbol);
 let validationError='';try{validateQuick(fields());}catch(e){validationError=e.message;}
 const optionErrors=suiteErrors();createOptions?.showErrors(optionErrors);if(optionErrors.length)validationError=optionErrors[0].message;
 const box=$('cost');
 const keyReady=!validationError&&!priceBlocked()&&!poolsBlocked()&&!pqBlocked();
 const reviewKey=keyReady?costKey([fields(),pick.style,pick.snipe,startCapOn()?startSteps:0,pqOnChain()?pqKeyHex():null,executionTarget(),curPair()?.index||0,multiFields(),divKey()]):null;
 feeKey=costKey([chainId,pick.id,startSteps,pairIdx,extraPools,fields()]);
 const expired=!!cost?.live&&Number(cost.quote?.expiresAt)<=Date.now(),bound=!!cost?.live&&cost.owner===conn?.owner&&cost.key===reviewKey&&!expired;
 const displayCost=cost&&(!cost.live||bound)?cost:null;
 const feeView=feePresentation.observe({key:feeKey,generation:costRun,available:!!displayCost,error:expired?'Fee estimate expired. Retry.':costError,errorCurrent:expired,expiresAt:displayCost?.live?Number(displayCost.quote.expiresAt):0,busy});
 const preview=evmPreview();preview?.update(evmModel({chain:c,card:pick,baseFee:QUICK_PRESET.fee,antiSnipe:pick.blocks?.some(b=>b.id==='antiSnipe')}));preview?.setFeeStatus(feeView,retryFeePreview);
 if(!displayCost)box.replaceChildren(el('p',{class:'qq-total'},feeView.message));
 else{const line=(k,v)=>el('div',{class:'qxc-summary-line'},el('span',{},k),el('b',{class:'qxc-number'},v));
  const rangeWei=isRangeKit()&&cost.gasPriceWei?BigInt(RANGE_GAS.make+(pqOnChain()&&pqKeyHex()?RANGE_GAS.pointPq:RANGE_GAS.point))*BigInt(cost.gasPriceWei):0n,totalWei=BigInt(cost.totalWei)+rangeWei;
  const dollars=usd?' · about $'+(Number(totalWei)/1e18*usd).toFixed(2):'';
  box.replaceChildren(el('p',{class:'qq-total qxc-number'},ethText(totalWei)+' '+c.native+dollars),
   line('Launch fee',ethText(cost.feeWei)+' '+c.native),...(BigInt(cost.buyWei||0)>0n?[line('First buy',buyText(cost.buyWei))]:[]),line('Network gas · up to',ethText(cost.networkWei)+' '+c.native),...(rangeWei?[line('Range setup gas · about',ethText(rangeWei)+' '+c.native)]:[]),
   ...(cost.live&&!cost.quote.funded?[el('p',{class:'qxc-fine qq-short','data-error':'true'},'Add '+ethText(BigInt(cost.quote.requiredBalance)-BigInt(cost.quote.balance))+' '+c.native+' on '+c.name+' to launch.')]:[]),el('p',{class:'qxc-fine'},isRangeKit()?(cost.live?'Priced for this launch from your wallet’s estimate. ':'Planning estimate. Connect a wallet for this launch’s own estimate. ')+'Launch, create its range, point its LP fees there: one approval where your wallet can batch, otherwise three.':guardedBuy()&&erc20Buy()?LAUNCHBUY_COPY.approvalNote:cost.live?'Priced for this launch from your wallet’s estimate. One transaction, one confirmation.':'Planning estimate. Connect a wallet for this launch’s own estimate. One transaction, one confirmation.'));}
 appendArbRecaptureLine(box,c,pick.blocks||[],launchFactory());
 if(!suiteActive())box.append(splitPreviewNode(quickSplitPreview(isRangeKit()?rangeBps:0),{quick:true}));
 for(const id of ['name','symbol','image','banner','description','x','telegram','website'])if($(id))$(id).disabled=busy;
 const b=$('launch');
 // A token image is required (2026-11-10): no launch, or chain switch for one, until the image is ready.
 const needImage=!image,needBanner=!banner;$('need-image').hidden=true;$('need-banner').hidden=!image||!needBanner||busy;
 const readiness=launchReadiness({available:CREATE_EXECUTION_ENABLED&&!!quickFactory(chainId),hold:CREATE_EXECUTION_HOLD,busy,image,name:$('name').value,symbol:$('symbol').value,banner,bannerMessage:$('need-banner').textContent,validationError,taken:!!taken,wallet:!!conn,wrongChain:!!conn&&conn.chainId!==chainId,chainMessage:'Switch your wallet to '+c.name+' to review the launch cost.',chainLabel:'Switch to '+c.short+' and launch',priceBlocked:priceBlocked(),poolsBlocked:poolsBlocked(),keyBlocked:pqBlocked(),cost:bound,costError:feeView.phase==='unavailable'?feeView.message:costError,funded:cost?.live?cost.quote.funded:null,balanceMessage:box.querySelector('.qq-short')?.textContent});
 b.disabled=readiness.disabled;b.textContent=readiness.label;paintLaunchReadiness(quickReadinessHost(),readiness);
 const total=document.getElementById('cr5-total');if(total)total.textContent=displayCost?(cost.live?'Wallet estimate · ':'Planning estimate · ')+ethText(BigInt(cost.totalWei)+(isRangeKit()&&cost.gasPriceWei?BigInt(RANGE_GAS.make+(pqOnChain()&&pqKeyHex()?RANGE_GAS.pointPq:RANGE_GAS.point))*BigInt(cost.gasPriceWei):0n))+' '+c.native:feeView.phase==='reading'?'Reading fees…':'Fees unavailable · retry below';
 const defaults=document.getElementById('cr5-defaults');if(defaults){
  defaults.replaceChildren(document.createTextNode(pick.name+' · '));
  // launchfix 2026-11-27: name the picked tier ($20K / $50K start); only the slider/custom tier says Custom start.
  const label=el('span',{},startSteps?(startTier!=='custom'&&START_TIERS.find(x=>x[0]===startTier)?.[1])||'Custom start':'Standard start');
  // Only the authored Standard start label is a definition target. The custom
  // tier’s displayed estimate is not an exact factory read for that tier.
  if(!startSteps){label.dataset.glossaryTerm='standard-start';label.dataset.glossaryOwned='';}
  const allocated=suiteActive()&&createOptions.snapshot().locksEnabled?createOptions.snapshot().lockRows.reduce((n,r)=>n+Number(r.percent||0),0):0;
  defaults.append(label,document.createTextNode(allocated?' · '+(100-allocated)+'% in pool · '+allocated+'% locked · LP locked':' · 100% in pool · LP locked'));
  setGlossaryContext(defaults,{kind:'draft',start:{standardUsd:startBase?.usd??null,actualUsd:startSteps?null:startBase?.usd??null,chainId:String(chainId),quoteSymbol:startBase?.unit??null,steps:startSteps}});
 }
 // A contributor round replaces the launch button and its cost (the settler pays the launch fee later).
 {const ro=roundCreate.on;$('launch').hidden=ro||!$('done').hidden;box.hidden=ro;const rd=$('readiness');if(rd)rd.hidden=ro;}
 renderAdv();const adv=$('adv');if(!pqBlocked())advAuto=false;else if(adv&&!adv.hidden&&conn&&conn.chainId===chainId&&!advAuto){advAuto=true;adv.open=true;const custom=document.getElementById('cr5-customize');if(custom)custom.open=true;}
 createOptions?.sync({chainId,busy,rewards:divOnNow(),shareBps:divShare,kit:pick.name,kitId:pick.id},{rewards:$('div'),anti:$('ideas'),teamBuy:teamEvm.node,round:roundCreate.node,firstBuy:firstBuyBox});
 const firstDetails=$('firstbuy-details');if(firstDetails)firstDetails.hidden=!firstBuyOk();
}

async function rpc(method,params){const c=chainById(chainId);const r=await fetch(String(chainId)==='4663'?'/api/rpc/4663':c.rpc,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});const j=await r.json();if(j.error||typeof j.result!=='string')throw Error(j.error?.message||'RPC error');return j.result;}
async function readFee(){
 const key=chainId+':'+launchFactory();if(!feeRead.has(key))feeRead.set(key,rpc('eth_call',[{to:launchFactory(),data:'0xc763e5a1'},'latest']).then(r=>launchFeeWei(r,chainId)).catch(()=>{feeRead.delete(key);return launchFeeWei(null,chainId);}));
 return feeRead.get(key);
}
// Cost shown before any wallet prompt. With a connected wallet on the right chain and valid fields, the guided flow's
// own fee quote (quoteNextChain: wallet estimate +25%, 2 x base fee + tip, review caps) prices this exact transaction,
// and that quoted transaction is what gets sent after a recheck. Otherwise: planning gas x the public gas price.
const walletRequest=conn=>(method,params)=>conn.entry.provider.request({method,params});
// Checks whether this chain's clean-token launch contract has code (cached; see qx-quick-launch-core primeCleanFactory).
const getCodeOn=id=>a=>fetch(String(id)==='4663'?'/api/rpc/4663':chainById(id).rpc,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_getCode',params:[a,'latest']})}).then(r=>r.json()).then(j=>j.result);
const primeClean=(id,o)=>primeCleanFactory(id,getCodeOn(id),o),primePairs=(id,o)=>primePairsFactory(id,getCodeOn(id),o),primeMulti=(id,o)=>primeMultiFactory(id,getCodeOn(id),o);
// Multi-only chains have no cards until code exists, so probe them before they can enter the picker.
async function probeQuickChains(){
 const requested=urlChain();
 await Promise.all(visibleChains().filter(c=>multiFactory(c.id)&&!quickFactory(c.id)).map(async c=>{
  const result=await primeMulti(c.id).catch(()=>null);if(!result?.changed||busy)return;
  if(requested===c.id&&urlChain()===requested){quickChain=c.id;pick=null;extraPools=[];poolPrices=null;pairIdx=0;}
  renderIdeas();
  if(requested===c.id&&urlChain()===requested){const hash=/^#quick(?:-([a-z-]+))?$/.exec(location.hash||'');if(hash)openQuick(hash[1]||'fair',{scroll:true});else if(!pick)openQuick(QUICK_LAUNCH_DEFAULTS.cardId);}
 }));
}
async function refreshCost(){
 if(!pick||!quickFactory(chainId))return null;
 renderPools();if(poolsBlocked()){cost=null;renderQuick();return null;}
 // The launch contract must be settled before the price of the exact transaction is read.
 await primeClean(chainId,{background:true}).catch(()=>{});const run=++costRun,style=pick.style,snipe=pick.snipe,steps=startCapOn()?startSteps:0,pqKey=pqOnChain()?pqKeyHex():null,pair=curPair(),quoteIndex=pair?pair.index:0;
 try{
  const conn=hub.snapshot().current,fee=await readFee();let next=null;if(run!==costRun)return cost;approvalNeeded=null;
  if(conn&&conn.chainId===chainId&&!pqBlocked()){let f=null;try{f=fields();validateQuick(f);}catch{f=null;}
   if(suiteErrors().length)throw Object.assign(Error(suiteErrors()[0].message),{createOptions:true,errors:suiteErrors()});
   if(f){const salt=randomSalt(),params={...f,style,snipe,salt,steps,startCap:startCapOn(),pq:pqOnChain(),pqKey,quoteIndex,...multiFields()},dc=divConfig(),value=launchBuyValue(fee,f.buyQuote,{erc20:buyIsToken()});
    let data=encodeQuickLaunch(params),call=dc?{to:DIVIDEND_LAUNCHER,data:encodeDividendLaunch(launchFactory(),data,dc),value}:{to:launchFactory(),data,value};
    let suitePlan=null;
    if(suiteActive()){
     suitePlan=await buildCreateCall({legacyCall:call,factoryCall:{to:launchFactory(),data,value},state:createOptions.snapshot(),chainId,factory:launchFactory(),sender:conn.owner,salt,quoteIndex,quote:buyQuoteNow().address,rewards:dc,recapture:arbOn(),rpc:walletRequest(conn),params});call=suitePlan.call;
     if(buyIsToken()&&BigInt(f.buyQuote)>0n){const quote=buyQuoteNow(),factory=SUITE_V2_ADDRESS,state=await readLaunchBuy({request:walletRequest(conn),quote,owner:conn.owner,factory,buy:f.buyQuote});if(state.approval){if(run!==costRun)return cost;approvalNeeded={conn,chainId,factory,quote,buy:f.buyQuote};f=null;}}
     if(run===costRun)createOptions.showPredicted(suitePlan.predicted);
    }
    if(!suiteActive()&&guardedBuy()){
     if(dc)throw Object.assign(Error(LAUNCHBUY_COPY.dividends),{launchBuy:true});
     if(erc20Buy()){
      const quote=buyQuoteNow(),factory=launchFactory(),state=await readLaunchBuy({request:walletRequest(conn),quote,owner:conn.owner,factory,buy:f.buyQuote});
      if(state.approval){if(run!==costRun)return cost;approvalNeeded={conn,chainId,factory,quote,buy:f.buyQuote};f=null;}
     }
     if(f){const minTokensOut=await simulateLaunchBuy({request:walletRequest(conn),owner:conn.owner,call});data=encodeQuickLaunch({...params,minTokensOut});call={...call,data};}
    }
    if(f){
    const quote=await quoteCall({chainId,request:walletRequest(conn),owner:conn.owner,call});
    next={...withBuy(quickCost({feeWei:fee,gas:quote.gas,gasPriceWei:BigInt(quote.transaction.maxFeePerGas),dataFeeWei:quote.dataFeeWei||0}),BigInt(f.buyQuote||0)),live:true,quote,owner:conn.owner,suite:suitePlan,key:costKey([f,style,snipe,steps,pqKey,call.to,quoteIndex,multiFields(),divKey()])};}}}
  if(!next){const price=await rpc('eth_gasPrice',[]),buy=firstBuyWei();next={...withBuy(quickCost({feeWei:fee,gas:Math.ceil((PLANNING_GAS[style]+(divOnNow()?DIVIDEND_EXTRA_GAS:0))*1.25),gasPriceWei:2n*BigInt(price)}),buy>0n?buy:0n),live:false};}
  if(run!==costRun)return cost;cost=next;
 }catch(e){if(run===costRun){cost=null;if(e.createOptions){if(e.predicted)createOptions.showPredicted(e.predicted);createOptions.showErrors(e.errors);}costError=e?.launchBuy||e?.createOptions?e.message:/insufficient|exceeds balance/i.test(String(e?.message))?launchError(e):/review limit/i.test(String(e?.message))?launchError(e):'Reading network fees. Trying again in a few seconds.';clearTimeout(costTimer);if(!e.createOptions)costTimer=setTimeout(()=>void refreshCost(),10000);}}
 if(run===costRun){if(cost)costError='';renderQuick();}return cost;
}
let costTimer=null;const costSoon=()=>{clearTimeout(costTimer);costTimer=setTimeout(()=>void refreshCost(),400);};

// Downscale the picked image to a small square JPEG that fits inside the token's on-chain meta (4 KB).
async function thumbnail(file){
 if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error('Choose a PNG, JPEG or WebP image.');
 if(file.size>8e6)throw Error('Choose an image under 8 MB.');
 const bitmap=await createImageBitmap(file);try{const side=Math.min(bitmap.width,bitmap.height);
 for(const [px,q] of [[96,.82],[80,.78],[64,.74],[64,.6],[48,.6]]){
  const canvas=el('canvas',{width:px,height:px}),ctx=canvas.getContext('2d');ctx.fillStyle='#fbf9f4';ctx.fillRect(0,0,px,px);
  ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,px,px);
  const url=canvas.toDataURL('image/jpeg',q);if(url.length<=LAUNCH_ICON_LIMIT)return url;
 }
 throw Error('That image is too detailed to store. Try a simpler one.');
 }finally{bitmap.close();}
}

const rememberLast=v=>{try{localStorage.setItem(LAST,JSON.stringify(v));}catch{/* the receipt is still shown on this page */}};
function showDone(token,hash,kit=null){
 const c=chainById(chainId);paintQuickLaunchResult({chain:c,name:$('name').value,symbol:$('symbol').value,image,token,hash});const fl=$('floor-next');if(fl)fl.remove();if(pick?.kit==='floor'){const a=el('a',{id:'qq-floor-next',class:'qxc-primary',href:'/floor?chain='+chainId+'&token='+token},'Next: turn fees into a buy wall →');$('open-market').after(a);}
 $('range-next')?.remove();$('range-line')?.remove();if(kit?.range){const a=el('a',{id:'qq-range-next',class:kit.ok?'qxc-secondary':'qxc-primary',href:'/range?chain='+chainId+'&token='+token},kit.ok?'See your range →':'Finish the range →');$('open-market').after(a);
  if(kit.ok)a.before(el('p',{id:'qq-range-line',class:'qxc-fine'},'LP fees go to its range '+kit.range.slice(0,6)+'…'+kit.range.slice(-4)+'. Liquidity starts after four price checks, 15 minutes apart.'));}
 $('done').focus?.();
}
async function receipt(provider,hash){
 for(let i=0;i<240;i++){
  const r=await provider.request({method:'eth_getTransactionReceipt',params:[hash]}).catch(()=>null);
  if(r)return r;await new Promise(res=>setTimeout(res,i<20?750:2000));
 }
 throw Error('The network took too long to confirm. Your transaction may still land; check it with the link below.');
}
// ---- Auto-range kit: launch + make the range + point the LP fees at it ----
const callAt=tx=>rpc('eth_call',[tx,'latest']);
/// One plain transaction after the launch (make or point): simulated, gas from the network's estimate, fees like /range.
async function sendOne(provider,from,call,{onAsk=()=>{},onHash=()=>{}}={}){
 const tx={from,to:call.to,data:call.data,value:call.value||'0x0'};
 try{await callAt(tx);tx.gas='0x'+(BigInt(await rpc('eth_estimateGas',[tx]))*13n/10n).toString(16);}catch{throw Error('This step would fail right now. Nothing was sent.');}
 try{const b=JSON.parse(await fetch(readRpcUrl(chainId),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_getBlockByNumber',params:['latest',false]})}).then(r=>r.text())).result,tip=BigInt(await provider.request({method:'eth_maxPriorityFeePerGas'}).catch(()=>'0x0'));
  if(b?.baseFeePerGas){tx.maxPriorityFeePerGas='0x'+tip.toString(16);tx.maxFeePerGas='0x'+(BigInt(b.baseFeePerGas)*2n+tip).toString(16);}}catch{}
 if(call.nonce)tx.nonce=call.nonce;
 onAsk();const hash=await provider.request({method:'eth_sendTransaction',params:[tx]});onHash(hash);
 const r=await receipt(provider,hash);if(r.status!=='0x1')throw Error('The network refused this step. Only network gas was spent.');return r;
}
async function launchWithRange(conn,sent,factory,f){
 const provider=conn.entry.provider,from=conn.owner,native=chainById(chainId).native,pq=pqOnChain()?pqKeyHex():null;
 note('Working out your range address…');
 const plan=await planRange({call:callAt,tx:sent,owner:from,bps:rangeBps});
 let until=0n,point;
 if(pq){note('Signing the fee step with your quantum key…');until=BigInt(Math.floor(Date.now()/1000)+840);point=pointCallPq(plan,{signer:pqSigner,chainId,nonce:0n,until});}
 else point=pointCall(plan);
 if(hub.snapshot().current!==conn)throw Error('Your wallet changed. Review your launch again.');
 const arbMake=arbOn()?floorCall(factory,plan.id):null,arbState=arbMake?await canonicalFloorState(factory,plan.id,walletRequest(conn)):null;
 const calls=[{to:sent.to,data:sent.data,value:sent.value},makeCall(plan),point,...(arbMake&&!arbState.exists?[arbMake]:[])];
 let hash=null,token=null,rangeErr='',arbErr='';
 const receipts=await sendBatch(provider,{from,chainId,calls,onStatus:t=>{note(t);if(/^Sent/.test(t))$('waiting').hidden=false;}});
 if(receipts){
  hash=receipts.find(r=>r.transactionHash)?.transactionHash||null;token=launchedToken({logs:receipts.flatMap(r=>r.logs||[])},factory);
  if(!token)throw Error('The launch confirmed, but its token could not be read. Check your wallet activity.');
 }else{
  // One by one: the launch first (as any one-tap launch), then the two range steps.
  note('Step 1 of 3: confirm '+ethText(cost.totalWei)+' '+native+' or less in your wallet: the launch fee plus network gas.');
  hash=await provider.request({method:'eth_sendTransaction',params:[sent]});
  rememberLast({chainId,hash,name:f.name.trim(),symbol:f.symbol.trim().toUpperCase(),at:Date.now()});
  $('tx-wait').href=chainById(chainId).explorer+'/tx/'+hash;$('waiting').hidden=false;note('Sent. Waiting for the network to confirm…');
  const r=await receipt(provider,hash);
  if(r.status!=='0x1')throw Error('The network refused this launch. Nothing was created; only network gas was spent.');
  token=launchedToken(r,factory);if(!token)throw Error('The launch confirmed, but its token could not be read. Open the transaction link to see it.');
  try{
   note('Step 2 of 3: create the range. Confirm in your wallet.');await sendOne(provider,from,makeCall(plan));
   let p3=point;
   if(pq){until=BigInt(Math.floor(Date.now()/1000)+840);p3=pointCallPq(plan,{signer:pqSigner,chainId,nonce:0n,until});
    if(!(await checkPqMessage({call:callAt,plan,until,messageHex:p3.messageHex})))throw Error('The signed message did not match the contract. Nothing was sent.');}
   note('Step 3 of 3: point your LP fees at the range. Confirm in your wallet.');await sendOne(provider,from,p3);
  }catch(e){rangeErr=launchError(e);}
  if(arbMake)try{await ensureCanonicalFloor({factory,poolId:plan.id,rpc:walletRequest(conn),send:make=>sendOne(provider,from,make),onStatus:note});}catch(e){arbErr=e.message;}
 }
 rememberLast({chainId,hash,token,name:f.name.trim(),symbol:f.symbol.trim().toUpperCase(),at:Date.now()});
 fetch('/api/range/register',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chain:chainId,range:plan.range})}).catch(()=>{});
 const pays=rangeErr?'':await payoutOf({call:callAt,plan}).catch(()=>'');
 $('waiting').hidden=true;
 const ok=pays===plan.range;
 note(ok?'Your token launched. Its LP fees go to its range.':'Your token launched. '+(rangeErr||'The range step did not finish.')+' Finish it on the range page.',!ok);
 showDone(token,hash||'',{range:plan.range,ok});
 if(arbMake&&!arbErr)note('Your token launched. Arb recapture: on.'+(ok?' Its LP fees go to its range.':' '+(rangeErr||'The range step did not finish.')+' Finish it on the range page.'),!ok);
 if(arbErr){note('Your token launched. Its buy wall still needs confirmation. '+arbErr,true);arbRecovery(conn,factory,plan.id);}
}
async function launch(){
 if(busy||!pick||!quickFactory(chainId))return;if(!CREATE_EXECUTION_ENABLED){note(CREATE_EXECUTION_HOLD,true);return;}
 const optionErrors=suiteErrors();if(optionErrors.length){createOptions.showErrors(optionErrors,{open:true});return;}
 let conn=hub.snapshot().current;if(!conn){hub.open();return;}
 let f;try{f=fields();validateQuick(f);}catch(e){note(e.message,true);return;}
 try{await assertTickerFree({symbol:f.symbol,chainId,creator:conn.owner});}catch(e){if(e instanceof TickerTaken){showTaken(e.result);renderQuick();return;}throw e;}
 busy=true;note('');renderQuick();
 try{
  if(conn.chainId!==chainId){note('Switching your wallet to '+chainById(chainId).name+'…');conn=await hub.switchChain(chainId);busy=false;await refreshCost();note('Check the cost, then launch.');return;}
  if(pqBlocked()){busy=false;note('Unlock your quantum key, or turn the post-quantum key off, then launch.',true);return;}
  if(priceBlocked()||poolsBlocked()){if(poolsBlocked())void readPoolPrices();busy=false;note('Refreshing price… The starting market cap needs a live price. Try again in a moment, or choose Standard.',true);return;}
  const startReviewKey=JSON.stringify([startTier,startSteps,customUsd,startBase]);
  if(divOnNow()&&!divPick.length){busy=false;note(DIVIDEND_COPY.pickNote,true);return;}
  const key=costKey([f,pick.style,pick.snipe,startCapOn()?startSteps:0,pqOnChain()?pqKeyHex():null,executionTarget(),curPair()?.index||0,multiFields(),divKey()]);
  // The person must have seen the price of this exact transaction before the wallet opens.
  if(!cost?.live||cost.key!==key||cost.owner!==conn.owner){busy=false;await refreshCost();note('Check the cost, then launch.');return;}
  if((guardedBuy()||suiteActive()&&BigInt(f.buyQuote)>0n)&&buyIsToken()){const state=await readLaunchBuy({request:walletRequest(conn),quote:buyQuoteNow(),owner:conn.owner,factory:buySpender(),buy:f.buyQuote});if(state.approval){cost=null;busy=false;await refreshCost();note(LAUNCHBUY_COPY.approveStep(buyQuoteNow().symbol));return;}}
  const tx=await recheckCall(chainId,{request:walletRequest(conn),quote:cost.quote}).catch(async e=>{busy=false;await refreshCost();throw e;});
  // Dividends: the wallet signs the launcher call; the start price and the Launched read use the factory call inside it.
  if(suiteActive()&&(!cost.suite?.usedSuite||tx.to!==cost.suite.call.to||tx.data!==cost.suite.call.data||BigInt(tx.value)!==BigInt(cost.suite.call.value)))throw Error(START_PRICE_HOLD);
  const inner=suiteActive()?cost.suite.factoryCall:divOnNow()?checkDividendTx(tx,{launcher:DIVIDEND_LAUNCHER,factory:launchFactory(),dividends:divConfig()}):{to:tx.to,data:tx.data};
  const factory=String(inner.to).toLowerCase(),sent={from:conn.owner,to:tx.to,data:tx.data,value:tx.value,gas:tx.gas,maxFeePerGas:tx.maxFeePerGas,maxPriorityFeePerGas:tx.maxPriorityFeePerGas};
  const shownCapUsd=capAtSteps(startBase?.usd,startSteps);
  const selectedCapUsd=selectedStart({tier:startTier,steps:startSteps,customUsd,standardUsd:startBase?.usd}).selectedCapUsd;
  await assertQuickStart({chainId,transaction:{...sent,to:inner.to,data:inner.data},expectedFactory:launchFactory(),expectedSteps:startSteps,expectedQuoteIndex:curPair()?.index||0,shownCapUsd,selectedCapUsd,quoteUsd:startBase?.quoteUsd,request:walletRequest(conn)});
  if(startReviewKey!==JSON.stringify([startTier,startSteps,customUsd,startBase])||priceBlocked()||poolsBlocked()||key!==costKey([fields(),pick.style,pick.snipe,startCapOn()?startSteps:0,pqOnChain()?pqKeyHex():null,executionTarget(),curPair()?.index||0,multiFields(),divKey()])||hub.snapshot().current!==conn)throw Error(START_PRICE_HOLD);
  if(await uploadTokenBanner(bannerData)!==f.banner||hub.snapshot().current!==conn)throw Error('Your banner changed. Review your launch again.');
  const boughtQuote=(guardedBuy()||suiteActive()&&BigInt(f.buyQuote)>0n)&&buyIsToken()?{chainId,owner:conn.owner,quote:buyQuoteNow().address,factory:buySpender()}:null;
  if(!suiteActive()&&guardedBuy())await simulateLaunchBuy({request:walletRequest(conn),owner:conn.owner,call:{to:sent.to,data:sent.data,value:sent.value}});
  if(guardedBuy()&&(hub.snapshot().current!==conn||startReviewKey!==JSON.stringify([startTier,startSteps,customUsd,startBase])||key!==costKey([fields(),pick.style,pick.snipe,startCapOn()?startSteps:0,pqOnChain()?pqKeyHex():null,executionTarget(),curPair()?.index||0,multiFields(),divKey()])))throw Error(LAUNCHBUY_COPY.walletChanged);
  if(isRangeKit()){await launchWithRange(conn,sent,factory,f);return;}
  note('Confirm '+ethText(cost.totalWei)+' '+chainById(chainId).native+' or less in your wallet: the launch fee'+(BigInt(cost.buyWei||0)>0n?', your first buy':'')+' plus network gas.');
  let hash,r,arbResult=null;
  if(arbOn()&&!suiteActive()){
   arbResult=await launchRecapture({chainId,on:true,tx:sent,factory,rpc:walletRequest(conn),simulate:callAt,
    sendBatch:calls=>{if(hub.snapshot().current!==conn)throw Error('Your wallet changed. Review your launch again.');return sendBatch(conn.entry.provider,{from:conn.owner,chainId,calls,onStatus:t=>note(t.replace('and its range','and its buy wall'))});},
    sendOne:async call=>{if(hub.snapshot().current!==conn)throw Error('Your wallet changed. Reconnect the launch wallet.');return sendOne(conn.entry.provider,conn.owner,call);},
    readLaunch:receipt=>{const token=launchedToken(receipt,factory),log=(receipt.logs||[]).find(l=>String(l.address).toLowerCase()===factory&&l.topics?.[2]?.slice(-40).toLowerCase()===token?.slice(2).toLowerCase());return {token,poolId:log?.topics[1]};},onStatus:note});
   hash=arbResult.hash;r={logs:[]};
  }else{
   hash=await conn.entry.provider.request({method:'eth_sendTransaction',params:[sent]});
   rememberLast({chainId,hash,name:f.name.trim(),symbol:f.symbol.trim().toUpperCase(),at:Date.now()});
   $('tx-wait').href=chainById(chainId).explorer+'/tx/'+hash;$('waiting').hidden=false;note('Sent. Waiting for the network to confirm…');
   r=await receipt(conn.entry.provider,hash);
   if(r.status!=='0x1')throw Error('The network refused this launch. Nothing was created; only network gas was spent.');
  }
  const token=arbResult?.token||launchedToken(r,factory);if(!token)throw Error('The launch confirmed, but its token could not be read. Open the transaction link to see it.');
  rememberLast({chainId,hash,token,name:f.name.trim(),symbol:f.symbol.trim().toUpperCase(),at:Date.now()});
  $('waiting').hidden=true;note(arbResult&&!arbResult.floorPending?'Your token launched. Arb recapture: on.':'Your token launched.');showDone(token,hash);
  if(arbResult?.floorPending){note('Your token launched. Its buy wall still needs confirmation. '+arbResult.error,true);arbRecovery(conn,factory,arbResult.poolId);}
  if(boughtQuote){const p=boughtQuote;resetPending=p;try{if(BigInt(await walletRequest(conn)('eth_call',[launchBuyAllowanceCall(p.quote,p.owner,p.factory),'latest']))===0n)resetPending=null;}catch{}paintResetApproval();}
  if(f.teamBuy?.wallets?.length&&!f.teamBuy.__error){
   teamPendingEvm={chainId,token,owner:conn.owner,team:f.teamBuy,...(/^0x[0-9a-f]{64}$/i.test(hash||'')?{launch:hash}:{})};
   teamPlansEvm.keep(teamPendingEvm);paintTeamSendEvm();
  }
 }catch(e){note(launchError(e),true);}
 finally{busy=false;renderQuick();}
}

// QCaster's "Review in Create" (?art=<banner sha256>): the image and banner made or picked there. readHandoff re-checks the
// formats and that the banner bytes hash to the reference; the launch still re-uploads the banner and re-checks it.
async function applyArtHandoff(){
 const ref=new URLSearchParams(location.search).get('art');if(!ref)return;
 const art=await readHandoff(ref).catch(()=>null);if(!art)return;
 ++imageRevision;++bannerRevision;
 bannerSource='handoff';image=art.image;$('preview').src=image;$('preview').hidden=false;$('image-status').textContent='Image ready.';
 banner=art.banner;bannerData=art.bannerData;$('banner-preview').src=bannerData;$('banner-preview').hidden=false;$('banner-status').textContent='Banner ready.';
 cost=null;renderQuick();costSoon();keepDraft();
}
async function generateBanner(file,imageRev){
 const rev=++bannerRevision;bannerSource='auto';banner='';bannerData='';cost=null;costRun++;$('banner-retry').hidden=true;$('banner-status').textContent='Making a banner from your image…';$('need-banner').textContent='Preparing your banner…';renderQuick();
 try{const data=await prepareTokenBanner(file,{blur:true});if(rev!==bannerRevision||imageRev!==imageRevision)return;const hash=await uploadTokenBanner(data);if(rev!==bannerRevision||imageRev!==imageRevision)return;banner=hash;bannerData=data;$('banner-preview').src=data;$('banner-preview').hidden=false;$('banner-status').textContent='Made from your image. Edit it here or on your token page.';}
 catch(e){if(rev!==bannerRevision||imageRev!==imageRevision)return;$('banner-status').textContent=e.message;$('need-banner').textContent='Your banner did not save. Retry under Customize launch.';$('banner-retry').hidden=false;}
 renderQuick();costSoon();keepDraft();
}
function mount(){
 if(!$('ideas'))return;
 const optionsHost=$('options');if(optionsHost)createOptions=mountCreateOptions({document,host:optionsHost,onChange:()=>{const teamNow=kitsBlockedByTeam(createOptions.snapshot());if(teamNow!==teamKitsHidden){teamKitsHidden=teamNow;renderIdeas();}cost=null;costRun++;approvalNeeded=null;createOptions.showPredicted(null);renderPq();renderQuick();costSoon();}});
 // launchfix 2026-11-27: a ?rules=<style> link is for the guided form. The Quick card keeps its own plain defaults
 // (Plain token, one pool, no post-quantum key) instead of switching to Fair with a split pool and a key.
 const rulesLink=/^[a-z-]{1,40}$/.test(new URLSearchParams(location.search).get('rules')||'')&&!/^#quick-/.test(location.hash||'');
 const savedIdentity=identityDraft.get(),prefill=readLaunchPrefill(location);if(rulesLink&&prefill)prefill.style=QUICK_LAUNCH_DEFAULTS.cardId;
 const entry=quickLaunchEntry({chain:urlChain()||savedIdentity?.chain,style:rulesLink?undefined:prefill?.style,start:URL_TIER,hash:location.hash});
 simpleDefault=entry.simple;pqOptOut=simpleDefault;quickChain=entry.chain;publishQuickChain();
 const draftNotice=el('p',{id:'qq-draft-notice',class:'qxc-message',role:'status',hidden:true});$('image-status').after(draftNotice);
 if(savedIdentity)restoreDraft(savedIdentity);else if(entry.chain==='solana'){try{const old=JSON.parse(localStorage.getItem('qhooks:sol-launch:draft')||'null'),profile=editableTokenProfileDraft('solana');restoreDraft({name:old?.name||'',symbol:old?.symbol||'',...profile,banner:'',bannerData:profile.banner,bannerSource:profile.banner?'custom':'',x:profile.links?.x,telegram:profile.links?.telegram,website:profile.links?.website});}catch{}}
 renderIdeas();
 chainSelect?.addEventListener('change',()=>{if(!busy&&chainSelect.value!=='solana'&&chainSelect.value!==currentChain())setQuickChain(chainSelect.value);});
 $('use-robinhood')?.addEventListener('click',()=>setQuickChain('4663'));
 $('open').addEventListener('click',()=>launchCard(pick?.id||'fair'));
 for(const id of ['name','symbol'])$(id).addEventListener('input',()=>{if(id==='symbol'){$('symbol').value=$('symbol').value.toUpperCase();checkTickerSoon();}renderQuick();costSoon();keepDraft();});
 $('image').addEventListener('change',async()=>{const file=$('image').files?.[0];if(!file)return;lastImageFile=file;const rev=++imageRevision;image='';cost=null;costRun++;if(bannerSource!=='custom'&&bannerSource!=='handoff'){banner='';bannerData='';bannerRevision++;}renderQuick();
  try{const data=await thumbnail(file);if(rev!==imageRevision)return;image=data;$('preview').src=image;$('preview').hidden=false;$('image-status').textContent='Image ready.';if(bannerSource!=='custom'&&bannerSource!=='handoff')void generateBanner(file,rev);}
  catch(e){if(rev!==imageRevision)return;image='';$('preview').hidden=true;$('image-status').textContent=e.message;}renderQuick();costSoon();keepDraft();});
 $('banner-retry')?.addEventListener('click',()=>{if(!busy){if(lastImageFile)void generateBanner(lastImageFile,imageRevision);else restoreBannerReference();}});
 $('banner').addEventListener('change',async()=>{const file=$('banner').files?.[0];if(!file)return;const rev=++bannerRevision;bannerSource='custom';banner='';bannerData='';cost=null;costRun++;renderQuick();$('banner-status').textContent='Preparing your banner…';
  try{const data=await prepareTokenBanner(file);if(rev!==bannerRevision)return;$('banner-preview').src=data;$('banner-preview').hidden=false;const hash=await uploadTokenBanner(data);if(rev!==bannerRevision)return;banner=hash;bannerData=data;$('banner-status').textContent='Banner ready.';}
  catch(e){if(rev!==bannerRevision)return;banner='';$('banner-preview').hidden=true;$('banner-status').textContent=e.message;}renderQuick();costSoon();keepDraft();});
 $('launch').addEventListener('click',()=>void launch());
 $('change').addEventListener('click',()=>{if(createOptions){createOptions.open('anti');return;}const custom=document.getElementById('cr5-customize');if(custom)custom.open=true;$('ideas').scrollIntoView({block:'start'});});
 for(const id of ['description','x','telegram','website'])$(id)?.addEventListener('input',()=>{renderQuick();costSoon();keepDraft();});
 const idea=document.getElementById('cr5-idea');const ideaLink=()=>{if(idea){const f=fields(),q=['Help me design a token',f.name&&'called '+f.name,f.symbol&&'($'+f.symbol+')',f.description].filter(Boolean).join(' ');idea.href='/qcaster?q='+encodeURIComponent(q)+'#design';}};
 for(const id of ['name','symbol','description'])$(id)?.addEventListener('input',ideaLink);ideaLink();
 hub.subscribe(()=>{void pqControl?.refresh();renderQuick();if(pick)costSoon();checkTickerSoon();});
 readUsd();
 if(prefill){
  if(prefill.chain&&ideaCards(prefill.chain).length){quickChain=prefill.chain;renderIdeas();}
  if(prefill.name!==undefined)$('name').value=prefill.name;
  if(prefill.ticker!==undefined)$('symbol').value=prefill.ticker;
  openQuick(prefill.style,{scroll:!rulesLink});checkTickerSoon();costSoon();
 }else{openQuick(entry.card);if(!simpleDefault&&chainId!=='solana'){const custom=document.getElementById('cr5-customize');if(custom)custom.open=true;}}
 ideaLink();
 if(!pick&&chainId!=='solana')chainPresentation('unavailable');
 keepDraft();if(chainId==='solana')document.dispatchEvent(new CustomEvent('qhooks:sol-create',{detail:{chain:'solana',quick:true}}));
 void applyArtHandoff();
 void probeQuickChains();
}
mount();

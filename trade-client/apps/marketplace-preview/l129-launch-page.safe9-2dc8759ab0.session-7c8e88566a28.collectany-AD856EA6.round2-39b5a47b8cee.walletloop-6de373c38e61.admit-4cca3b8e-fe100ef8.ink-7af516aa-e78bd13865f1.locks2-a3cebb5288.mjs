import {studioWrapFunding} from '../../../qx-studio-wrap.collectany-5A1E24E9.round2-92e09e203f7a.admit-4cca3b8e-a567b30e.ink-7af516aa-35209cba4356.locks2-f35369a13f.mjs';
import {mountGuidedStart} from '../../../qx-guided-start-control.collectany-D418DE1E.round2-bcbe0c66d999.admit-4cca3b8e-fe46a9ae.ink-7af516aa-b072e76c4221.locks2-3554452e9c.mjs';
import {selectedPair} from '/full-launch/packages/multichain-launch/stock-pairs.locks2-9f31e879e1.mjs';
import {bindLabLaunchReceiver,labApplyBlock} from './l124-launch-receiver.collectany-841E6E5A.round2-f2e273aa64af.admit-4cca3b8e-de4c7952.ink-7af516aa-e18f727ff294.locks2-965c425446.mjs';
import {bindKeyBackupFeedback} from './key-backup-feedback.mjs';
// Page binding only. Crypto and chain modules load on explicit user actions.
import {discoverConnectedWallets as discoverWallets,bindWalletWorkspace} from "/trade-client/apps/marketplace-preview/l121-wallet-hub.safe9-80a4cfcd97.session-b96a35f095ab.walletloop-4be472de037d.ink-7af516aa-b147ec037836.locks2-e9e6c5b236.mjs";
import {launchChains} from './chain-catalog.mjs';
import {readLaunchForm} from './launch-form-values.mjs';
import {launchProgressRows} from './launch-progress-view.mjs';
import {readLaunchManagement} from './launch-management-form.mjs';
import {launchPricingSummary} from './launch-pricing-summary.locks2-4528c43fe6.mjs';
const deploymentIds=['token','verifier','collector','blocks','controller'];
// launchfix 2026-11-27: default quote per chain, named before a wallet connects (the connected profile stays authoritative).
const DEFAULT_QUOTE=Object.freeze({'8453':'USDC','4663':'WETH','1':'USDC','42161':'USDC','56':'WBNB','5042':'USDC','99801':'WHYPE'});
const format=(raw,decimals)=>{const s=BigInt(raw).toString().padStart(decimals+1,'0'),f=decimals?s.slice(-decimals).replace(/0+$/,''):'';return decimals?s.slice(0,-decimals)+(f?'.'+f:''):s;};
import {bindNativeWrap} from './launch-wrap-page.mjs';
import {loadLaunchGeneration,launchGenerationForToolkit,selectLaunchGeneration,LAUNCH_BLOCKS} from '/full-launch/packages/multichain-launch/artifact.mjs';
export function bindCompleteLaunchWorkspace({document:d=document,target=window,loadClient,loadWrap,loadArtifacts,downloadFile,discover=discoverWallets,clock=Date.now}){
 const $=id=>d.getElementById('ql-'+id),ensure=(ok,m)=>{if(!ok)throw Error(m);};
 let walletBinding=null,recipeReceiver=null,startControl=null;
 let wallets=[],provider=null,session=null,workspace=null,signer=null,client=null,artifacts=null,baseArtifacts=null,quote=null,review=null,timer=null,release=null,epoch=0,busy=false,dead=false,prepared=false,wrap=null,quoteBalance=0n,wrapBalanceRun=0;
 const chain=()=>launchChains.find(c=>c.id===$('chain').value),connected=()=>session?.current&&session.current.chainId===chain()?.id?session.current:null,state=()=>workspace?.snapshot();
 const requiredWrap=()=>studioWrapFunding({quoteAmount:state()?.fields.quoteAmount??$('quote-funding').value,quoteDecimals:quote?.decimals??18,wrapNative:!!quote?.wrapNative,quoteBalance});
 async function refreshWrapBalance(){const c=connected(),asset=quote?.address,run=++wrapBalanceRun;if(!c||!asset||!quote.wrapNative)return;
  try{const raw=await provider.request({method:'eth_call',params:[{to:asset,data:'0x70a08231'+c.owner.slice(2).padStart(64,'0')},'latest']});if(!dead&&run===wrapBalanceRun&&session?.current===c){quoteBalance=BigInt(raw);wrap?.render();}}catch{}
 }
 const wrapBlocked=()=>{const s=wrap?.snapshot?.().wrap?.stage;return !!s&&['unknown','submitting','submitted'].includes(s.status);};
 const launchHeld=()=>{const s=activeStage(state());return !!s&&['unknown','submitting','submitted'].includes(s.status);};
 const fields=['name','symbol','supply','decimals','token-funding','quote-funding','fee','mode','threshold','notice','destination-fee'];
 const note=(s,error=false)=>{if(!dead){$('feedback').textContent=s;$('feedback').dataset.error=String(error);const near=d.getElementById('ql-tx-feedback');if(near){near.textContent=s==='Working…'?'':s;near.dataset.error=String(error);near.hidden=!near.textContent;}}};
 let priceQuote=null;
 const priceBox=d.createElement('section'),priceLine=d.createElement('p');
 const priceCheck=d.createElement('button'),priceAccept=d.createElement('button');
 priceCheck.type=priceAccept.type='button';
 priceCheck.className=priceAccept.className='workspace-button';
 priceLine.setAttribute('role','status');
 priceCheck.textContent='Review updated starting price';
 priceAccept.textContent='Accept reviewed price and prepare again';
 priceBox.append(priceLine,priceCheck,priceAccept);
 $('cost').after(priceBox);
 priceCheck.addEventListener('click',()=>run(async()=>{
  clearReview();
  prepared = false;
  priceQuote = null;
  const q = await workspace.reviewStartPricing();
  priceQuote = q;
  priceLine.textContent='Starting price review: tick '+q.before.tick0+' → '+q.after.tick0
   +'. Selected market cap $'+q.after.selectedCapUsd+'. '+launchPricingSummary(Object.freeze({...state(),funding:q.funding}));
 },'Review the updated pool funding and price. Paid deployments are retained.'));
 priceAccept.addEventListener('click',()=>run(async()=>{
  clearReview();
  prepared = false;
  await workspace.acceptStartPricing(priceQuote);
  priceQuote = null;
 },'Updated start price accepted. Prepare and approve the new bootstrap before sending.'));
 const keyUI=bindKeyBackupFeedback({document:d,prefix:'ql-',run,busy:()=>dead||busy});
 function clearReview(){review=null;target.clearTimeout(timer);$('consent').checked=false;}
 function clearSecrets(){$('password').value='';$('backup-file').value='';}
 function connectionChanged(){epoch++;quoteBalance=0n;wrapBalanceRun++;clearReview();clearSecrets();prepared=false;signer?.lock();workspace?.invalidate();wrap?.reset();render();}
 function activeStage(s){if(!s)return null;if(deploymentIds.includes(s.current)){const rows=Object.entries(s.deployments).filter(([k])=>k.startsWith(s.current+':'));return rows.at(-1)?.[1].stages[0]||null;}return s.action?.stage||null;}
 function render(){
  if(dead)return;const c=connected(),s=state(),wrapState=wrap?.snapshot?.().wrap,wrapHeld=wrapState?.stage&&['unknown','submitting','submitted'].includes(wrapState.stage.status),working=busy||s?.busy,tx=activeStage(s),held=(tx&&['unknown','submitting','submitted'].includes(tx.status))||wrapHeld,key=!!signer&&!signer.locked,verified=key&&signer.backupVerified,complete=s?.completed.includes('bootstrap'),valid=!!review&&review===s?.review&&clock()<review.expiresAt;
  priceBox.hidden=!s||complete||!s.funding||typeof workspace?.reviewStartPricing!=='function';
  priceCheck.disabled=!c||working||held||!s||complete||!s.funding||typeof workspace?.reviewStartPricing!=='function';
  priceAccept.disabled=priceCheck.disabled||!priceQuote||priceQuote!==s?.priceReview||clock()>=priceQuote.expiresAt;
  const on=(id,ok)=>{$(id).disabled=!ok;};
  $('chain').disabled=working||!!session;$('provider').disabled=working||!!session;on('connect',!working&&!session&&wallets.length>0);on('disconnect',!!session&&!working);
  for(const id of fields)$(id).disabled=working||!!workspace;$('threshold-label').hidden=$('mode').value!=='0';
  const blocksInput = $('blocks');
  if (blocksInput) {
    const frozen = !!workspace;
    const changed = blocksInput.dataset.frozen !== String(frozen) || (s && blocksInput.value !== s.fields.blocks);
    blocksInput.dataset.frozen = String(frozen);
    if (s) {
      blocksInput.value = s.fields.blocks || '';
      blocksInput.dataset.pricing = JSON.stringify(s.startPricing);
      blocksInput.dataset.workspace = JSON.stringify({kind:'qhooks-expert-studio',version:1,
        chainId:s.chainId,pair:selectedPair(s.chainId)||'',fields:s.fields});
    } else {
      delete blocksInput.dataset.workspace;
      delete blocksInput.dataset.pricing;
    }
    if (changed) blocksInput.dispatchEvent(new Event('qx-blocks-load'));
  }
  on('preview',!!c&&!working&&!workspace);on('begin',!!c&&verified&&!working&&!workspace);
  on('generate',!!c&&!working&&!workspace&&!key);on('export-key',!!c&&key&&!working);on('verify-key',!!c&&key&&!working);on('restore-key',!!c&&!working);on('lock-key',key&&!working);$('password').disabled=!c||working;$('backup-file').disabled=!c||working;
  on('next',!!c&&!!s&&verified&&!working&&!held&&!complete&&!s.saveFailed);on('approve',!!c&&prepared&&!!s?.action?.action&&!s.action.approved&&verified&&!working&&!held&&!s.action.recoveryOnly);
  on('review',!!c&&prepared&&verified&&!working&&!held&&!s?.saveFailed&&(!s?.action?.action||deploymentIds.includes(s.current)||s.action.approved)&&!s?.action?.recoveryOnly);
  on('consent',!!c&&valid&&!working&&!wrapHeld);on('send',!!c&&valid&&$('consent').checked&&!working&&!wrapHeld);on('check',!!c&&!!s&&!working);on('save',!!c&&!!s&&!working);on('retry',!!c&&verified&&!working&&!wrapHeld&&deploymentIds.includes(s?.current)&&tx?.status==='reverted');
  on('download',!!s&&!working);on('import',!!c&&!workspace&&!working);$('progress-file').disabled=$('import').disabled;
  const recoverable = tx && (tx.status === 'unknown' || (deploymentIds.includes(s?.current) && tx.status === 'submitted'));
  $('recovery').hidden = !recoverable;
  on('recover', !!c && !working && recoverable);
  $('hash').disabled = $('recover').disabled;
  $('hash').placeholder = 'Transaction hash, or leave blank to find a recent wallet speed-up';
  $('manage').hidden=!complete;on('prepare-action',!!c&&complete&&verified&&!working&&!held&&!s?.saveFailed);$('action-fields').disabled=$('prepare-action').disabled;
  const managementKind=$('manage-kind').value,managementEnabled=!!c&&complete&&verified&&!working&&!held&&!s?.saveFailed;
  on('prepare-guided',managementEnabled);for(const id of ['manage-kind','recipient','min-token','min-quote','destination-token','destination-quote','policy-mode','policy-threshold','policy-fee'])$(id).disabled=!managementEnabled;
  $('withdraw-fields').hidden=!['fees','exit','migrate'].includes(managementKind);$('migration-fields').hidden=managementKind!=='migrate';$('policy-fields').hidden=managementKind!=='announce';$('policy-threshold-label').hidden=$('policy-mode').value!=='0';
  $('management-state').textContent=complete?'Pool phase: '+({'1':'source pool','2':'graduated pool','3':'position closed'}[s.state?.phase]||'checking')+'. Current policy: '+({'0':'quote target','1':'owner-approved graduation','2':'keep source pool'}[s.state?.policy?.current?.mode]||'checking')+(s.state?.policy?.eta&&s.state.policy.eta!=='0'?'. Pending policy unlocks at chain timestamp '+s.state.policy.eta:'. No pending policy.') :'';
  $('min-token-unit').textContent=s?'Minimum '+s.fields.symbol+' received (whole-token units)':'Minimum token amount';$('min-quote-unit').textContent=quote?'Minimum '+quote.symbol+' received':'Minimum quote amount';
  $('connection').textContent=c?chain().name+' · '+c.owner:session?'Reconnect on your selected chain.':'Choose a chain and connect your EVM wallet. No automatic network switch.';
  $('quote-unit').textContent=quote?'Initial liquidity pairs with '+quote.symbol+' ('+quote.decimals+' decimals). '+(quote.wrapNative?'Quote liquidity is optional. Only its wrapped balance shortfall needs wrapping.':'Keep '+chain().gas+' for network fees in addition to liquidity.'):chain()?(DEFAULT_QUOTE[chain().id]?'Initial liquidity pairs with '+DEFAULT_QUOTE[chain().id]+' on '+chain().name+'. Connect your wallet to check its contract and your balance.':'Connect your wallet on '+chain().name+' to load its quote asset.'):'Choose a chain to load its quote asset.';
  $('key-status').textContent=key?(verified?'Backup verified. Key unlocked in this page only.':'Download and verify your encrypted backup before starting.'):s?'Restore the quantum key matching this launch.':'No quantum key loaded.';
  $('key-public').textContent=signer?.publicKeyHex||s?.publicKey||'';
  $('next-step').textContent=s?(complete?'Pool launched. Use management actions below.':s.attention==='save-failed'?'Progress needs saving before you continue.':s.current==='funding'?'Prepare each exact token allowance, then initialize liquidity.':s.current==='bootstrap'?'Authorize the protected pool launch with both keys.':'Next: '+s.current):'Set your token and liquidity parameters, verify a key backup, then prepare launch.';
  $('progress').replaceChildren();if(s)for(const row of launchProgressRows(s)){const item=d.createElement('li');item.dataset.state=row.state;item.textContent=row.label+' · '+row.detail;$('progress').append(item);}
  $('addresses').textContent=s?JSON.stringify(s.addresses,null,2):'';
  $('cost').textContent = valid
    ? 'Maximum reviewed network budget: ' +
      format(review.totalWei || review.maximumFee, 18) +
      ' ' +
      chain().gas +
      '. Your wallet shows the final fee.'
    : 'Every step needs a fresh network-fee review. Platform payment, when applicable, is included in the launch-blocks step.';
  if(valid&&review.sharedBalance?.applies){const r=review.sharedBalance;$('cost').textContent+=' Arc uses one USDC balance. Keep '+format(r.reservedNative,18)+' USDC for initial liquidity and '+format(r.forwardGasReserve,18)+' USDC as a gas reserve for one further protected call, in addition to this step’s network budget.';}
  if(valid&&s&&!s.completed.includes('bootstrap'))$('cost').textContent+=' '+launchPricingSummary(s);
  $('transaction').textContent=valid?JSON.stringify(review.transaction,null,2):'';
  $('intent').textContent=s?.action?JSON.stringify(s.action.action||s.action.fields,null,2):s?JSON.stringify(s.fields,null,2):'';
  startControl?.refresh();wrap?.render();walletBinding?.render();recipeReceiver?.render();
 }
 async function run(fn,message){if(dead||busy)return;busy=true;render();note('Working…');try{await fn();if(message)note(message);}catch(e){note(e?.message||'Step stopped. Check your connection and saved progress.',true);}finally{busy=false;render();}}
 function capture(){const c=connected();ensure(c,'Connect the selected network');return {epoch,session,connection:c};}
 async function live(c){ensure(!dead&&epoch===c.epoch&&session===c.session&&session.current===c.connection,'Connection changed; reconnect');await session.refresh(c.connection);ensure(!dead&&epoch===c.epoch&&session===c.session&&session.current===c.connection,'Connection changed; reconnect');}
 const storageKey=()=>{const c=connected();ensure(c,'Connected wallet required');return 'qhooks:full-launch:v1:'+c.chainId+':'+c.owner;};
 async function save(text,key=storageKey()){ensure(typeof text==='string'&&text.length<=2000000,'Bounded public progress required');target.localStorage.setItem(key,text);ensure(target.localStorage.getItem(key)===text,'Progress did not persist');}
 function download(text,name){if(downloadFile)return downloadFile(text,name,true);const url=target.URL.createObjectURL(new Blob([text],{type:'application/json'})),a=d.createElement('a');a.href=url;a.download=name;d.body.appendChild(a);a.click();a.remove();target.setTimeout(()=>target.URL.revokeObjectURL(url),30000);}
 async function file(id,limit){const f=$(id).files?.[0];ensure(f&&f.size<=limit,'Select a JSON file smaller than '+limit+' bytes');const text=await f.text();ensure(text.length<=limit,'File too large');return text;}
 async function acquire(c,rev){ensure(target.navigator?.locks,'Web Locks support is required to protect launch progress across tabs');let done;const ready=new Promise((resolve,reject)=>done={resolve,reject});target.navigator.locks.request('qhooks-full-launch:'+c.chainId+':'+c.owner,{ifAvailable:true},lock=>{if(dead||epoch!==rev||session?.current!==c){done.reject(Error('Connection changed'));return;}if(!lock){done.reject(Error('This launch is open in another tab. Close it first.'));return;}return new Promise(resolve=>{release=resolve;done.resolve();});}).catch(done.reject);await ready;}
 function disconnect(){epoch++;clearReview();clearSecrets();prepared=false;wrap?.reset();const old=workspace,s=session;workspace=null;session=null;provider=null;quote=null;quoteBalance=0n;wrapBalanceRun++;old?.dispose();signer?.lock();signer=null;s?.dispose();release?.();release=null;render();}
 function fill(f){if($('start-tier')){$('start-tier').value=f.startTier||'standard';$('start-steps').value=f.startSteps||'0';if($('start-usd'))$('start-usd').value=f.startUsd||'';}
 const map={name:f.tokenName,symbol:f.symbol,decimals:f.decimals,supply:format(f.totalSupply,Number(f.decimals)),notice:f.notice,fee:format(f.lpFeePpm,4),'token-funding':f.tokenAmount,'quote-funding':f.quoteAmount,mode:f.graduationMode,threshold:f.threshold,'destination-fee':format(f.destinationFeePpm,4)};for(const [id,value]of Object.entries(map))$(id).value=value;if(f.blocks!==undefined&&$('blocks')){$('blocks').value=f.blocks;$('blocks').dispatchEvent(new Event('qx-blocks-load'));}}
 // Each launch is managed with the toolkit generation it was created with; new launches use blocks.
 async function artifactsFor(saved){baseArtifacts??=await loadArtifacts();let gen='blocks';if(saved){try{gen=launchGenerationForToolkit(JSON.parse(saved).artifacts.toolkit);}catch{gen='blocks';}}if(gen==='blocks'){selectLaunchGeneration('blocks');return baseArtifacts;}return {...baseArtifacts,...await loadLaunchGeneration(gen)};}
 async function open(saved=null){artifacts=await artifactsFor(saved);const c=capture(),key='qhooks:full-launch:v1:'+c.connection.chainId+':'+c.connection.owner,f=saved===null?readLaunchForm(d,client.parseDecimalAmount,c.connection.owner):undefined;const scopedSave=text=>save(text,key);const next=await client.createLaunchWorkspace({provider,session,chainId:c.connection.chainId,owner:c.connection.owner,fields:f,publicKey:signer?.publicKeyHex,signer,saved,save:scopedSave,onChange:render,clock,...artifacts});try{await live(c);workspace=next;fill(next.snapshot().fields);await next.save();}catch(e){if(workspace!==next)next.dispose();throw e;}}
 function setReview(q){clearReview();review=q;timer=target.setTimeout(()=>{clearReview();render();note('Network-fee review expired. Request a fresh estimate.');},Math.max(0,q.expiresAt-clock()));}
 const connectRemembered=authorized=>run(async()=>{
  disconnect();const selected=wallets.find(w=>w.uuid===$('provider').value);ensure(selected,'Select an installed wallet');provider=selected.provider;const rev=epoch;client??=await loadClient();ensure(!dead&&rev===epoch,'Page changed');const joined=client.createRememberedLaunchConnection(provider,connectionChanged);provider=joined.provider;session=joined.session;
  try{const selectedSession=session,c=await selectedSession.connect();ensure(selected.provider===authorized.entry.provider&&c.owner===authorized.owner&&c.chainId===authorized.chainId,'Authorized wallet changed');ensure(!dead&&session===selectedSession&&c===session.current,'Connection changed');ensure(c.chainId===chain()?.id,'Select '+chain().name+' in your wallet, then reconnect');const captured=capture();await acquire(c,captured.epoch);await live(captured);artifacts=await artifactsFor(target.localStorage.getItem(storageKey()));await live(captured);quote=(await client.createLaunchDependencies({chainId:c.chainId,policyText:artifacts.policyText,quote:selectedPair(c.chainId)})).profile.quote;await refreshWrapBalance();await live(captured);const saved=target.localStorage.getItem(storageKey()),savedWrap=target.localStorage.getItem('qhooks:native-wrap:v1:'+c.chainId+':'+c.owner.toLowerCase());if(saved)await open(saved);if(savedWrap)await wrap.open({saved:savedWrap});note(saved?'Saved launch restored and checked. Restore your key when ready to continue.':savedWrap?'Saved wrapping restored for recovery. No transaction was resent.':'Connected. Configure your launch and create or restore a quantum key.');}catch(e){disconnect();throw e;}
 });
 $('chain').addEventListener('change',()=>{if(session)disconnect();render();});
 for(const id of fields)$(id).addEventListener('input',()=>{wrap?.clearReview();clearReview();if(id==='quote-funding')void refreshWrapBalance();render();});$('mode').addEventListener('change',()=>{wrap?.clearReview();render();});
 $('preview').addEventListener('click',()=>run(async()=>{const f=client.normalizeWorkspaceFields(readLaunchForm(d,client.parseDecimalAmount),quote.decimals);$('fields-status').textContent=f.tokenName+' ('+f.symbol+') · '+format(f.totalSupply,Number(f.decimals))+' total tokens · '+f.tokenAmount+' tokens + '+f.quoteAmount+' '+quote.symbol+' initial liquidity.';},'Configuration checked. No transaction was sent.'));
 $('generate').addEventListener('click',()=>keyUI.perform(async()=>{ensure(!workspace&&!signer?.backupVerified,'This launch already has a key');clearReview();$('backup-file').value='';signer?.lock();signer=client.createSigner();},'Key created. Enter your backup passphrase, then download the encrypted backup.',{passwordRequired:false}));
 $('export-key').addEventListener('click',()=>keyUI.perform(async password=>{const c=capture();$('password').value='';let ok=false;try{const b=await signer.exportBackup(password);await live(c);download(b,'qhooks-launch-encrypted-key.json');ok=true;}finally{$('backup-file').value='';$('password').value=ok?password:'';}},'Backup downloaded. Choose the saved file and press Verify; your passphrase stays filled in until verification.'));
 for(const id of ['verify-key','restore-key'])$(id).addEventListener('click',()=>keyUI.perform(async password=>{clearReview();prepared=false;const c=capture();$('password').value='';try{const b=await file('backup-file',20000);await live(c);if(id==='verify-key'){await signer.verifyBackup(b,password);await live(c);}else{const next=await client.restoreSigner(b,password);try{await live(c);if(workspace)workspace.attachSigner(next);signer?.lock();signer=next;}catch(e){next.lock();throw e;}}}finally{clearSecrets();}},'Matching encrypted backup verified.',{fileRequired:true}));
 $('lock-key').addEventListener('click',()=>{if(busy)return;clearReview();clearSecrets();prepared=false;signer?.lock();render();note('Key locked. Public progress remains saved.');});
 $('begin').addEventListener('click',()=>run(async()=>{ensure(!workspace&&signer?.backupVerified&&!signer.locked,'Verify a backup first');
  ensure(!$('blocks')?.dataset.problem, $('blocks')?.dataset.problem);
  clearReview();
  await open();
 },'Launch workspace saved. Prepare the first deployment.'));
 $('next').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();clearReview();prepared=false;await workspace.prepareNext();prepared=true;},'Step prepared. Review its exact transaction before submitting.'));
 $('approve').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();clearReview();await workspace.approve();},'Both keys approved the exact action. Review network fees next.'));
 $('review').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();const c=capture();clearReview();const q=await workspace.review();await live(c);setReview(q);},'Review the exact transaction and maximum network budget.'));
 $('consent').addEventListener('change',render);
 $('send').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();const q=review;ensure(q&&$('consent').checked&&clock()<q.expiresAt,'Accept the current fee review');clearReview();prepared=false;workspace.acceptFees(q);await workspace.submit(q);},'Submission checked. Prepare the next step when ready.'));
 $('check').addEventListener('click',()=>run(async()=>{clearReview();prepared=false;await workspace.reconcile();},'Saved transactions checked. Nothing was resent.'));
 $('save').addEventListener('click',()=>run(()=>workspace.save(),'Public progress saved.'));
 $('retry').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();clearReview();prepared=false;await workspace.retryRevertedDeployment();},'New attempt prepared after a confirmed revert. Review it before sending.'));
 $('recover').addEventListener('click', () =>
   run(async () => {
     clearReview();
     prepared = false;
     await workspace.recover($('hash').value.trim().toLowerCase() || undefined);
   }, 'Transaction checked by sender and nonce, receipt and deployed code. Nothing resent.'),
 );
 $('download').addEventListener('click',()=>{if(workspace)download(workspace.journal(),'qhooks-'+chain().slug+'-launch-progress.json');});
 $('import').addEventListener('click',()=>run(async()=>{ensure(!workspace,'Existing launch progress cannot be replaced');const c=capture(),text=await file('progress-file',2000000);await live(c);clearReview();prepared=false;await open(text);},'Public progress imported and revalidated. Imported transactions cannot automatically resend.'));
  $('action-fields').addEventListener('input',()=>{wrap?.clearReview();clearReview();prepared=false;render();});
 for(const id of ['manage-kind','recipient','min-token','min-quote','destination-token','destination-quote','policy-mode','policy-threshold','policy-fee'])$(id).addEventListener('input',()=>{wrap?.clearReview();clearReview();prepared=false;render();});
 $('manage-kind').addEventListener('change',()=>{wrap?.clearReview();clearReview();prepared=false;render();});$('policy-mode').addEventListener('change',()=>{wrap?.clearReview();clearReview();prepared=false;if($('policy-mode').value!=='0')$('policy-threshold').value='0';render();});
 $('prepare-guided').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();clearReview();prepared=false;await client.prepareGuidedLaunchAction({workspace,input:readLaunchManagement(d),...artifacts});prepared=true;},'Management action prepared from current pool state. Review its exact amounts, recipient and policy before signing.'));
 $('prepare-action').addEventListener('click',()=>run(async()=>{ensure(!wrapBlocked(),'Finish recovering the existing wrapping transaction first');wrap?.clearReview();clearReview();prepared=false;const text=$('action-fields').value;ensure(text.length<=30000,'Action configuration is too large');await workspace.prepareAction(JSON.parse(text));prepared=true;},'Management action prepared. Inspect its exact signed fields before approving.'));
 wrap=bindNativeWrap({document:d,target,loadWrap,downloadFile,clock,runAction:run,parentBusy:()=>busy||state()?.busy,parentHeld:launchHeld,connection:()=>{const c=connected();return c&&quote?{provider,session,chainId:c.chainId,owner:c.owner,quote,policyText:artifacts?.policyText}:null;},requiredFunding:requiredWrap,onChange:()=>{clearReview();void refreshWrapBalance();render();}});
 const query=new URLSearchParams(target.location?.search||'');if(query.getAll('chain').length===1&&launchChains.some(c=>c.id===query.get('chain')))$('chain').value=query.get('chain');
 function recipeState(){const c=connected();return {chainId:chain()?.id,connected:!!c,busy:dead||busy||!!state()?.busy,held:wrapBlocked()||launchHeld(),workspace:!!workspace,key:!!signer&&!signer.locked,existingProgress:!!c&&target.localStorage.getItem(storageKey())!==null};}
 function applyLabRecipe(recipe){const block=labApplyBlock(recipeState());ensure(!block,block);ensure(recipe.chainId===chain()?.id,'Recipe chain changed');const checked=client.normalizeWorkspaceFields(LAUNCH_BLOCKS&&!Object.hasOwn(recipe.fields,'blocks')?{...recipe.fields,blocks:$('blocks')?.value??''}:recipe.fields,quote.decimals);wrap?.clearReview();clearReview();prepared=false;fill(checked);$('fields-status').textContent='Lab recipe applied. Review all settings before preparing your launch.';render();$('name').dispatchEvent?.(new (target.Event||Event)('input',{bubbles:true}));}
 // launchfix 2026-11-27: fill the form from the handed Lab recipe on arrival (no wallet needed); only into an untouched form.
 function prefillLabRecipe(recipe){if(dead||workspace||busy||recipe.chainId!==chain()?.id||$('name').value.trim()||$('symbol').value.trim()||$('token-funding').value.trim())return;fill(recipe.fields);$('fields-status').textContent='Filled in from your Lab recipe. Review the settings, then connect your wallet to continue.';target.setTimeout(()=>{for(const id of ['name','symbol','supply','fee','token-funding','quote-funding']){$(id).dispatchEvent(new (target.Event||Event)('input',{bubbles:true}));}$('mode').dispatchEvent(new (target.Event||Event)('change',{bubbles:true}));},0);}
 recipeReceiver=bindLabLaunchReceiver({document:d,target,snapshot:recipeState,apply:applyLabRecipe,prefill:prefillLabRecipe,clock});
 const discovery=discover(target,entries=>{wallets=[...entries];const selected=$('provider').value;$('provider').replaceChildren();for(const entry of wallets){const o=d.createElement('option');o.value=entry.uuid;o.textContent=entry.name;$('provider').append(o);}if(wallets.some(w=>w.uuid===selected))$('provider').value=selected;render();});
 walletBinding=bindWalletWorkspace({target,connectButton:$('connect'),disconnectButton:$('disconnect'),providerSelect:$('provider'),chainId:()=>chain()?.id,selectChain:id=>{if(!new URLSearchParams(target.location?.search||'').has('chain')&&launchChains.some(c=>c.id===id))$('chain').value=id;},hasSession:()=>!!session,busy:()=>busy,onDisconnect:disconnect,onConnect:connectRemembered,note});
 function dispose(){if(dead)return;recipeReceiver?.dispose();walletBinding?.dispose();disconnect();dead=true;wrap?.dispose();discovery.stop();target.removeEventListener('pagehide',dispose);}
 const startSlot = d.getElementById('ql-start-cap');
 if (startSlot)
   startControl = mountGuidedStart({
     document: d,
     container: startSlot,
     prefix: 'ql-',
     getState: () => ({
       chainId: $('chain').value,
       quote: quote || undefined,
       startTier: $('start-tier')?.value || 'standard',
       startSteps: $('start-steps')?.value || '0',
       startUsd: $('start-usd')?.value || '',
       pricing: state()?.startPricing,
       disabled: busy || !!workspace,
     }),
     onChange: () => {
       wrap?.clearReview();
       clearReview();
       render();
     },
   });
 target.addEventListener('pagehide',dispose);render();return Object.freeze({dispose,snapshot:()=>({connected:!!connected(),launch:state()||null,wrap:wrap?.snapshot?.().wrap||null,busy,prepared})});
}

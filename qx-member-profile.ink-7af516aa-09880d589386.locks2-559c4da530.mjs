import {profileEdits} from './qx-profile-edits.locks2-32d946e63f.mjs';
import {memberWallet,memberWalletKey} from './qx-member-wallet.mjs';
import {normalizeMemberProfile,memberProfilePath,MEMBER_PROFILE_LIMITS,CALLER_METHOD} from './qx-member-profile-core.mjs';
import {normalizeMemberAccounts} from './qx-member-accounts.mjs';
import {normalizeProfileHandle,slugProfileHandle,isReservedProfileHandle} from './qx-profile-handle-core.ink-7af516aa-f5f8ae0ee1ea.mjs';
import {mountMemberLinkedAccounts} from './qx-member-linked-editor.mjs';
import {memberCanvasPicture} from './qx-member-picture.mjs';
export const memberProfileError=value=>({sign_in:'Sign in with this wallet again.',not_the_wallet:'Connect the wallet that owns this profile.',profile_changed:'This profile changed in another tab. Reload it before saving again.',profile_unavailable:'Profiles are unavailable right now. Your edits are still here.',wrong_origin:'Open QHooks directly to edit your profile.',handle_taken:'That profile address is taken. Choose another.',handle_reserved:'That profile address is reserved. Choose another.',handle_invalid:'Use 3–24 letters, numbers or _'})[value?.error]||value?.message||'The profile could not be saved. Your edits are still here.';
export function createMemberProfileClient({fetcher=(...args)=>globalThis.fetch(...args)}={}){
 async function request(wallet,options={}){
  const path=memberProfilePath(wallet),response=await fetcher(path,{cache:'no-store',credentials:'omit',redirect:'error',...options}),body=await response.json().catch(()=>null);
  if(!response.ok)throw Error(memberProfileError(body));
  if(body?.version!==1||body.wallet!==memberWalletKey(wallet)||!body.profile||body.publicTrades!==undefined&&typeof body.publicTrades!=='boolean'||typeof body.profile.shareHoldings!=='boolean'||body.updatedAt!==null&&(!Number.isSafeInteger(body.updatedAt)||body.updatedAt<=0))throw Error('The profile response did not match this wallet.');
  const media={};for(const kind of ['image','banner']){
   if(body.profile[kind]!==undefined&&typeof body.profile[kind]!=='string')throw Error('The profile artwork response was invalid.');
   const source=body.profile[kind]||'';if(source){const origin=globalThis.location?.origin||'https://qhooks.com',url=new URL(source,origin);if(url.origin!==origin||url.pathname!==path+'/'+kind||url.search||url.hash||!['https:','http:'].includes(url.protocol))throw Error('The profile artwork response was invalid.');}
   media[kind]=source?path+'/'+kind+'?v='+body.updatedAt:'';
  }
  if(body.mediaBytes!==undefined&&(!body.mediaBytes||!['image','banner'].every(key=>Number.isSafeInteger(body.mediaBytes[key])&&body.mediaBytes[key]>=0&&body.mediaBytes[key]<=MEMBER_PROFILE_LIMITS.media)||body.mediaBytes.image+body.mediaBytes.banner>MEMBER_PROFILE_LIMITS.media))throw Error('The profile artwork size was invalid.');
  // Never trust a remote picture URL: the request origin serves its controlled image.
  const profile=normalizeMemberProfile({...body.profile,image:'',banner:''});return{...body,accounts:normalizeMemberAccounts(body.accounts||[]),profile:{...profile,...media}};
 }
 async function accounts(wallet,{method='GET',value,auth,connection}={}){
  connection?.assertCurrent();if(connection?.owner!==memberWalletKey(wallet)||!auth?.authorization)throw Error('Sign in with the wallet that owns this profile.');
  await connection.check();connection.assertCurrent();const response=await fetcher(memberProfilePath(wallet)+'/accounts',{method,cache:'no-store',credentials:'omit',redirect:'error',headers:{...auth,...(value?{'content-type':'application/json'}:{})},...(value?{body:JSON.stringify(value)}:{})});
  const result=await response.json().catch(()=>null);connection.assertCurrent();if(!response.ok)throw Object.assign(Error(({no_linked_accounts_claim:'Your sign-in did not share linked accounts with QHooks yet.',invalid_linked_accounts_claim:'Your sign-in shared linked accounts in a format QHooks could not read.',invalid_linked_account:'Your sign-in shared an account QHooks could not confirm.',wallet_not_on_privy_user:'This wallet is not on the same QHooks sign-in as your X account.',token_expired:'Your sign-in proof expired. Tap Sync from your sign-in to try again.',bad_audience:'Your sign-in proof belongs to a different app. Sign in to QHooks again.',bad_issuer:'Your sign-in proof did not come from QHooks sign-in.',token_not_yet_valid:'Your sign-in proof is not ready yet. Tap Sync from your sign-in again.',linked_account_not_shared:'X linked, but QHooks could not confirm it. Tap Sync from your sign-in.',invalid_identity_token:'Your sign-in proof could not be verified. Tap Sync from your sign-in again.',identity_keys_unavailable:'Account verification is unavailable right now. Try again shortly.',account_not_linked:'This account is no longer linked. Reload your profile.'})[result?.error]||memberProfileError(result)),{linkedCode:result?.error});
  if(result?.version!==1||result.wallet!==memberWalletKey(wallet)||!Array.isArray(result.accounts)||result.accounts.length>100)throw Error('The linked accounts response did not match this wallet.');
  const clean=result.accounts.map(account=>{const safe=normalizeMemberAccounts([{...account,visible:true}])[0];if(!safe||typeof account.id!=='string'||!account.id||account.id.length>200||/[\u0000-\u0020\u007f]/.test(account.id)||typeof account.visible!=='boolean')throw Error('The linked accounts response was invalid.');return{...safe,id:account.id,visible:account.visible};});
  return{...result,accounts:clean};
 }
 return{read:wallet=>request(wallet),async handleAvailability(handle,wallet){
  if(isReservedProfileHandle(handle,wallet))return 'Reserved';const clean=normalizeProfileHandle(handle);if(!clean)return 'Use 3–24 letters, numbers or _';
  const response=await fetcher('/api/community/handle/'+clean,{cache:'no-store',credentials:'omit',redirect:'error'});if(response.status===404)return 'Available';if(!response.ok)throw Error('Availability could not be checked.');const value=await response.json();return value.wallet===memberWalletKey(wallet)?'Available':'Taken';
 },async save(wallet,value,{updatedAt=null,auth,connection}={}){
  const clean=normalizeMemberProfile({...value,image:value.image||'',banner:Object.hasOwn(value,'banner')?value.banner:''});if(!Object.hasOwn(value,'image'))delete clean.image;if(!Object.hasOwn(value,'banner'))delete clean.banner;if(!Object.hasOwn(value,'links'))delete clean.links;if(Object.hasOwn(value,'handle')){const handle=normalizeProfileHandle(value.handle);if(!handle)throw Error('Use 3–24 letters, numbers or _');clean.handle=handle;}
  if(Object.hasOwn(value,'publicTrades')){if(typeof value.publicTrades!=='boolean')throw Error('Choose whether to share your terminal trading record.');clean.publicTrades=value.publicTrades;}if(Object.hasOwn(value,'accountVisibility'))clean.accountVisibility=value.accountVisibility;
  for (const key of Object.keys(clean)) if (!Object.hasOwn(value,key)) delete clean[key];
  connection?.assertCurrent();if(connection?.owner!==memberWalletKey(wallet)||!auth?.authorization)throw Error('Sign in with the wallet that owns this profile.');
  await connection.check();connection.assertCurrent();const result=await request(wallet,{method:'PUT',headers:{'content-type':'application/json','if-match':String(updatedAt??0),...auth},body:JSON.stringify(clean)});connection.assertCurrent();return result;
 },readAccounts:(wallet,options)=>accounts(wallet,options),syncAccounts:(wallet,value,options={})=>accounts(wallet,{...options,method:options.method==='DELETE'?'DELETE':'POST',value}),accountVisibility:(wallet,value,options={})=>accounts(wallet,{...options,method:'PATCH',value})};
}
export function callerMethodElement(doc=globalThis.document){
 const details=doc.createElement('details');details.className='qmp-method';const summary=doc.createElement('summary');summary.textContent='How caller records are counted';details.append(summary);
 for(const text of CALLER_METHOD.notes){const p=doc.createElement('p');p.textContent=text;details.append(p);}return details;
}
// Crop and re-encode locally: no remote image URLs, metadata or tracking embeds.
async function memberArtworkFile(file,kind,{document:doc=globalThis.document,decode=globalThis.createImageBitmap,maxLength=MEMBER_PROFILE_LIMITS.media}={}){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error('Choose a PNG, JPEG or WebP up to 10 MB.');
 if(!Number.isSafeInteger(maxLength)||maxLength<128||maxLength>MEMBER_PROFILE_LIMITS.media)throw Error('Choose a smaller picture or remove it before adding a banner.');
 const image=await decode(file);try{
  if(!image.width||!image.height||image.width>20000||image.height>20000)throw Error('Choose a smaller picture.');
  const canvas=doc.createElement('canvas');let format;
  for(const width of kind==='banner'?[960,768,576]:[512,384])for(const quality of [.8,.65,.5,.35]){
   canvas.width=width;canvas.height=kind==='banner'?width/3:width;const scale=Math.max(canvas.width/image.width,canvas.height/image.height),ctx=canvas.getContext('2d');if(!ctx)throw Error('Pictures cannot be edited in this browser.');
   ctx.drawImage(image,(canvas.width-image.width*scale)/2,(canvas.height-image.height*scale)/2,image.width*scale,image.height*scale);
   const probe=format?null:canvas.toDataURL('image/webp',quality);if(!format)format=probe.startsWith('data:image/webp;')?'image/webp':'image/jpeg';
   if(format==='image/jpeg'){ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#0b0c0d';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation='source-over';}
   const encoded=probe&&format==='image/webp'?probe:canvas.toDataURL(format,quality);if(encoded.length<=maxLength)return normalizeMemberProfile({[kind]:memberCanvasPicture(encoded,{maxLength})})[kind];
  }
  throw Error('Picture and banner together are too large. Choose a smaller image.');
 }finally{image.close();}
}
export const memberImageFile=(file,options)=>memberArtworkFile(file,'image',options);
export const memberBannerFile=(file,options)=>memberArtworkFile(file,'banner',options);
export function mountMemberProfileEditor(target,{hub,sessions,client=createMemberProfileClient(),document:doc=globalThis.document,onPublished=()=>{},onAccountsPublished=()=>{},imageFile=memberImageFile,bannerFile=memberBannerFile,idPrefix='qmp',linkedAccounts={},runNativeAction=task=>task(),setupPhase=null}={}){
 if(setupPhase!==null&&!['media','social'].includes(setupPhase))throw TypeError('Choose a profile setup phase.');
 if(!/^[a-z][a-z0-9-]{0,24}$/.test(idPrefix))throw TypeError('Use a valid editor identifier.');
 const fieldId=name=>idPrefix+'-'+name;
 const h=(tag,attrs={},...kids)=>{const node=doc.createElement(tag);for(const[key,value]of Object.entries(attrs)){if(key==='class')node.className=value;else node.setAttribute(key,value);}node.append(...kids);return node;};
 const current=()=>hub.snapshot().current,owner=()=>memberWalletKey(current()?.owner);
 let linked;
 let wallet=null,record=null,generation=0,disposed=false,picture,banner,dirty=false,imageRevision=0,imagePending=false,bannerRevision=0,bannerPending=false,saving=false,previewSource='',bannerPreviewSource='',handleEdited=false,handleTimer=null,handleRevision=0;
 const details=h('details',{class:'qmp-editor'}),summary=h('summary',{},'Edit profile & privacy'),content=h('div',{class:'qmp-editor-body'}),status=h('p',{role:'status','aria-live':'polite'}),form=h('form',{'aria-label':'Edit your public profile'}),fields=h('fieldset'),name=h('input',{id:fieldId('name'),maxlength:'32',autocomplete:'nickname'}),bio=h('textarea',{id:fieldId('bio'),rows:'3',maxlength:'280'}),file=h('input',{id:fieldId('picture'),type:'file',accept:'image/png,image/jpeg,image/webp'}),preview=h('img',{class:'qmp-preview',alt:'Profile picture preview'}),remove=h('button',{type:'button',class:'qa-btn'},'Remove picture'),sharing=h('input',{id:fieldId('holdings'),type:'checkbox','aria-describedby':fieldId('holdings-help')+' '+fieldId('holdings-state')}),privacy=h('p',{id:fieldId('holdings-state'),class:'qmp-privacy-state','aria-live':'polite'}),save=h('button',{type:'submit',class:'qa-btn qa-btn-primary'},'Save public profile'),reload=h('button',{type:'button',class:'qa-btn'},'Reload saved profile');
 const setupNodes=[];
 const setupNode=(node,phase)=>{node.setAttribute('data-qmp-setup',phase);setupNodes.push([node,phase]);return node;};
 for(const[label,id,node,phase]of[['Display name',fieldId('name'),name,'media'],['Bio',fieldId('bio'),bio,'social'],['Profile picture',fieldId('picture'),file,'media']])fields.append(setupNode(h('label',{for:id},label,node),phase));
 const bannerInput=h('input',{id:fieldId('banner'),type:'file',accept:'image/png,image/jpeg,image/webp'}),bannerPreview=h('img',{class:'qmp-banner-preview',alt:'Profile banner preview',width:'960',height:'320'}),removeBanner=h('button',{type:'button',class:'qa-btn'},'Remove banner');
 const bannerSettings=h('details',{class:'qmp-banner-settings'},h('summary',{},'Add a banner (optional)'),h('label',{for:fieldId('banner')},'Profile banner',bannerInput),h('div',{class:'qmp-banner-tools'},bannerPreview,removeBanner));fields.append(setupNode(bannerSettings,'media'));
 const handle=h('input',{id:fieldId('handle'),minlength:'3',maxlength:'24',pattern:'[A-Za-z0-9_]{3,24}',autocomplete:'off',autocapitalize:'none',spellcheck:'false','aria-describedby':fieldId('handle-status')}),handleStatus=h('p',{id:fieldId('handle-status'),class:'qmp-handle-status',role:'status','aria-live':'polite'});
 fields.append(setupNode(h('label',{for:fieldId('handle')},'Profile address',h('span',{class:'qmp-handle-address'},h('span',{},'qhooks.com/profile/'),handle)),'settings'),setupNode(handleStatus,'settings'));
 function cancelHandleCheck(){clearTimeout(handleTimer);handleRevision++;}
 async function checkHandle(){const mine=++handleRevision,who=wallet,value=handle.value;if(isReservedProfileHandle(value,who)){handleStatus.textContent='Reserved';return;}const clean=normalizeProfileHandle(value);if(!clean){handleStatus.textContent='Use 3–24 letters, numbers or _';return;}if(clean===record?.handle){handleStatus.textContent='Available';return;}if(!client.handleAvailability){handleStatus.textContent='';return;}handleStatus.textContent='Checking availability…';try{const result=await client.handleAvailability(clean,who);if(mine===handleRevision&&wallet===who&&!disposed)handleStatus.textContent=result;}catch(error){if(mine===handleRevision&&wallet===who&&!disposed)handleStatus.textContent=error.message;}}
 function scheduleHandleCheck(){cancelHandleCheck();handleTimer=setTimeout(()=>void checkHandle(),300);}
 handle.addEventListener('input',()=>{handleEdited=true;dirty=true;scheduleHandleCheck();});
 name.addEventListener('input',()=>{if(!record?.handle&&!handleEdited){handle.value=slugProfileHandle(name.value)||'';scheduleHandleCheck();}});
 const links=Array.from({length:4},(_,index)=>h('input',{id:fieldId('link-'+(index+1)),type:'url',maxlength:'200',placeholder:'https://',autocomplete:'url','aria-label':'Unverified profile link '+(index+1)})),linkFields=h('fieldset',{class:'qmp-plain-links'},h('legend',{},'Links'),h('p',{class:'qmp-help'},'Optional HTTPS links, including an X post to embed. These remain labelled Unverified.'));
 links.forEach((input,index)=>linkFields.append(h('label',{for:fieldId('link-'+(index+1))},'Link '+(index+1)+' · Unverified',input)));
 const draftLinks=()=>links.map(input=>input.value.trim()).filter(Boolean).map(url=>({url}));
 const sharingLabel=h('label',{for:fieldId('holdings'),class:'qmp-sharing'},sharing,'Show my current QHooks holdings on this profile'),sharingHelp=h('p',{id:fieldId('holdings-help'),class:'qmp-help'},'Off by default. This shares current indexed EVM holdings on QHooks, not your full wallet, trade history or profit and loss. Blockchain activity remains public.');
 fields.append(setupNode(h('div',{class:'qmp-picture-tools'},preview,remove),'media'),setupNode(linkFields,'settings'),setupNode(sharingLabel,'settings'),setupNode(sharingHelp,'settings'),setupNode(privacy,'settings'));
 const trades=h('input',{id:fieldId('trades'),type:'checkbox'}),tradesLabel=h('label',{for:fieldId('trades'),class:'qmp-sharing'},trades,'Show my terminal trades and PnL publicly'),tradesHelp=h('p',{class:'qmp-help'},'Shares terminal buys and sells, size, entry market cap and buy thesis on every chain. Off hides the trading record and removes it from rankings.');
 fields.append(setupNode(tradesLabel,'settings'),setupNode(tradesHelp,'settings'),h('div',{class:'qmp-editor-actions'},save));
 const intro=h('p',{},'Add a name, picture and a short bio. Your wallet stays visible so people can check who made each call.');
 form.append(fields,setupNode(h('div',{class:'qmp-editor-actions qmp-reload'},reload),'common'));content.append(intro,form,status);details.append(summary,content);target.replaceChildren(details);
 const auth=sessions.createBoardSession({getConnection:current});
 const draftKey=who=>'qhooks:member-draft:v1:'+who,storage=linkedAccounts.storage||(()=>globalThis.sessionStorage);
 function clearDraft(){try{storage()?.removeItem(draftKey(wallet));}catch{}}
 function rememberDraft(who){if(imagePending||bannerPending)throw Error('Wait for your profile artwork to finish before linking.');if(!record||who!==wallet||owner()!==who)return;const draft={name:name.value,handle:handle.value,bio:bio.value,links:links.map(input=>input.value),shareHoldings:memberWallet(who)?.family==='solana'?false:sharing.checked,publicTrades:trades.checked,...(picture!==undefined?{image:picture}:{}),...(banner!==undefined?{banner}:{}),accountVisibility:linked.draftVisibility?.()||[],updatedAt:record.updatedAt};try{storage()?.setItem(draftKey(who),JSON.stringify(draft));}catch{}}
 function restoreDraft(who){
  try{const draft=JSON.parse(storage()?.getItem(draftKey(who))||'null');
   if(!draft||draft.updatedAt!==null&&(!Number.isSafeInteger(draft.updatedAt)||draft.updatedAt<=0)||typeof draft.name!=='string'||draft.name.length>1024||typeof draft.bio!=='string'||draft.bio.length>4096||typeof draft.shareHoldings!=='boolean'||!Array.isArray(draft.links)||draft.links.length>4||draft.links.some(value=>typeof value!=='string'||value.length>1000))return false;
   if(draft.updatedAt!==record.updatedAt&&!draft.name.trim()&&!draft.bio.trim()&&draft.links.every(value=>!value.trim())&&!draft.shareHoldings&&!draft.publicTrades&&!draft.accountVisibility?.length&&(!Object.hasOwn(draft,'image')||!draft.image)&&(!Object.hasOwn(draft,'banner')||!draft.banner)){clearDraft();return false;}
   const media=normalizeMemberProfile({image:draft.image||'',banner:draft.banner||''});picture=Object.hasOwn(draft,'image')?media.image:undefined;banner=Object.hasOwn(draft,'banner')?media.banner:undefined;
   name.value=draft.name;handle.value=normalizeProfileHandle(draft.handle)||record.handle||slugProfileHandle(draft.name)||'';handleEdited=!!draft.handle;bio.value=draft.bio;sharing.checked=draft.shareHoldings;if(typeof draft.publicTrades==='boolean')trades.checked=draft.publicTrades;links.forEach((input,index)=>{input.value=draft.links[index]||'';});linked.restoreVisibility?.(draft.accountVisibility);record={...record,updatedAt:draft.updatedAt};dirty=true;return true;
  }catch{return false;}
 }
 linked=mountMemberLinkedAccounts(content,{hub,auth,client,document:doc,onPublished:onAccountsPublished,...linkedAccounts,runNativeAction:linkedAccounts.runNativeAction||runNativeAction,stageVisibility:true,beforeLink:rememberDraft});
 const linkedSection=content.children[content.children.length-1];content.append(setupNode(h('div',{class:'qmp-setup-linked'},linkedSection),'social'));
 function paintSetup(){linkedSection.children[0].textContent=setupPhase==='social'?'Verify X':'Linked accounts';const native=memberWallet(wallet)?.family==='solana';for(const[node,phase]of setupNodes)node.hidden=!!setupPhase&&phase!==setupPhase&&phase!=='common'||native&&[sharingLabel,sharingHelp,privacy].includes(node);if(setupPhase)details.setAttribute('data-setup-phase',setupPhase);else details.removeAttribute('data-setup-phase');}
 function setPhase(value){if(value!==null&&!['media','social'].includes(value))throw TypeError('Choose a profile setup phase.');if(disposed)return false;setupPhase=value;if(value==='media')bannerSettings.open=true;render();return true;}
 details.addEventListener('toggle',()=>{if(details.open)void linked.refresh();});
 function showPicture(source){previewSource=source||'';preview.hidden=!source;if(source)preview.src=source;else preview.removeAttribute('src');render();}
 function showBanner(source){bannerPreviewSource=source||'';bannerPreview.hidden=!source;bannerSettings.open=!!source||setupPhase==='media';if(source)bannerPreview.src=source;else bannerPreview.removeAttribute('src');render();}
 function invalidateImage(){imageRevision++;imagePending=false;}
 function invalidateBanner(){bannerRevision++;bannerPending=false;}
 function mediaBudget(kind){const other=kind==='image'?'banner':'image',draft=other==='image'?picture:banner;return Math.max(0,MEMBER_PROFILE_LIMITS.media-(draft!==undefined?draft.length:record?.mediaBytes?.[other]||0));}
 function renderPrivacy(){privacy.textContent=!record?'Reading saved holdings visibility…':'Saved visibility: holdings '+(record.profile.shareHoldings?'shared.':'private.')+(sharing.checked!==record.profile.shareHoldings?' Your draft will make them '+(sharing.checked?'public':'private')+' only after you save.':'');}
 function render(){if(disposed)return;linked?.setSaving?.(saving);const native=memberWallet(wallet)?.family==='solana';sharingLabel.hidden=sharingHelp.hidden=privacy.hidden=native;sharing.disabled=native;tradesLabel.hidden=tradesHelp.hidden=false;trades.disabled=false;intro.textContent=native?'Add a name, picture and a short bio to your Solana profile. Your full wallet address stays visible. Holdings stay private. Terminal trades and PnL are public only if you choose to share them.':'Add a name, picture and a short bio. Your wallet stays visible so people can check who made each call.';details.hidden=!wallet||owner()!==wallet;fields.disabled=!record||saving;save.disabled=!record||saving||imagePending||bannerPending;file.disabled=bannerInput.disabled=imagePending||bannerPending;removeBanner.disabled=!bannerPreviewSource&&!bannerPending;reload.disabled=saving||imagePending||bannerPending;remove.disabled=!previewSource&&!imagePending;save.textContent=saving?'Saving…':'Save public profile';renderPrivacy();paintSetup();if(setupPhase)intro.textContent=setupPhase==='media'?'Picture and banner stay in this draft until you save your public profile.':'Bio is optional. Save to publish it; linking X updates your verified account.';}
 async function read(){const mine=++generation;invalidateImage();invalidateBanner();saving=false;record=null;render();status.textContent='Reading your saved profile…';
  try{const next=await client.read(wallet);if(disposed||mine!==generation||owner()!==wallet)return;record=next;handleEdited=false;handle.value=next.handle||slugProfileHandle(next.profile.name)||'';name.value=next.profile.name;bio.value=next.profile.bio;sharing.checked=next.profile.shareHoldings;trades.checked=next.publicTrades===true;links.forEach((input,index)=>{input.value=next.profile.links?.[index]?.url||'';});picture=banner=undefined;file.value=bannerInput.value='';dirty=false;const restored=restoreDraft(wallet);void checkHandle();showPicture(picture!==undefined?picture:next.profile.image);showBanner(banner!==undefined?banner:next.profile.banner);status.textContent=memberWallet(wallet)?.family==='solana'?'Name, picture and bio become public only when you save. Solana holdings stay private. Terminal trading visibility follows your choice below.':'Name, picture and bio are public when you save. Holdings are shared only if you turn them on.';if(restored)status.textContent+=' Your unsaved profile draft was restored.'+(record.updatedAt!==next.updatedAt?' The saved profile changed; reload it before saving again.':'');}catch(error){if(mine===generation&&!disposed)status.textContent=error.message;}finally{render();}
 }
 async function setWallet(value){if(wallet===value&&record)return;cancelHandleCheck();wallet=value;generation++;invalidateImage();invalidateBanner();saving=false;record=null;picture=banner=undefined;name.value=bio.value=file.value=bannerInput.value=handle.value='';handleStatus.textContent='';handleEdited=false;links.forEach(input=>{input.value='';});sharing.checked=trades.checked=false;showPicture('');showBanner('');render();void linked.setWallet(value).catch(()=>{});if(wallet&&owner()===wallet)await read();}
 const stop=hub.subscribe(()=>{if(owner()!==wallet){generation++;invalidateImage();invalidateBanner();saving=false;record=null;showBanner('');fields.disabled=true;details.hidden=true;status.textContent='Wallet changed. Open your own profile to edit.';}else render();});
 form.addEventListener('input',()=>{dirty=true;});
 sharing.addEventListener('change',()=>{dirty=true;renderPrivacy();});
 file.addEventListener('change',async()=>{if(saving||!record||owner()!==wallet||disposed)return;const mine=generation,selected=file.files?.[0];invalidateImage();const version=imageRevision;if(!selected){render();return;}imagePending=true;render();status.textContent='Preparing your picture on this device…';const active=()=>!disposed&&mine===generation&&version===imageRevision&&owner()===wallet;
  try{const result=await imageFile(selected,{maxLength:mediaBudget('image')});if(!active())return;picture=result;dirty=true;showPicture(result);status.textContent='Picture ready. Save to publish it.';}catch(error){if(active())status.textContent=error.message;}finally{if(active()){imagePending=false;render();}}
 });
 remove.addEventListener('click',()=>{if(saving||!record||owner()!==wallet||disposed)return;invalidateImage();picture='';dirty=true;file.value='';showPicture('');status.textContent='Picture removed from this draft. Save to update your profile.';});
 bannerInput.addEventListener('change',async()=>{if(saving||!record||owner()!==wallet||disposed)return;const mine=generation,selected=bannerInput.files?.[0];invalidateBanner();const version=bannerRevision;if(!selected){render();return;}bannerPending=true;render();status.textContent='Preparing your banner on this device…';const active=()=>!disposed&&mine===generation&&version===bannerRevision&&owner()===wallet;
  try{const result=await bannerFile(selected,{maxLength:mediaBudget('banner')});if(!active())return;banner=result;dirty=true;showBanner(result);status.textContent='Banner ready. Save to publish it.';}catch(error){if(active())status.textContent=error.message;}finally{if(active()){bannerPending=false;render();}}
 });
 removeBanner.addEventListener('click',()=>{if(saving||!record||owner()!==wallet||disposed)return;invalidateBanner();banner='';dirty=true;bannerInput.value='';showBanner('');status.textContent='Banner removed from this draft. Save to update your profile.';});
  reload.addEventListener('click', () => {
    if (setupPhase && dirty && doc.defaultView?.confirm?.('Reload the saved profile and discard this unsaved draft?') !== true) return;
    clearDraft();
    void linked.setWallet(wallet).catch(() => {});
    void read();
  });
 form.addEventListener('submit',async event=>{event.preventDefault();if(!record||owner()!==wallet||imagePending||bannerPending||saving||disposed)return;const mine=generation,who=wallet;saving=true;render();
  try{const connection=auth.capture();await connection.check();if(!auth.boardSession()){status.textContent='Sign once with a free message to save your profile. No transaction.';await runNativeAction(()=>auth.signIn(connection));if(mine!==generation||owner()!==who||disposed)return;await connection.check();connection.assertCurrent();}
   const draft={name:name.value,...(handle.value?{handle:handle.value}:{}),bio:bio.value,links:draftLinks(),
    ...(linked.draftVisibility?.().length?{accountVisibility:linked.draftVisibility()}:{}),
    shareHoldings:memberWallet(who)?.family==='solana'?false:sharing.checked,publicTrades:trades.checked,
    ...(picture!==undefined?{image:picture}:{}),...(banner!==undefined?{banner}:{})};
   status.textContent='Saving your public profile…';
   const next=await client.save(who,profileEdits(draft,record),{updatedAt:record.updatedAt,auth:auth.authHeaders(),connection});
   if(disposed||mine!==generation||owner()!==who)return;record=next;linked.markSaved?.();handle.value=next.handle||handle.value;handleEdited=false;void checkHandle();picture=banner=undefined;dirty=false;clearDraft();showPicture(next.profile.image);showBanner(next.profile.banner);status.textContent='Public profile saved.';onPublished(next);
  }catch(error){if(!disposed&&mine===generation)status.textContent=error.message;}finally{if(mine===generation){saving=false;render();}}
 });
 return{setWallet,setPhase,get setupPhase(){return setupPhase;},get pending(){return imagePending||bannerPending||saving;},open(){if(disposed||!wallet||owner()!==wallet)return false;details.open=true;summary.focus();details.scrollIntoView({block:'start'});return true;},dispose(){if(setupPhase&&dirty&&record&&owner()===wallet&&!imagePending&&!bannerPending)rememberDraft(wallet);cancelHandleCheck();disposed=true;generation++;invalidateImage();invalidateBanner();stop();linked.dispose();},get dirty(){return dirty;}};
}

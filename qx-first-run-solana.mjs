// Same Wallet Standard admission as QHWallet, plus signHome's message-signing feature.
export const SOLANA_HOME_HINT='Open in Phantom to use SOL as Home';
const canSign=wallet=>!!(wallet?.chains?.some(chain=>chain.startsWith('solana:'))&&wallet.features?.['standard:connect']&&typeof wallet.features?.['solana:signMessage']?.signMessage==='function');
export function observeFirstRunSolana(target,onChange=()=>{}){
 const wallets=new Set();let disposed=false;
 const connected=()=>target.QHWallet?.current?.();
 const available=()=>{const current=connected();return [...wallets].some(canSign)||current?.family==='solana'&&canSign(current.wallet)&&current.account?.address===current.address;};
 const changed=()=>{if(!disposed)onChange(!!available());};
 const register=(...values)=>{if(disposed)return()=>{};for(const wallet of values)if(canSign(wallet))wallets.add(wallet);changed();return()=>{for(const wallet of values)wallets.delete(wallet);changed();};};
 const announce=event=>{try{event.detail?.({register});}catch{}};
 target.addEventListener('wallet-standard:register-wallet',announce);
 const stop=target.QHWallet?.on?.(changed);
 try{const Event=target.CustomEvent||globalThis.CustomEvent;target.dispatchEvent(new Event('wallet-standard:app-ready',{detail:{register}}));}catch{}
 return Object.freeze({available:()=>!!available(),dispose(){disposed=true;wallets.clear();target.removeEventListener('wallet-standard:register-wallet',announce);stop?.();}});
}
// t is used only by trade-home.save's capture/key and rows.delete; no token, quote or trade is needed.
export const SOLANA_HOME_TOUR_CONTEXT=Object.freeze({chainId:'solana'});
export function firstRunSolanaChip({pending=false,selected=false,available=false}={}){
 return {label:'SOL',pressed:pending||selected,disabled:pending||!available};
}
export function firstRunSolanaPendingText(target){
 const current=target?.QHWallet?.current?.(),valid=value=>/^0x[0-9a-f]{40}$/i.test(value||'');
 const evm=current?.family==='evm'&&valid(current.address)||current?.family==='solana'&&target.QHMulti?.ids?.().some(identity=>identity.family==='evm'&&!identity.watched&&valid(identity.address));
 return evm?'Confirm in Phantom':'Connect your wallet, then sign in Phantom';
}
export function firstRunHomeFeedback(error){
 return {message:['home_refreshing','home_asset_refreshing'].includes(error?.code)?'Refreshing':error?.message||'This action could not finish. You can skip and continue.',connectFamily:error?.code==='home_sign_in'?'evm':error?.code==='home_solana_wallet'?'solana':null};
}
export function firstRunHomeFailure(error){
 const {message}=firstRunHomeFeedback(error);return message===error?.message?error:Object.assign(Error(message),{code:error?.code,cause:error});
}
const validSolanaHome=pref=>pref?.chainId==='solana'&&pref?.asset==='SOL'&&/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pref.solanaWallet||'');
const sameOwner=(a,b)=>typeof a==='string'&&typeof b==='string'&&( /^0x[0-9a-f]{40}$/i.test(a)?a.toLowerCase()===b.toLowerCase():a===b);
export async function saveFirstRunSolana({owner,target,signal,assertCurrent=()=>{},onLocalSave=()=>{}}={}){
 assertCurrent();if(signal?.aborted)throw Error('The tour action was cancelled.');
 if(typeof target?.QHTradeHome?.save!=='function')throw Error('Home settings could not open. Try again.');
 let changed,aborted;
 const emitted=new Promise((resolve,reject)=>{
  changed=event=>{const detail=event.detail;if(!sameOwner(owner,detail?.owner)||!validSolanaHome(detail?.pref))return;try{assertCurrent();resolve(detail.pref);}catch(error){reject(error);}};
  aborted=()=>reject(Error('The tour action was cancelled.'));
  target.addEventListener?.('qhooks:home',changed);signal?.addEventListener('abort',aborted,{once:true});
 });
 try{
  // The existing flow remains the only writer. Its owner-bound event may arrive before its promise settles.
  const saving=Promise.resolve().then(()=>{assertCurrent();return target.QHTradeHome.save(SOLANA_HOME_TOUR_CONTEXT,{chainId:'solana',asset:'SOL',sellsGoHome:true});});
  const pref=await Promise.race([emitted,saving]);assertCurrent();
  if(!validSolanaHome(pref))throw Error('Your Solana Home could not be confirmed. Try again.');
  onLocalSave(pref);return {pref,sync:'saved'};
 }finally{target.removeEventListener?.('qhooks:home',changed);signal?.removeEventListener('abort',aborted);}
}
// QHWallet's existing connect sheet is outside the tour dialog. Let that sheet receive input
// during ensure('solana'), while leaving the pending tour visible; restore the modal afterward.
export function allowFirstRunWalletSheet(target,dialog,{isCurrent=()=>true,beforeClose=()=>{}}={}){
 const doc=target.document;if(!doc?.body||typeof target.MutationObserver!=='function')return()=>{};
 let released=false,disposed=false;
 const restore=()=>{if(!released)return;released=false;if(!isCurrent()||!dialog.open)return;beforeClose();dialog.close();dialog.showModal();dialog.querySelector?.('h2')?.focus?.({preventScroll:true});};
 const check=()=>{if(disposed||!isCurrent())return;const active=[...doc.querySelectorAll('.wc-scrim:not(.oc-scrim)')].some(sheet=>!sheet.hidden&&sheet.getClientRects().length);
  if(active&&!released&&dialog.open){released=true;beforeClose();dialog.close();dialog.show();}else if(!active)restore();
 };
 const observer=new target.MutationObserver(check);observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});check();
 return()=>{disposed=true;observer.disconnect();restore();};
}

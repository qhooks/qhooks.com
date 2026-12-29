// Export stays in Privy's own UI. This module never reads or returns its result.
import {createFirstRunCapabilities} from './qx-first-run-capabilities.ink-7af516aa-48d65d8653be.locks2-45c4b3dc84.mjs';
import {memberWallet} from './qx-member-wallet.mjs';

export const WALLET_RECOVERY_UNAVAILABLE='Wallet recovery is unavailable. Reopen your wallet and try again.';
const WARNING='Anyone with this key controls this wallet and everything in it. Privy shows it in its own secure window; QHooks never sees or stores it. Never share it.';

export function createWalletKeyExport({hub,target=globalThis,onChange=()=>{}}={}){
 const capabilities=createFirstRunCapabilities({hub,target});
 let revision=0,disposed=false,busy=false,sheet=null,show=null,status=null,invoker=null,handoff=false;
 const parts=()=>{const c=hub?.snapshot?.().current;return [memberWallet(c?.owner)?.key||null,c?.entry?.rdns,c?.entry?.provider||c?.provider,c?.live!==false,c?.generation??c];};
 let last=parts();
 function observe(){const next=parts();if(next.some((v,i)=>v!==last[i])){last=next;revision++;if(sheet?.open)sheet.close();onChange();}}
 function capture(){observe();const owner=last[0],version=revision;return {owner,assertCurrent(){observe();if(disposed||!owner||version!==revision||last[0]!==owner||!last[3])throw Error(WALLET_RECOVERY_UNAVAILABLE);}};}
 function matchedControls(ctx){try{const controls=target.qhooksPrivySignerControls;return capabilities.canRevealKey(ctx)&&last[3]&&controls?.state?.authenticated===true&&controls.state.ready!==false&&controls.wallet?.walletClientType==='privy'&&memberWallet(controls.wallet?.address)?.key===ctx.owner&&typeof controls.exportWallet==='function';}catch{return false;}}
 function canExport(){try{return !!matchedControls(capture());}catch{return false;}}
 async function exportKey(context){
  if(busy)return;
  busy=true;
  try{const ctx=context||capture();ctx.assertCurrent();if(!last[3]||!capabilities.canRevealKey(ctx))throw Error(WALLET_RECOVERY_UNAVAILABLE);await capabilities.revealKey(ctx);ctx.assertCurrent();}
  catch{throw Error(WALLET_RECOVERY_UNAVAILABLE);}
  finally{busy=false;}
 }
 function open({beforeExport=()=>{}}={}){
  if(busy)return;
  const d=target.document;if(!d)return;
  const ctx=capture();invoker=d.activeElement;handoff=false;
  if(!sheet){
   const style=d.createElement('style');style.textContent='.qwk-dialog{box-sizing:border-box;width:min(420px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;padding:24px;border:1px solid #4e4739;border-radius:16px;background:#111613;color:#f1eee3;font:14px/1.5 system-ui,sans-serif;box-shadow:0 24px 80px #0008}.qwk-dialog::backdrop{background:#0009}.qwk-dialog h2{margin:0 0 14px;font:650 21px/1.25 system-ui,sans-serif;letter-spacing:-.02em}.qwk-warning{margin:0;color:#c5cbc2;overflow-wrap:anywhere}.qwk-actions{display:flex;gap:10px;margin-top:22px}.qwk-actions button{flex:1;min-width:0;min-height:44px;border:1px solid #4e544a;border-radius:8px;background:#1b211c;color:#f1eee3;font:600 14px system-ui;cursor:pointer}.qwk-actions .qwk-show{background:#d2ad72;border-color:#d2ad72;color:#17130b}.qwk-actions button:disabled{opacity:.5;cursor:default}.qwk-actions button:focus-visible{outline:2px solid #e5c58e;outline-offset:3px}.qwk-status{color:#e5c58e;margin:14px 0 0;overflow-wrap:anywhere}.qwk-status:empty{display:none}';d.head.append(style);
   sheet=d.createElement('dialog');sheet.className='qwk-dialog';sheet.setAttribute('aria-labelledby','qwk-title');sheet.setAttribute('aria-describedby','qwk-warning');
   const title=d.createElement('h2');title.id='qwk-title';title.textContent='Export wallet key';
   const warning=d.createElement('p');warning.id='qwk-warning';warning.className='qwk-warning';warning.textContent=WARNING;
   status=d.createElement('p');status.className='qwk-status';status.setAttribute('role','alert');
   const actions=d.createElement('div');actions.className='qwk-actions';show=d.createElement('button');show.type='button';show.className='qwk-show';show.textContent='Show key';
   const cancel=d.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.autofocus=true;cancel.addEventListener('click',()=>sheet.close());
   actions.append(show,cancel);sheet.append(title,warning,status,actions);d.body.append(sheet);
   sheet.addEventListener('close',()=>{if(!handoff&&invoker?.isConnected&&invoker.getClientRects().length)invoker.focus({preventScroll:true});});
  }
  status.textContent=canExport()?'':WALLET_RECOVERY_UNAVAILABLE;show.disabled=!canExport();
  show.onclick=async()=>{
   if(busy||show.disabled)return;
   show.disabled=true;handoff=true;sheet.close();
   try{ctx.assertCurrent();beforeExport();await exportKey(ctx);}
   catch{try{ctx.assertCurrent();}catch{return;}handoff=false;status.textContent=WALLET_RECOVERY_UNAVAILABLE;show.disabled=!canExport();if(!sheet.open)sheet.showModal();}
  };
  if(!sheet.open)sheet.showModal();
  sheet.querySelector('button:last-child').focus();
 }
 const stop=hub?.subscribe?.(()=>observe());
 const controlsChanged=()=>{revision++;if(sheet?.open)sheet.close();onChange();};
 target.addEventListener?.('qhooks:privy-signer-ready',controlsChanged);
 return Object.freeze({canExport,exportKey,open,dispose(){disposed=true;revision++;stop?.();target.removeEventListener?.('qhooks:privy-signer-ready',controlsChanged);sheet?.remove();}});
}

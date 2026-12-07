// Legacy launchers open the shared two-wallet sheet without opening another connection.
export function createLoginMoveFunds({target=globalThis.window}={}){
 async function openMoveFunds(options={}){
  if(!target.document.querySelector('[data-qhooks-session-ui]'))throw Error('Wallet transfers are still opening. Try again.');
  if(!target.qhooksPrivySignerControls?.state?.authenticated){target.qhooksOpenLogin?.();throw Error('Sign in to QHooks, then continue this transfer.');}
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('The transfer sheet could not open. Try again.')),5000);
   target.dispatchEvent(new target.CustomEvent('qhooks:open-move',{detail:{options,opened:dialog=>{clearTimeout(timer);resolve(dialog);}}}));
  });
 }
 return Object.freeze({openMoveFunds,moveBackOffer:({chainId,token,amount})=>openMoveFunds({from:{chainId,token},amount,moveBack:true})});
}

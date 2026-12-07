import{send,rpc}from'./qx-chain.safe9-3a577e4a87.mjs';import{getWalletHub}from'./wallet-hub.safe9-80a4cfcd97.mjs';import{keccak}from'./lab-deploy-core.mjs';import{reconcileDeploymentStep}from'./lab-deploy-receipt.mjs';
const key=(chainId,target)=>'qhooks.lab.management.pending.v1.'+chainId+'.'+target.toLowerCase(),ensure=(ok,m)=>{if(!ok)throw new TypeError(m);};
export async function reconcileManagedAction(chainId,target,{transactionHash=null}={}){
 const k=key(chainId,target);let saved;try{saved=JSON.parse(localStorage.getItem(k)||'null');}catch{throw Error('Saved management progress is unreadable. Check the existing wallet transaction before continuing.');}if(!saved)return false;
 if(transactionHash){ensure(/^0x[a-f0-9]{64}$/i.test(transactionHash),'Use the complete existing wallet transaction hash');saved.hash=transactionHash.toLowerCase();localStorage.setItem(k,JSON.stringify(saved));}
 ensure(saved.hash,'An earlier management submission is uncertain. Enter its existing wallet transaction hash to reconcile it; nothing will be resent.');
 const tx=await rpc(chainId,'eth_getTransactionByHash',[saved.hash]);ensure(tx&&typeof(tx.input??tx.data)==='string','The previous management transaction is pending or unavailable; nothing will be resent.');ensure(keccak(tx.input??tx.data)===saved.calldataHash,'The transaction differs from the saved reviewed action');
 const result=await reconcileDeploymentStep({saved,transaction:{to:target,data:tx.input??tx.data},chainId,from:saved.from,request:(method,params)=>rpc(chainId,method,params)});localStorage.removeItem(k);return result.state==='confirmed';
}
export async function sendManagedAction(chainId,tx,onStatus=()=>{}){
 if(await reconcileManagedAction(chainId,tx.to))throw Error('The previous management action confirmed. Refresh its live state and review again.');const from=(getWalletHub(window).snapshot().current?.owner||'').toLowerCase();ensure(/^0x[a-f0-9]{40}$/.test(from),'Connect the reviewed owner wallet');const k=key(chainId,tx.to),entry={status:'submitting',from,to:tx.to,calldataHash:keccak(tx.data)};localStorage.setItem(k,JSON.stringify(entry));
 try{const receipt=await send(chainId,tx,onStatus,()=>ensure((getWalletHub(window).snapshot().current?.owner||'').toLowerCase()===from,'Wallet changed. Review this action again.'),{onSubmitted:hash=>{entry.hash=hash;entry.status='submitted';localStorage.setItem(k,JSON.stringify(entry));}});await reconcileManagedAction(chainId,tx.to);return receipt;}catch(error){if(error.mayHaveSubmitted!==true&&!entry.hash)localStorage.removeItem(k);throw error;}
}

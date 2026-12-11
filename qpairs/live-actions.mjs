import {inspectSessionRequest,reviewedHooks} from './session-review.mjs';
import * as E from '../vendor/ethers.mjs';
import {createPrepareTools,poolId,admitPools} from './prepare-core.mjs';
import {planHashes} from './plan-hashes.mjs';
const json=async p=>{const r=await fetch(p,{cache:'no-store',redirect:'error'});if(!r.ok)throw Error('Q-token configuration is unavailable');return r.json();};
export async function createLiveActions({chain,provider,account,qToken,sessionId,sessionPublicKey,scheme=2,pool,buyRoute,sellRoute,decimals=18,quoteDecimals=6}){
 const raw=await(await fetch(`/qpairs/${chain}.json`,{cache:'no-store',redirect:'error'})).text();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==planHashes[chain])throw Error('Deployment plan changed');
 const plan=JSON.parse(raw),p=new E.BrowserProvider(provider,'any'),abis=await json('/qpairs/abis.json'),profile=(await json('/qpairs/token-profiles.json'))[chain];
 const hookRegistryRaw=await(await fetch('/qpairs/hook-admissions.json',{cache:'no-store',redirect:'error'})).text(),hookRegistry=await reviewedHooks(hookRegistryRaw);
 const tools=createPrepareTools({plan,provider:p,abis,hookRegistry,tokenProfile:profile});let revision=0;const invalidate=()=>revision++;for(const e of ['accountsChanged','chainChanged','disconnect'])provider.on?.(e,invalidate);
 const a=new E.Contract(account,abis.QPairAccount,p),s=await a.sessions(sessionId),router=new E.Contract(plan.router,['function referrerOf(address) view returns(address)'],p),referrer=s.exists?await a.sessionReferrer(sessionId):await router.referrerOf(account);
 let sessionAdmission;try{await admitPools([{key:pool}],p,hookRegistry,plan.chainId);sessionAdmission=true;}catch{sessionAdmission=false;}
 return {reviewSession:request=>inspectSessionRequest(request,{plan,provider:p,abis,hookRegistryRaw}),referrer,poolLabel:poolId(pool),sessionAdmission,
  async prepare(data){const now=Number((await p.getBlock('latest')).timestamp),common={account,qToken,sessionId};
   if(data.mode==='wrap')return tools.prepareWrap({...common,amount:E.parseUnits(data.amount,decimals)});
   if(data.mode==='unwrap')return tools.prepareUnwrap({...common,amount:E.parseUnits(data.amount,decimals),recipient:account});
   if(data.mode==='session')return tools.prepareSession({...common,qTokens:[qToken],scheme,sessionKey:sessionPublicKey,pools:[{key:pool}],assets:[buyRoute.wrapNative!==E.ZeroAddress?E.ZeroAddress:(buyRoute.hops[0].zeroForOne?pool.currency0:pool.currency1),qToken],perTradeCaps:[E.parseUnits(data.perTrade,quoteDecimals),E.parseUnits(data.perTrade,decimals)],perDayCaps:[E.parseUnits(data.perDay,quoteDecimals),E.parseUnits(data.perDay,decimals)],expiry:now+Math.floor(Number(data.hours)*3600)});
   if(data.mode==='trade'){const route=data.buy?buyRoute:sellRoute;return tools.prepareTrade({...common,trade:{...route,buy:data.buy,qToken,amountIn:E.parseUnits(data.amount,data.buy?quoteDecimals:decimals),minOut:E.parseUnits(data.minOut,data.buy?decimals:quoteDecimals),deadline:now+600}});}
   if(data.mode==='revoke')return tools.prepareRevoke({...common,authority:0});throw Error('Unknown q-token action');
  },
  async submit(prepared,proof){const rev=revision,signer=await p.getSigner(),owner=await signer.getAddress();if(BigInt(await provider.request({method:'eth_chainId'}))!==BigInt(plan.chainId))throw Error('Switch to the selected chain');let signatures={...proof};if(prepared.signing.typedData&&prepared.signing.authority!==1){const t=prepared.signing.typedData;signatures.wallet=await signer.signTypedData(t.domain,t.types,t.message);}if(revision!==rev)throw Error('Wallet changed. Prepare again');const tx=await tools.finalize(prepared,signatures,owner);if(revision!==rev)throw Error('Wallet changed. Prepare again');const sent=await signer.sendTransaction(tx);return `Submitted ${sent.hash}. Check its receipt before preparing another action.`;},
  dispose(){for(const e of ['accountsChanged','chainChanged','disconnect'])provider.removeListener?.(e,invalidate);p.destroy();}
 };
}

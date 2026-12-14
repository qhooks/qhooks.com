import {inspectSessionRequest,reviewedHooks} from './session-review.qtoken-adbff89f0b-5b5d6eea.qauto-e1b082df-f2340232.mjs';
import * as E from '../vendor/ethers.mjs';
import {createPrepareTools,poolId,admitPools} from './prepare-core.qtoken-adbff89f0b-1ee50b5f.qauto-e1b082df-7ee17647.mjs';
import {planHashes} from './plan-hashes.mjs';
import {loadEffectiveProfile,profileAllows,profileCard} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
const eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
const json=async p=>{const r=await fetch(p,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Q-token configuration is unavailable');return r.json();};
export async function createLiveActions({chain,provider,account,qToken,sessionId,sessionPublicKey,scheme=2,pool,buyRoute,sellRoute,decimals=18,quoteDecimals=6}){
 const raw=await(await fetch(`/qpairs/${chain}.json`,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})).text();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==planHashes[chain])throw Error('Deployment plan changed');
 const plan=JSON.parse(raw),p=new E.BrowserProvider(provider,'any'),abis=await json('/qpairs/abis.json'),getProfile=()=>loadEffectiveProfile(chain),profile=await getProfile().catch(()=>({underlyings:[],pools:[],autoState:'unavailable'}));
 const hookRegistryRaw=await(await fetch('/qpairs/hook-admissions.json',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})).text(),hookRegistry=await reviewedHooks(hookRegistryRaw);
 const tools=createPrepareTools({plan,provider:p,abis,hookRegistry,tokenProfile:getProfile});let revision=0;const invalidate=()=>revision++;for(const e of ['accountsChanged','chainChanged','disconnect'])provider.on?.(e,invalidate);
 const a=new E.Contract(account,abis.QPairAccount,p),s=await a.sessions(sessionId),router=new E.Contract(plan.router,['function referrerOf(address) view returns(address)'],p),referrer=s.exists?await a.sessionReferrer(sessionId):await router.referrerOf(account);
 const underlying=await new E.Contract(qToken,abis.QPairToken,p).underlying(),wrapAdmission=profileAllows(profile,underlying),card=profileCard(profile,qToken,underlying);let sessionAdmission=false;try{if(wrapAdmission&&pool){await admitPools([{key:pool}],p,hookRegistry,plan.chainId,profile);sessionAdmission=true;}}catch{}
 return {reviewSession:request=>inspectSessionRequest(request,{plan,provider:p,abis,hookRegistryRaw,tokenProfile:getProfile}),referrer,poolLabel:pool?poolId(pool):'No admitted pool',sessionAdmission,wrapAdmission,admissionLabel:card.label,
  async prepare(data){if(['session','trade'].includes(data.mode)&&!pool)throw Error('This token is waiting for a pool check. Unwrap remains available.');
   const now=Number((await p.getBlock('latest')).timestamp),common={account,qToken,sessionId};
   if(data.mode==='wrap')return tools.prepareWrap({...common,amount:E.parseUnits(data.amount,decimals)});
   if(data.mode==='unwrap')return tools.prepareUnwrap({...common,amount:E.parseUnits(data.amount,decimals),recipient:account});
   if(data.mode==='session')return tools.prepareSession({...common,qTokens:[qToken],scheme,sessionKey:sessionPublicKey,pools:[{key:pool}],assets:[buyRoute.wrapNative!==E.ZeroAddress?E.ZeroAddress:(buyRoute.hops[0].zeroForOne?pool.currency0:pool.currency1),qToken],perTradeCaps:[E.parseUnits(data.perTrade,quoteDecimals),E.parseUnits(data.perTrade,decimals)],perDayCaps:[E.parseUnits(data.perDay,quoteDecimals),E.parseUnits(data.perDay,decimals)],expiry:now+Math.floor(Number(data.hours)*3600)});
   if(data.mode==='trade'){
    const route=data.buy?buyRoute:sellRoute,n=E.parseUnits(data.amount,data.buy?quoteDecimals:decimals),slippage=Number(data.slippageBps);
    if(!Number.isInteger(slippage)||slippage<1||slippage>500)throw Error('Choose slippage from 0.01% to 5%.');
    if(route.hops.length!==1||route.hops[0].hookData!=='0x')throw Error('Use the reviewed single-pool quote path.');
    const fee=BigInt(route.feeBps),quotedInput=route.feeOnInput?n-n*fee/10000n:n,params=new URLSearchParams({chain:String(plan.chainId),pool:poolId(pool),zeroForOne:String(route.hops[0].zeroForOne),amountIn:String(quotedInput),trader:account});
    const response=await fetch('/api/v1/quote?'+params,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('This pool quote could not load. Try again.');const quote=await response.json();
    if(String(quote.chainId)!==String(plan.chainId)||!eq(quote.poolId,poolId(pool))||quote.zeroForOne!==route.hops[0].zeroForOne||BigInt(quote.amountIn)!==quotedInput||!eq(quote.trader,account)||!quote.includes?.includes('V4Quoter'))throw Error('The on-chain quote differs from this pool.');
    const gross=BigInt(quote.amountOut),net=route.feeOnInput?gross:gross-gross*fee/10000n,minOut=net*BigInt(10000-slippage)/10000n;if(minOut<=0n)throw Error('No output quoted for this amount.');
    const prepared=await tools.prepareTrade({...common,trade:{...route,buy:data.buy,qToken,amountIn:n,minOut,deadline:now+600}});
    prepared.summary={...prepared.summary,expectedOut:E.formatUnits(net,data.buy?decimals:quoteDecimals),minimumOut:E.formatUnits(minOut,data.buy?decimals:quoteDecimals),slippageBps:slippage,quoteIncludes:quote.includes,...(poolId(pool)==='0x007d77e43164a5d7d1251457f47f556c2be7f865942c7ec7a91c3cbbf50e53fe'?{tax:'Includes 2% QHOOKS trade tax'}:{})};return prepared;
   }
   if(data.mode==='revoke')return tools.prepareRevoke({...common,authority:0});throw Error('Unknown q-token action');
  },
  async submit(prepared,proof){const rev=revision,signer=await p.getSigner(),owner=await signer.getAddress();if(BigInt(await provider.request({method:'eth_chainId'}))!==BigInt(plan.chainId))throw Error('Switch to the selected chain');let signatures={...proof};if(prepared.method!=='revokeSession')await inspectSessionRequest(prepared,{plan,provider:p,abis,hookRegistryRaw,tokenProfile:getProfile});if(prepared.signing.typedData&&prepared.signing.authority!==1){const t=prepared.signing.typedData;signatures.wallet=await signer.signTypedData(t.domain,t.types,t.message);}if(revision!==rev)throw Error('Wallet changed. Prepare again');if(prepared.method!=='revokeSession')await inspectSessionRequest(prepared,{plan,provider:p,abis,hookRegistryRaw,tokenProfile:getProfile});const tx=await tools.finalize(prepared,signatures,owner);if(revision!==rev)throw Error('Wallet changed. Prepare again');const sent=await signer.sendTransaction(tx);return `Submitted ${sent.hash}. Check its receipt before preparing another action.`;},
  dispose(){for(const e of ['accountsChanged','chainChanged','disconnect'])provider.removeListener?.(e,invalidate);p.destroy();}
 };
}

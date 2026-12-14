import {guardQuantumWithdrawal} from '../quantum-canary/guard.mjs';
import * as E from '../vendor/ethers.mjs';
import {verifyRelease} from './signing-core.mjs';
import {profileAllows,autoPoolAllowed} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
const abi=E.AbiCoder.defaultAbiCoder(),need=(v,m)=>{if(!v)throw Error(m);};
const eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
const A=x=>{need(E.isAddress(x),'Address required');return E.getAddress(x);};
const amount=x=>{const v=BigInt(x);need(v>0n&&v<2n**128n,'Positive raw-unit amount below uint128 required');return v;};
const fields=['uint256 schemaVersion','uint256 chainId','address account','bytes32 moduleId','uint256 actionType','address owner','uint256 scheme','bytes32 publicKey','bytes32 policyHash','uint256 authEpoch','uint256 nonce','bytes32 operationHash','uint64 validAfter','uint64 validUntil'];
const actionTypes=fields.map(x=>x.split(' ')[0]);
const actionFields=fields.map(x=>{const[type,name]=x.split(' ');return {type,name};});
const moduleId=E.zeroPadBytes(E.toUtf8Bytes('QHOOKS/QPAIR/SESSION/1'),32);
export const poolId=key=>E.keccak256(abi.encode(['address','address','uint24','int24','address'],[key.currency0,key.currency1,key.fee,key.tickSpacing,key.hooks]));
// Registry is release-owned, never supplied by an agent request. Admission is chain- and pool-scoped.
export async function admitPools(pools,provider,hookRegistry=[],chainId,tokenProfile){
 need(pools.length>0&&pools.length<=16,'Choose 1 to 16 pools');
 for(const p of pools){
  const k=p.key;A(k.currency0);A(k.currency1);A(k.hooks);need(BigInt(k.currency0)<BigInt(k.currency1),'Canonical pool currency order required');
  if(!eq(k.hooks,E.ZeroAddress)){
   const code=await provider.getCode(k.hooks);const hash=code==='0x'?null:E.keccak256(code);
   // A separate, exact admission. The existing blocks-free policy below is unchanged.
   const blocksRule=hookRegistry.find(r=>r.chainId===4663&&chainId===4663&&eq(r.address,k.hooks)&&eq(k.hooks,'0x023623568f41c032ec2f4bba368dbafc123160cc')&&r.runtimeHash===hash&&hash==='0x847f02702fef5d54a7377ab672b48059ab651af9d63c94de9e755adfa9f801fd'&&r.policy==='QSimpleLaunch-blocks-qhooks-v1'&&r.hookDataMovesValue===true&&r.maxFee===10000&&r.blocksImplCodehash==='0xa9edb5944529bafde8b99d08a8cc4dd1a843baeead35446baf16f3b22e3845dc');
   if(blocksRule){
    const id=poolId(k);need(eq(id,'0x007d77e43164a5d7d1251457f47f556c2be7f865942c7ec7a91c3cbbf50e53fe')&&blocksRule.poolIds?.some(v=>eq(v,id)),'Pool is outside the reviewed hook scope');
    need(p.hookData==null||p.hookData==='0x','Reviewed pools require empty hookData');
    const hook=new E.Contract(k.hooks,['function launchOf(bytes32) view returns(tuple(address token,int24 startTick,int24 targetTick,uint24 fee,bool tokenIs0,bool bonded,address blocks,address creator,address payout))'],provider),launch=await hook.launchOf(id);
    need(eq(launch.token,'0x20429af7ca3b0ce4d99edbaa0693f26c5df05195')&&eq(launch.blocks,'0xf14965a00bb489b8cddfb31bf7687cc7babc5606'),'Launch blocks differ from the reviewed pool');
    need(BigInt(launch.fee)<=10000n&&BigInt(k.fee)<=10000n,'Launch fee exceeds the reviewed 1% cap');
    const clone=await provider.getCode(launch.blocks);need(eq(clone,'0x363d3d373d3d3d363d730fe8d8fb871f6d949ffe4c3f13d351e1b1ab2e945af43d82803e903d91602b57fd5bf3'),'Launch blocks implementation differs');
    const impl=await provider.getCode('0x0Fe8d8Fb871F6D949fFe4C3F13d351E1B1Ab2E94');need(E.keccak256(impl)===blocksRule.blocksImplCodehash,'Launch blocks runtime differs');
    continue;
   }
   const rule=hookRegistry.find(r=>r.chainId===chainId&&eq(r.address,k.hooks)&&r.runtimeHash===hash&&r.hookDataMovesValue===false&&typeof r.review==='string'&&r.review.length>0);
   need(rule,'This hook needs a review showing hookData cannot move value');
   need(rule.policy==='QSimpleLaunch-none-v1'&&rule.maxFee===10000,'Unsupported hook admission policy');
   need(p.hookData==null||p.hookData==='0x','Reviewed pools require empty hookData');
   need(rule.poolIds?.some(id=>eq(id,poolId(k)))||autoPoolAllowed(tokenProfile,poolId(k),k.hooks,Date.now(),chainId),'Pool is outside the reviewed hook scope');
   const hook=new E.Contract(k.hooks,['function launchOf(bytes32) view returns(tuple(address token,int24 startTick,int24 targetTick,uint24 fee,bool tokenIs0,bool bonded,address blocks,address creator,address payout))'],provider);
   const launch=await hook.launchOf(poolId(k));
   need(!eq(launch.token,E.ZeroAddress),'Unknown launch pool');
   need(eq(launch.blocks,E.ZeroAddress),'Launch blocks pools are not admitted');
   need(BigInt(launch.fee)<=10000n,'Launch fee exceeds the reviewed 1% cap');
  }
 }
 return [...new Set(pools.map(p=>poolId(p.key)))];
}
export function createPrepareTools({plan,provider,abis,hookRegistry=[],tokenProfile}){
 const accountAbi=abis.QPairAccount,factory=new E.Contract(plan.addresses.factory,abis.QPairFactory,provider);
 const tokenAbi=abis.QPairToken,router=new E.Contract(plan.router,['function referrerOf(address) view returns(address)'],provider);
 const rpc=(m,p)=>provider.send(m,p);
 async function base(account){await verifyRelease(plan,rpc);A(account);need(await factory.isQWalletVault(account),'Use a registered QWallet');return new E.Contract(account,accountAbi,provider);}
 const profile=async()=>typeof tokenProfile==='function'?await tokenProfile():tokenProfile;
 async function token(qToken,requireProfile=true,currentProfile){A(qToken);const q=new E.Contract(qToken,tokenAbi,provider),u=await q.underlying();need(eq(await q.vaultRegistry(),plan.addresses.factory)&&eq(await factory.tokenForUnderlying(u),qToken)&&eq(await factory.predictQToken(u),qToken),'Q-token registry or address differs');if(requireProfile)need(profileAllows(currentProfile||await profile(),u),'Underlying is outside the tested chain profile');need(await q.totalSupply()===await q.accountedBacking(),'Backing accounting differs');const t=new E.Contract(u,['function balanceOf(address) view returns(uint256)'],provider);need(await t.balanceOf(qToken)>=await q.accountedBacking(),'Backing is short');return {q,u};}
 async function window(p){const b=await provider.getBlock('latest'),after=Number(b.timestamp)-1,until=Number(p.validUntil||Number(b.timestamp)+600);need(until>b.timestamp&&until<=Number(b.timestamp)+1800,'Sign within 30 minutes');return {after,until,now:Number(b.timestamp)};}
 async function envelope(a,kind,operation,w,context,{calls,authority}={}){
  const nonce=await a.nextNonce(),values=Array.from(await a.action(kind,nonce,operation,w.after,w.until)).slice(0,14);if(kind!==1)values[3]=moduleId;
  const message=Object.fromEntries(actionFields.map((f,i)=>[f.name,typeof values[i]==='bigint'?String(values[i]):values[i]]));
  const domain={name:'QHooks QAccount',version:'4',chainId:String(plan.chainId),verifyingContract:await a.getAddress()};
  let types={QAccountAction:actionFields},primaryType='QAccountAction';
  if(calls){primaryType='QAccountExecute';types={QAccountExecute:[...actionFields.slice(0,11),{name:'calls',type:'Call[]'},...actionFields.slice(11)],Call:[{name:'target',type:'address'},{name:'value',type:'uint256'},{name:'data',type:'bytes'}]};message.calls=calls;}
  const typedData={domain,types,primaryType,message};const digest=calls?await a.executeDigest(values,calls):await a.walletDigest(values);
  need(E.TypedDataEncoder.hash(domain,types,message)===digest,'Typed signing digest differs');
  const pqMessage=abi.encode(actionTypes,values),scheme=Number(values[6]),ctx=E.hexlify(E.toUtf8Bytes(context));
  return {typedData,walletDigest:digest,pq:{scheme,context:ctx,message:pqMessage,signingMessage:scheme===2?E.keccak256(abi.encode(['string','bytes','bytes'],['QHOOKS/QACCOUNT/LEANSPHINCS/4',ctx,pqMessage])):pqMessage},proof:{nonce:String(nonce),validAfter:w.after,validUntil:w.until},authority};
 }
 const result=(account,method,args,signing,summary)=>({schema:'qpairs-prepare-1',chainId:plan.chainId,account,method,args,signing,summary,transaction:null});
 async function execute(p,calls,summary){const a=await base(p.account),w=await window(p),op=await a.callsHash(calls);return result(p.account,'execute',[calls],await envelope(a,1,op,w,'QHOOKS/QACCOUNT/ACTION/4',{calls}),summary);}
 async function referrer(account,requested,current){const recorded=await router.referrerOf(account);if(current!=null){need(requested==null||eq(requested,current),'Widen preserves the current session referrer');need(eq(recorded,E.ZeroAddress)||eq(recorded,current),'Router referrer and session referrer differ; review a new session');return current;}if(!eq(recorded,E.ZeroAddress)){need(requested==null||eq(requested,recorded),'Keep the router’s current referrer');return recorded;}return A(requested||E.ZeroAddress);}
 return {
  async prepareWrap(p){await base(p.account);const {q,u}=await token(p.qToken),n=amount(p.amount);return execute(p,[{target:u,value:'0',data:new E.Interface(['function approve(address,uint256)']).encodeFunctionData('approve',[p.qToken,0])},{target:u,value:'0',data:new E.Interface(['function approve(address,uint256)']).encodeFunctionData('approve',[p.qToken,n])},{target:p.qToken,value:'0',data:q.interface.encodeFunctionData('wrap',[n,p.account])},{target:u,value:'0',data:new E.Interface(['function approve(address,uint256)']).encodeFunctionData('approve',[p.qToken,0])}],`Wrap ${n} raw units into your QWallet. Both keys approve.`);},
  async prepareUnwrap(p){await base(p.account);const {q}=await token(p.qToken,false),n=amount(p.amount);need(await q.balanceOf(p.account)>=n,'Not enough q-tokens');const prepared=await execute(p,[{target:p.qToken,value:'0',data:q.interface.encodeFunctionData('unwrap',[n,A(p.recipient||p.account)])}],`Unwrap ${n} raw units. Both keys approve.`);await guardQuantumWithdrawal({publicKey:prepared.signing.typedData.message.publicKey,scheme:prepared.signing.pq.scheme===2?'leanSPHINCS':'SLH-DSA-SHA2-128s'});return prepared;},
  async prepareSession(p){
   const a=await base(p.account);need(eq(await a.QPAIR_MODULE(),moduleId),'Create a QPair-capable QWallet for sessions');
   const w=await window(p),widen=p.mode==='widen',s=await a.sessions(p.sessionId);need(widen?s.exists&&!s.revoked:!s.exists,'Session state differs');
   const currentProfile=await profile(),ids=await admitPools(p.pools,provider,hookRegistry,plan.chainId,currentProfile);const ref=await referrer(p.account,p.referrer,widen?await a.sessionReferrer(p.sessionId):null);
   const expiry=Number(p.expiry);need(expiry>w.now&&(!widen||expiry>=Number(s.expiry)),'Expiry must extend the session');
   need(p.assets?.length>0&&p.assets.length<=8&&p.assets.length===p.perTradeCaps.length&&p.assets.length===p.perDayCaps.length,'Provide matching asset caps');
   const assets=p.assets.map(A),caps=p.perTradeCaps.map(amount),days=p.perDayCaps.map(amount);need(new Set(assets.map(x=>x.toLowerCase())).size===assets.length,'Duplicate assets');need(caps.every((n,i)=>n<=days[i]),'Per-trade cap exceeds daily cap');
   const qTokens=[...new Set(p.qTokens||[])];need(qTokens.length>0,'Choose q-tokens');for(const q of qTokens)await token(q,true,currentProfile);
   const targets=[p.account,...qTokens,plan.router,plan.manager];need(targets.length<=8,'Too many targets');
   const grant={poolIds:ids,referrer:ref};let args,op;
   if(widen){args=[p.sessionId,targets,assets,caps,days,expiry,grant];op=E.keccak256(abi.encode(['string','bytes32','uint64','address[]','address[]','uint128[]','uint128[]','uint64','tuple(bytes32[] poolIds,address referrer)'],['QPAIR_WIDEN_SESSION_V1',p.sessionId,s.epoch,targets,assets,caps,days,expiry,grant]));}
   else{need([1,2].includes(Number(p.scheme))&&E.isHexString(p.sessionKey,32)&&p.sessionKey!==E.ZeroHash,'Session public key required');args=[p.sessionId,p.scheme,p.sessionKey,targets,assets,caps,days,expiry,grant];op=E.keccak256(abi.encode(['string','bytes32','uint8','bytes32','address[]','address[]','uint128[]','uint128[]','uint64','tuple(bytes32[] poolIds,address referrer)'],['QPAIR_OPEN_SESSION_V1',...args]));}
   return {...result(p.account,widen?'widenSession':'openSession',args,await envelope(a,widen?21:20,op,w,'QHOOKS/QPAIR/SESSION/ACTION/1'),{sessionKey:widen?s.publicKey:p.sessionKey,sessionScheme:widen?Number(s.scheme):Number(p.scheme),poolKeys:p.pools.map(p=>p.key),poolIds:ids,referrer:ref,expiry,notice:'Session key can spend within these caps on approved pools until expiry or revocation. UTC midnight resets daily caps; up to twice a daily cap can move around midnight.'}),reviewEpoch:String(s.epoch)};
  },
  async prepareTrade(p){
   const a=await base(p.account),s=await a.sessions(p.sessionId),w=await window(p);need(s.exists&&!s.revoked&&Number(s.expiry)>w.now,'Session ended');
   const t={...p.trade,router:plan.router,manager:plan.manager,hops:p.trade.hops?.map(h=>({...h,hookData:h.hookData??'0x'}))};need(t.hops?.every(h=>h.hookData==='0x'),'Prepared trades require empty hookData');const currentProfile=await profile(),{q}=await token(t.qToken,true,currentProfile);amount(t.amountIn);amount(t.minOut);need(t.hops?.length>0,'Pool route required');
   const ids=await admitPools(t.hops,provider,hookRegistry,plan.chainId,currentProfile);for(const id of ids)need(await a.allowedPool(p.sessionId,id),'Pool is outside this session');
   t.referrer=await a.sessionReferrer(p.sessionId);await referrer(p.account,t.referrer);
   need(Number(t.deadline)>w.now&&Number(t.deadline)<=Number(s.expiry),'Trade deadline must be inside the session');
   const callData=a.interface.encodeFunctionData('executePairTrade',[t]);
   const details=a.interface.decodeFunctionResult('sessionCallDetails',await provider.call({from:p.account,to:p.account,data:a.interface.encodeFunctionData('sessionCallDetails',[callData])})),limits=await a.assetLimits(p.sessionId,details[0]);const spent=BigInt(limits[3])===BigInt(Math.floor(w.now/86400))?limits[2]:0n;
   need(limits[4]&&details[1]<=limits[0]&&spent+details[1]<=limits[1],'Session cap exceeded');
   const trade={sessionId:p.sessionId,epoch:s.epoch,nonce:s.nextTradeNonce,target:p.account,callData,expiry:Math.min(Number(t.deadline),Number(s.expiry)),value:eq(details[0],E.ZeroAddress)?details[1]:0n};
   const digest=await a.sessionIntentHash(trade),ctx=E.hexlify(E.toUtf8Bytes('QHOOKS/QPAIR/SESSION/TRADE/1')),message=abi.encode(['bytes32'],[digest]);
   return result(p.account,'executeSession',[trade],{pq:{scheme:Number(s.scheme),context:ctx,message,signingMessage:Number(s.scheme)===2?E.keccak256(abi.encode(['string','bytes','bytes'],['QHOOKS/QACCOUNT/LEANSPHINCS/4',ctx,message])):message}},{amountIn:t.amountIn,minOut:t.minOut,referrer:t.referrer,poolIds:ids});
  },
  async prepareRevoke(p){const a=await base(p.account),s=await a.sessions(p.sessionId),w=await window(p);need(s.exists&&!s.revoked,'Session already ended');const authority=Number(p.authority||0);need(authority===0||authority===1,'Use either current owner key');const nonce=await a.nextNonce(),epoch=await a.authEpoch();const op=E.keccak256(abi.encode(['string','bytes32','uint64','uint256','uint256','uint64','uint64','uint8'],['QPAIR_REVOKE_SESSION_V1',p.sessionId,s.epoch,nonce,epoch,w.after,w.until,authority]));return result(p.account,'revokeSession',[p.sessionId],await envelope(a,22,op,w,'QHOOKS/QPAIR/SESSION/REVOKE/1',{authority}),'Revoke this session with either owner key.');},
  async finalize(prepared,proof,from){
   need(prepared.chainId===plan.chainId,'Wrong prepared chain');await base(prepared.account);
   const args=[...prepared.args],sign=prepared.signing;
   if(prepared.method==='executeSession')args.push(proof.pq);
   else if(prepared.method==='revokeSession')args.push({...sign.proof,authority:sign.authority,signature:sign.authority===0?proof.wallet:proof.pq});
   else args.push({...sign.proof,wallet:proof.wallet,pq:proof.pq});
   const tx={from:A(from),to:prepared.account,data:new E.Interface(accountAbi).encodeFunctionData(prepared.method,args),value:'0x0',chainId:E.toQuantity(plan.chainId)};
   await provider.call(tx);const gas=await provider.estimateGas(tx);return {...tx,gas:E.toQuantity(gas*13n/10n)};
  }
 };
}

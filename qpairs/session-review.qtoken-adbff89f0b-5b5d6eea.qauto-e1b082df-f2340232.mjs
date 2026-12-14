// Runs on the second-key device. Never accept a supplied operationHash as the operation.
import * as E from '../vendor/ethers.mjs';
import {poolId,admitPools} from './prepare-core.qtoken-adbff89f0b-1ee50b5f.qauto-e1b082df-7ee17647.mjs';
import {inspectDecodedAction} from './request-review.qtoken-adbff89f0b-b2de31ef.qauto-e1b082df-a24959f3.mjs';
import {verifyRelease} from './signing-core.mjs';
import {profileAllows} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
const abi=E.AbiCoder.defaultAbiCoder(),need=(v,m)=>{if(!v)throw Error(m);},eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
const fields=['uint256 schemaVersion','uint256 chainId','address account','bytes32 moduleId','uint256 actionType','address owner','uint256 scheme','bytes32 publicKey','bytes32 policyHash','uint256 authEpoch','uint256 nonce','bytes32 operationHash','uint64 validAfter','uint64 validUntil'].map(s=>{const[type,name]=s.split(' ');return{type,name};});
const openTypes=['string','bytes32','uint8','bytes32','address[]','address[]','uint128[]','uint128[]','uint64','tuple(bytes32[] poolIds,address referrer)'];
export function sessionOperation(request,sessionEpoch){
 need(request?.schema==='qpairs-prepare-1'&&['openSession','widenSession'].includes(request.method),'A decoded session request is required');
 const widen=request.method==='widenSession',args=request.args;need(Array.isArray(args)&&args.length===(widen?7:9),'Invalid session arguments');
 if(widen){need(sessionEpoch!=null,'Independently read the current session epoch');return E.keccak256(abi.encode(['string','bytes32','uint64',...openTypes.slice(4)],['QPAIR_WIDEN_SESSION_V1',args[0],sessionEpoch,...args.slice(1)]));}
 return E.keccak256(abi.encode(openTypes,['QPAIR_OPEN_SESSION_V1',...args]));
}
export function decodeSessionRequest(request,{expectedAction,sessionEpoch,now=Math.floor(Date.now()/1000)}={}){
 const op=sessionOperation(request,sessionEpoch),widen=request.method==='widenSession',a=request.args,offset=widen?1:3;
 const [targets,assets,perTrade,perDay,expiry,grant]=a.slice(offset),sign=request.signing,t=sign?.typedData,m=t?.message;
 need(expectedAction&&m,'Read the account action independently before approving');
 const expected=Array.isArray(expectedAction)?Object.fromEntries(fields.map((f,i)=>[f.name,expectedAction[i]])):expectedAction;
 need(eq(m.operationHash,op)&&eq(expected.operationHash,op),'Session arguments differ from operationHash');
 for(const f of fields)need(eq(m[f.name],expected[f.name]),'Account action differs: '+f.name);
 need(Number(m.schemaVersion)===4&&Number(m.chainId)===Number(request.chainId)&&eq(m.account,request.account)&&Number(m.actionType)===(widen?21:20),'Wrong account, chain or action');
 need(eq(m.moduleId,E.zeroPadBytes(E.toUtf8Bytes('QHOOKS/QPAIR/SESSION/1'),32)),'Wrong session module');
 need(Number(m.validAfter)<=now&&Number(m.validUntil)>now&&Number(m.validUntil)<=now+1800&&Number(expiry)>now,'Session or approval has expired');
 need(targets.length>0&&assets.length>0&&assets.length===perTrade.length&&assets.length===perDay.length&&perTrade.every((n,i)=>BigInt(n)>0n&&BigInt(n)<=BigInt(perDay[i])),'Invalid session caps');
 const keys=request.summary?.poolKeys;need(Array.isArray(keys)&&keys.length>0,'Pool keys are required for review');const ids=[...new Set(keys.map(poolId))];need(ids.length===grant.poolIds.length&&ids.every((id,i)=>eq(id,grant.poolIds[i])),'Pool keys differ from grant');
 const domain={name:'QHooks QAccount',version:'4',chainId:String(request.chainId),verifyingContract:request.account},types={QAccountAction:fields};
 need(t.primaryType==='QAccountAction'&&JSON.stringify(t.types)===JSON.stringify(types),'Wrong signing schema');
 need(t.domain.name===domain.name&&t.domain.version===domain.version&&eq(t.domain.verifyingContract,domain.verifyingContract)&&BigInt(t.domain.chainId)===BigInt(domain.chainId),'Wrong signing domain');
 const digest=E.TypedDataEncoder.hash(domain,types,m),message=abi.encode(fields.map(f=>f.type),fields.map(f=>m[f.name]));
 const context=E.hexlify(E.toUtf8Bytes('QHOOKS/QPAIR/SESSION/ACTION/1')),scheme=Number(m.scheme);
 need([1,2].includes(scheme)&&Number(sign.pq?.scheme)===scheme,'Wrong owner key scheme');
 const signingMessage=scheme===2?E.keccak256(abi.encode(['string','bytes','bytes'],['QHOOKS/QACCOUNT/LEANSPHINCS/4',context,message])):message;
 need(eq(sign.walletDigest,digest)&&eq(sign.pq.message,message)&&eq(sign.pq.context,context)&&eq(sign.pq.signingMessage,signingMessage),'Signing bytes differ from decoded action');
 need(eq(sign.proof.nonce,m.nonce)&&eq(sign.proof.validAfter,m.validAfter)&&eq(sign.proof.validUntil,m.validUntil),'Submission proof differs');
 return {operationHash:op,message,signingMessage,context,scheme,publicKey:m.publicKey,summary:{action:request.method,chain:request.chainId,account:request.account,sessionId:a[0],sessionKey:widen?(request.summary.sessionKey||'Unchanged (verified on device)'):a[2],sessionScheme:widen?(request.summary.sessionScheme||'Unchanged'):a[1],targets,caps:assets.map((asset,i)=>({asset,perTradeRaw:String(perTrade[i]),perUTCDayRaw:String(perDay[i])})),poolKeys:keys,poolIds:ids,referrer:grant.referrer,expiryUTC:new Date(Number(expiry)*1000).toISOString(),approvalUntilUTC:new Date(Number(m.validUntil)*1000).toISOString(),notice:'Raw token units. Daily caps reset at UTC midnight. Revoke the session to stop its key.'}};
}
export const HOOK_REGISTRY_SHA256='f6aeffe2ad76a775c4bc9e28028db28f9ce75445e73b7cf5c20c846059f899c5';
export async function reviewedHooks(raw){const bytes=new TextEncoder().encode(raw),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');need(hash===HOOK_REGISTRY_SHA256,'Hook registry differs from the reviewed release');const registry=JSON.parse(raw);need(Array.isArray(registry),'Hook registry unavailable');return registry;}
export async function labelSessionPolicy(summary,{plan,provider,abis,hookRegistryRaw,tokenProfile}){
 const currentProfile=typeof tokenProfile==='function'?await tokenProfile():tokenProfile,registry=await reviewedHooks(hookRegistryRaw),factory=new E.Contract(plan.addresses.factory,abis.QPairFactory,provider);
 await admitPools(summary.poolKeys.map(key=>({key})),provider,registry,plan.chainId,currentProfile);
 const metaCache=new Map();async function metadata(asset){if(eq(asset,E.ZeroAddress))return {symbol:plan.nativeSymbol,decimals:18};if(metaCache.has(asset.toLowerCase()))return metaCache.get(asset.toLowerCase());const token=new E.Contract(asset,['function symbol() view returns(string)','function decimals() view returns(uint8)'],provider),symbol=await token.symbol(),decimals=Number(await token.decimals());need(typeof symbol==='string'&&/^[ -~]{1,32}$/.test(symbol)&&Number.isInteger(decimals)&&decimals>=0&&decimals<=36,'Token metadata cannot be reviewed');const meta={symbol,decimals};metaCache.set(asset.toLowerCase(),meta);return meta;}
 const targetDetails=[];for(const target of summary.targets){let label;if(eq(target,summary.account))label='QWallet';else if(eq(target,plan.router))label='QHooks router';else if(eq(target,plan.manager))label='PoolManager';else{try{const q=new E.Contract(target,abis.QPairToken,provider),underlying=await q.underlying();need(profileAllows(currentProfile,underlying)&&eq(await q.vaultRegistry(),plan.addresses.factory)&&eq(await factory.tokenForUnderlying(underlying),target)&&eq(await factory.predictQToken(underlying),target),'Not a factory-registered q-token');const meta=await metadata(target),base=await metadata(underlying);const resolved={...meta,symbol:'q'+base.symbol,underlying,underlyingSymbol:base.symbol};metaCache.set(target.toLowerCase(),resolved);label=resolved.symbol;}catch{throw Error('Unrecognized session target: '+target);}}targetDetails.push({address:target,label});}
 const caps=[];for(const cap of summary.caps){const meta=await metadata(cap.asset);caps.push({...cap,...meta,perTrade:E.formatUnits(cap.perTradeRaw,meta.decimals),perUTCDay:E.formatUnits(cap.perUTCDayRaw,meta.decimals)});}
 const poolDetails=summary.poolKeys.map(key=>({...key,hookLabel:eq(key.hooks,E.ZeroAddress)?'No hook':'Reviewed hook · '+registry.find(r=>r.chainId===plan.chainId&&eq(r.address,key.hooks)).review}));
 return {...summary,targetDetails,caps,poolDetails,notice:'Amounts use on-chain token decimals; raw amounts are also shown. Daily caps reset at UTC midnight. Revoke the session to stop its key.'};
}
async function inspectGrantRequest(request,{plan,provider,abis,hookRegistryRaw,tokenProfile}){
 await verifyRelease(plan,(m,p)=>provider.send(m,p));need(Number(request.chainId)===plan.chainId,'Wrong independently selected chain');
 const factory=new E.Contract(plan.addresses.factory,abis.QPairFactory,provider);need(await factory.isQWalletVault(request.account),'Unregistered QPair account');
 const account=new E.Contract(request.account,abis.QPairAccount,provider),state=await account.sessions(request.args[0]),widen=request.method==='widenSession';
 need(widen?state.exists&&!state.revoked:!state.exists,'Session state changed');
 const op=sessionOperation(request,state.epoch),proof=request.signing.proof,expectedAction=Array.from(await account.action(widen?21:20,proof.nonce,op,proof.validAfter,proof.validUntil)).slice(0,14);
 expectedAction[3]=E.zeroPadBytes(E.toUtf8Bytes('QHOOKS/QPAIR/SESSION/1'),32);
 need(BigInt(proof.nonce)===await account.nextNonce(),'Signing nonce changed');
 const decoded=decodeSessionRequest(request,{expectedAction,sessionEpoch:state.epoch,now:Number((await provider.getBlock('latest')).timestamp)});
 if(widen){decoded.summary.sessionKey=state.publicKey;decoded.summary.sessionScheme=String(state.scheme);}
 decoded.summary=await labelSessionPolicy(decoded.summary,{plan,provider,abis,hookRegistryRaw,tokenProfile});
 return decoded;
}
// Dispatch only known, independently decoded actions. Unknown methods fail closed.
export async function inspectSessionRequest(request,options){
 if(['openSession','widenSession'].includes(request?.method))return inspectGrantRequest(request,options);
 const {plan,provider,abis,hookRegistryRaw}=options;
 await verifyRelease(plan,(m,p)=>provider.send(m,p));need(Number(request?.chainId)===plan.chainId,'Wrong independently selected chain');
 need(await new E.Contract(plan.addresses.factory,abis.QPairFactory,provider).isQWalletVault(request.account),'Unregistered QPair account');
 return inspectDecodedAction(request,{...options,registry:await reviewedHooks(hookRegistryRaw)});
}
// A signer adapter receives only locally reconstructed bytes after an explicit decoded review.
export async function approveSessionRequest(request,{plan,provider,abis,hookRegistryRaw,tokenProfile,signer,confirm}){
 const reviewed=await inspectSessionRequest(request,{plan,provider,abis,hookRegistryRaw,tokenProfile});
 need(eq(signer.publicKey,reviewed.publicKey)&&Number(signer.scheme)===reviewed.scheme,'This is not the account owner’s second key');
 need(await confirm(structuredClone(reviewed.summary)),'Approval cancelled');
 // Re-read state after review to refuse stale nonces/expiry/epoch.
 const current=await inspectSessionRequest(request,{plan,provider,abis,hookRegistryRaw,tokenProfile});
 need(current.operationHash===reviewed.operationHash&&current.signingMessage===reviewed.signingMessage&&JSON.stringify(current.summary)===JSON.stringify(reviewed.summary),'Session changed during review');
 return {pq:await signer.sign({message:current.message,signingMessage:current.signingMessage,context:current.context}),operationHash:current.operationHash};
}

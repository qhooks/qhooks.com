import {verifyRecipientSafe,requireMonadGo,MONAD_TEAM_SAFE} from './safe-gate.mjs';
import {keccak256,getCreate2Address,dataSlice,toQuantity,Interface} from '../vendor/ethers.mjs';
const need=(v,m)=>{if(!v)throw Error(m);};
const eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
const clone=x=>structuredClone(x);
export const FIXED_DEPLOYMENTS=Object.freeze({"library": ["0xB1ECEd5FDC562F475518f6c09affaa73ec72Ac16", "0x3377b61314a642a5fca683bba537d8da64ad7987e814f6e8a399fcf11fe9857e"], "slh": ["0xd116c5AbbFE45765acCB13Db4aFb82AAEd3e78B0", "0x2f3a78721ba87c1c5f26a0f66983916cb77374a291e0d60d8d099f124f97183d"], "lean": ["0xE598F3b676853631817B05086C3c29ed3dB9692c", "0x4f18571943eac5c7b1e3c9b0772bc1ad412b89af3ff9b9712319f5280b63b9a2"], "qwalletFactory": ["0xf2B3EE1566aEEE4fC48B70c67058A38E7b6c268C", "0xd65c1ddf7f0e8c7e2327f25ac7453648eaeec2b251ff5ff1b7757f191b6362e3"], "factory": ["0x7BDd4731BF0B3C150Ac369215dcDB7118a4e1Aa1", "0xa8005621f49eef9e5b4db5cebd28dd3b72960ea8b9e967b2743cb62b090ba5f7"]});
export function validatePlan(plan){
 need(plan?.schema==='qpairs-release-plan-1'&&Number.isSafeInteger(plan.chainId)&&plan.steps.length>=5,'Plan unavailable');
 need(plan.baseSeal==='cb0718cc4e5c5c505b5cfa4f90b88fc176fdc26a79575c7b4ad84b20b4e406ec','Wrong R2 seal');
 need(plan.libraryPin.address.toLowerCase()==='0xb1eced5fdc562f475518f6c09affaa73ec72ac16'&&plan.libraryPin.runtimeKeccak256==='0x3377b61314a642a5fca683bba537d8da64ad7987e814f6e8a399fcf11fe9857e','Wrong fixed library');
 need(plan.libraryPin.deployer.toLowerCase()==='0x4e59b44847b379578588920ca78fbf26c0b4956c','Wrong deployer');
 if(plan.chainId===143){need(eq(plan.recipient,MONAD_TEAM_SAFE)&&eq(plan.safePrerequisite?.recipient,MONAD_TEAM_SAFE),'Wrong Monad recipient');need(plan.safePrerequisite?.proxyRuntimeHash&&plan.safePrerequisite?.singletonRuntimeHash,'Monad Safe code pins required');const router=plan.steps.find(s=>s.id==='router');need(router&&router.constructorArgs.length===1&&eq(router.constructorArgs[0],MONAD_TEAM_SAFE),'Monad router recipient differs');}
 for(const [id,[address,hash]] of Object.entries(FIXED_DEPLOYMENTS)){const step=plan.steps.find(s=>s.id===id);need(step&&eq(step.address,address)&&step.runtimeHash===hash&&eq(plan.addresses?.[id],address),'Wrong fixed '+id);}
 const ids=new Set();
 for(const s of plan.steps){
  need(!ids.has(s.id)&&s.requires.join() === [...ids].join(),'Invalid step order');
  need(eq(s.transaction.to,plan.libraryPin.deployer)&&s.transaction.value==='0x0','Invalid deployment transaction');
  need(eq(dataSlice(s.transaction.data,0,32),s.salt)&&eq(keccak256(dataSlice(s.transaction.data,32)),s.initcodeHash),'Calldata differs from plan');
  need(eq(getCreate2Address(s.transaction.to,s.salt,s.initcodeHash),s.address),'CREATE2 address differs');ids.add(s.id);
 }
 const lib=plan.steps.find(s=>s.id==='library');need(eq(lib.address,plan.libraryPin.address)&&lib.runtimeHash===plan.libraryPin.runtimeKeccak256&&lib.salt===plan.libraryPin.salt,'Library pin differs');
 return true;
}
export async function verifyRelease(plan,rpc,{allowMissing=false}={}){
 validatePlan(plan);need(BigInt(await rpc('eth_chainId',[]))===BigInt(plan.chainId),'Wrong chain');
 const code=async(a,h,optional=false)=>{const c=await rpc('eth_getCode',[a,'latest']);if(c==='0x'&&allowMissing&&optional)return false;need(c!=='0x'&&keccak256(c)===h,`Code differs at ${a}`);return true;};
 if(plan.chainId===143)await verifyRecipientSafe(plan.safePrerequisite,rpc);
 await code(plan.libraryPin.deployer,plan.snapshot.deployerHash);
 await code(plan.manager,plan.snapshot.managerHash);
 // Monad's router is a deployment step and is allowed to be absent before signing.
 if(!plan.steps.some(s=>eq(s.address,plan.router)))await code(plan.router,plan.snapshot.routerHash);
 let first=null;
 for(const s of plan.steps){const deployed=await code(s.address,s.runtimeHash,true);if(!deployed&&!first)first=s;need(!deployed||!first,'A later step exists before its prerequisites');}
 if(!first){
  for(const c of plan.checks){if(c.runtimeHash)await code(c.address,c.runtimeHash);else need(eq(await rpc('eth_call',[{to:c.to,data:c.data},'latest']),c.expect),`Pin differs: ${c.label}`);}
  await code(plan.router,plan.snapshot.routerHash);
 }
 return {complete:!first,next:first?.id||null};
}
export function createSigningController({plan,provider,owner,save=()=>{},clock=Date.now}){
 validatePlan(plan);plan=clone(plan);let revision=0,quote=null,busy=false,pending=null;
 const request=(m,p=[])=>provider.request({method:m,params:p});
 const invalidate=()=>{revision++;quote=null;};
 for(const e of ['chainChanged','accountsChanged','disconnect'])provider.on?.(e,invalidate);
 async function identity(r){const [chain,accounts]=await Promise.all([request('eth_chainId'),request('eth_accounts')]);need(revision===r&&BigInt(chain)===BigInt(plan.chainId)&&eq(accounts?.[0],owner),'Wallet or chain changed. Connect again.');}
 async function reconcile(hash){
  const r=revision;await identity(r);
  const receipt=await request('eth_getTransactionReceipt',[hash]);need(receipt,'Transaction is pending. Check again with the same hash.');
  const tx=await request('eth_getTransactionByHash',[hash]);
  const s=pending?.step||plan.steps.find(s=>eq(tx?.to,s.transaction.to)&&eq(tx?.input,s.transaction.data));need(s&&tx,'Transaction differs from this plan');
  need(eq(tx.hash,hash)&&eq(receipt.transactionHash,hash)&&eq(tx.from,owner)&&eq(receipt.from,owner)&&eq(tx.to,s.transaction.to)&&eq(receipt.to,s.transaction.to)&&eq(tx.input,s.transaction.data)&&BigInt(tx.value)===0n&&BigInt(tx.chainId)===BigInt(plan.chainId)&&eq(tx.blockHash,receipt.blockHash)&&tx.blockNumber===receipt.blockNumber,'Mined transaction differs from the reviewed step');
  need(BigInt(receipt.status)===1n,'Transaction reverted. Check the chain before retrying.');
  const block=await request('eth_getBlockByNumber',[receipt.blockNumber,false]);need(eq(block?.hash,receipt.blockHash),'Receipt block changed. Check again.');
  const code=await request('eth_getCode',[s.address,'latest']);need(code!=='0x'&&keccak256(code)===s.runtimeHash,'Deployed code differs');
  await identity(r);pending=null;quote=null;await save({chainId:plan.chainId,owner,status:'confirmed',hash,step:s.id});return verifyRelease(plan,request,{allowMissing:true});
 }
 return {
  async inspect(){return verifyRelease(plan,request,{allowMissing:true});},
  async quote(){requireMonadGo(plan);need(!busy&&!pending,'Resolve the previous transaction first');const r=revision;await identity(r);const state=await verifyRelease(plan,request,{allowMissing:true});need(!state.complete,'All steps already verified');const step=plan.steps.find(s=>s.id===state.next);const transaction={...step.transaction,from:owner,chainId:toQuantity(plan.chainId)};
   await request('eth_call',[transaction,'latest']);const gas=BigInt(await request('eth_estimateGas',[transaction]))*13n/10n,gasPrice=BigInt(await request('eth_gasPrice'));need(gas>0n&&gasPrice>0n,'No gas quote');transaction.gas=toQuantity(gas);transaction.gasPrice=toQuantity(gasPrice);
   const balance=BigInt(await request('eth_getBalance',[owner,'latest']));need(balance>=gas*gasPrice,'Add gas to this wallet first');await identity(r);quote={step,transaction,costWei:String(gas*gasPrice),created:clock(),revision:r};return clone(quote);},
  async sign(){requireMonadGo(plan);need(!busy&&quote&&clock()-quote.created<60000,'Review a fresh cost before signing');busy=true;const q=quote;quote=null;
   try{await identity(q.revision);const state=await verifyRelease(plan,request,{allowMissing:true});need(state.next===q.step.id,'Deployment state changed. Review again');await identity(q.revision);
    pending={step:q.step};await save({chainId:plan.chainId,owner,step:q.step.id,status:'submitting',hash:null});
    await identity(q.revision);
    if(plan.chainId===143)await verifyRecipientSafe(plan.safePrerequisite,request);
    await identity(q.revision);
    let hash;try{hash=await request('eth_sendTransaction',[q.transaction]);}catch(e){if(Number(e.code)===4001){pending=null;await save({chainId:plan.chainId,owner,status:'rejected',hash:null});}throw e;}
    need(/^0x[0-9a-f]{64}$/i.test(hash),'Wallet returned no transaction hash. Recover it from your wallet.');pending.hash=hash;await save({chainId:plan.chainId,owner,step:q.step.id,status:'submitted',hash});return hash;
   }finally{busy=false;}
  },reconcile,dispose(){invalidate();for(const e of ['chainChanged','accountsChanged','disconnect'])provider.removeListener?.(e,invalidate);}
 };
}

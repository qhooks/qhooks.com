import {readNativeBudget,requireBudget} from './qx-gas-reserve-reader.ink-7af516aa-6520a50b44e4.mjs';
// Shared callable seam. The actual Studio workspace and its guarded public steps
// remain the default engine; Create never automates or clones Studio DOM controls.
import {plan,engineFor,SIMPLE_LAUNCH,launchError} from './qx-create-plan.round2-7a73cc28dc1d.admit-4cca3b8e-f48c814a.ink-7af516aa-73a4df6d460e.locks2-298eec6840.mjs';
export {plan,engineFor,SIMPLE_LAUNCH};
export async function loadStudioClient() {
 const client=Object.assign({createRegistryWorkspace},...await Promise.all([
  import('./full-launch/packages/multichain-launch/l129-workspace-public-r2.collectany-481DB063.round2-9cd924efc0e9.admit-4cca3b8e-b7724f0b.ink-7af516aa-abf01c88145d.locks2-e8f2116587.mjs'),
  import('./full-launch/packages/multichain-launch/workspace-fields.collectany-7C24E7AF.round2-5fc1b9fdb1f1.admit-4cca3b8e-88ff6ff2.ink-7af516aa-308c446dbbd5.locks2-2dfff52074.mjs'),
  import('./full-launch/packages/multichain-launch/guided-management.ink-7af516aa-d06b70e57a9f.mjs'),
  import('./full-launch/packages/multichain-launch/dependencies.ink-7af516aa-d4f783a773b5.locks2-91f2a34e03.mjs'),
  import('./full-launch/packages/multichain-launch/actions/signer.ink-7af516aa-5f59bf6caed8.mjs'),
  import('./full-launch/packages/multichain-launch/l129-remembered-session.mjs'),
  import('./full-launch/packages/crosschain/decimal-amount.mjs')
 ]));
 return guardStudioClient(client);
}
// Studio's own Send button uses this client factory, including its internal submit.
// Defer fee acceptance until the reserve read passes; keep the reviewed object unchanged.
export function guardStudioClient(client,{readBudget=readNativeBudget}={}) {
 return {...client,createLaunchWorkspace:async options=>{
  const workspace=await client.createLaunchWorkspace(options);let accepted=null;
  return {...workspace,acceptFees:review=>{accepted=review;},submit:async review=>{
   if(!review||review!==accepted)throw Error('Refreshing');
   accepted=null;
   return submitStudioReview(workspace,review,{provider:options.provider,readBudget});
  }};
 }};
}
// Reuse the same orchestration core and production services with the registry's
// default quote. An expert Studio's saved stock-pair choice stays untouched.
export async function createRegistryWorkspace(options) {
 const [standard,arc,{createLaunchDependencies},{createTokenDeployment},{createLaunchDeployment},{createConnectedLaunchAction}]=await Promise.all([
  import('./full-launch/packages/multichain-launch/l129-workspace-complete-core-r2.collectany-56FB56C8.round2-c3f404ec98d8.admit-4cca3b8e-16931109.ink-7af516aa-db74e27cc8c0.locks2-f7f7f9d460.mjs'),
  import('./full-launch/packages/multichain-launch/l129-workspace-arc-compatible-core-r2.collectany-F0C94EDB.round2-7c895f5c2ede.admit-4cca3b8e-fbe21e3f.ink-7af516aa-7509b4c61e6f.locks2-31dfa56af5.mjs'),
  import('./full-launch/packages/multichain-launch/dependencies.ink-7af516aa-d4f783a773b5.locks2-91f2a34e03.mjs'),
  import('./full-launch/packages/token-launch/deployment.ink-7af516aa-e7451e8b4cc8.locks2-98485badba.mjs'),
  import('./full-launch/packages/multichain-launch/deployment.ink-7af516aa-bb3523a802d7.locks2-bad8a2f8c5.mjs'),
  import('./full-launch/packages/multichain-launch/actions/l129-connected-r2.ink-7af516aa-3c47a856f3d5.locks2-f3c8dd324a.mjs')
 ]);
 const services={dependencies:chainId=>createLaunchDependencies({chainId,policyText:options.policyText}),token:createTokenDeployment,deployment:createLaunchDeployment,action:args=>createConnectedLaunchAction({...args,policyText:options.policyText})};
 return (options.chainId==='5042'?arc:standard).createLaunchWorkspaceCore({...options,services});
}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const activeStage=s=>Object.values(s.deployments||{}).findLast(d=>d.stage===s.current)?.stages?.at(-1)||s.action?.stage;
// Check the exact immutable fee review before consent can reach the workspace sender.
export async function submitStudioReview(workspace,review,{provider,fetchImpl,readBudget=readNativeBudget,check=async()=>{}}={}) {
 const snapshot=workspace.snapshot(),tx=review?.transaction;
 if(!tx)throw Error('Refreshing');
 const budget=requireBudget(await readBudget({chainId:snapshot.chainId,owner:snapshot.owner,wantWei:BigInt(tx.value||0)+BigInt(tx.gas??tx.gasLimit??0)*BigInt(tx.maxFeePerGas??tx.gasPrice??0),provider,...(fetchImpl?{fetchImpl}:{})}));
 if(budget.clamped)throw Object.assign(Error(budget.message),{code:'gas_reserve',...budget});
 await check();workspace.acceptFees(review);return workspace.submit(review);
}
export async function runStudioStep(step,ctx) {
 const workspace=await ctx.workspace();
 for(let i=0;i<100;i++) {
  await ctx.check();await workspace.reconcile();let s=workspace.snapshot();
  if(s.completed.includes(step.id))return ctx.engineResult(step.id,s);
  if(s.current!==step.id)throw Error('The engine is waiting for '+s.current+'. Resume from that step.');
  const stage=activeStage(s);
  if(stage?.status==='unknown'||stage?.status==='submitting')throw Error('This transaction may have been sent. Enter its transaction hash to recover it before retrying.');
  if(stage?.hash&&stage.status==='submitted'){await ctx.wait(stage.hash);continue;}
  if(stage?.status==='reverted'){
   if(['token','verifier','collector','blocks','controller'].includes(s.current))await workspace.retryRevertedDeployment();
   else await workspace.prepareNext();
  }else await workspace.prepareNext();
  s=workspace.snapshot();if(s.completed.includes(step.id))return ctx.engineResult(step.id,s);
  if(s.action?.action&&!s.action.approved)await workspace.approve();
  const review=await workspace.review();await ctx.check();
  // The user's one review covers this plan. The unchanged engine still checks
  // the exact fee quote, nonce, wallet, dependencies and both-key approval.
  await submitStudioReview(workspace,review,{provider:await ctx.check(),fetchImpl:ctx.fetcher,readBudget:ctx.readNativeBudget||readNativeBudget,check:ctx.check});
  s=workspace.snapshot();const tx=activeStage(s);if(tx?.hash)await ctx.wait(tx.hash);
  await pause(0);
 }
 throw Error('This launch step took too long. Retry to check its saved transaction.');
}
export async function runStep(step,ctx) {
 if(step.kind==='simple')throw Error('Simple launch placeholder: the blocks owner has not supplied an address and ABI.');
 if(step.kind==='engine')return runStudioStep(step,ctx);
 const handler=ctx.handlers[step.kind];if(!handler)throw Error('Unknown launch step: '+step.id);return handler(step,ctx);
}
export async function runSteps({steps,record,verify,execute,save,onStep=()=>{}}) {
 record.steps||={};
 for(const step of steps) {
  let prior=record.steps[step.id];
  record.current=step.id;
  try {
   if(prior?.status==='done'&&await verify(step,prior)){await onStep(step,prior);continue;}
   record.status='running';record.steps[step.id]={...prior,status:'running',error:null};await save();await onStep(step,record.steps[step.id]);
   const result=await execute(step)||{};
   record.steps[step.id]={...record.steps[step.id],...result,status:'done',error:null};await save();await onStep(step,record.steps[step.id]);
  }catch(error){record.status='stopped';record.steps[step.id]={...record.steps[step.id],status:'failed',error:launchError(error)};await save();await onStep(step,record.steps[step.id]);throw error;}
 }
 record.status='done';record.current=null;await save();return record;
}

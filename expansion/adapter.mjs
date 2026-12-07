// Pure static capture adapter. No filesystem, compiler, provider, wallet or submission access.
import {validateConfiguration,selectDefinitionMode} from './configuration-a.mjs';
import {validateBConfiguration} from './quantum-b-config.mjs';
import {EXPANSION_DEFINITIONS,EXPANSION_CATALOG,EXPANSION_CAPTURE_INDEX} from './registry.mjs';
export {EXPANSION_DEFINITIONS,EXPANSION_CATALOG,EXPANSION_CAPTURE_INDEX};
const ensure=(v,m)=>{if(!v)throw new TypeError(m);},ZERO='0x'+'0'.repeat(40),MIN_SQRT=4295128740n,MAX_SQRT=1461446703485210103287273052203988822378723970341n;
const clone=x=>structuredClone(x),own=(o,k)=>Object.hasOwn(o,k);
function plain(o){ensure(o&&typeof o==='object'&&Object.getPrototypeOf(o)===Object.prototype,'Use a plain launch configuration');for(const k of Reflect.ownKeys(o)){ensure(typeof k==='string'&&own(Object.getOwnPropertyDescriptor(o,k),'value'),'Configuration must contain ordinary fields');}}
function addr(s,nonzero=true){ensure(typeof s==='string'&&/^0x[0-9a-f]{40}$/i.test(s),'Use a complete hexadecimal address');s=s.toLowerCase();ensure(!nonzero||s!==ZERO,'Owner cannot be zero');return s;}
function decimal(v){ensure(typeof v==='string'&&/^\d+$/.test(v),'Use exact decimal strings');return BigInt(v).toString();}
function selected(capture,input){ensure(capture?.kind==='qhooks-quantum-launch-capture'&&capture.schemaVersion===1&&capture.profile==='SLH-DSA-SHA2-128s'&&capture.recoveryDays===90&&capture.expansion?.version===1,'Expansion capture identity mismatch');ensure(capture.definition&&capture.template===input.template&&capture.definition.template===input.template,'Expansion template mismatch');return selectDefinitionMode(capture.definition,input);}
function chainFor(capture,id,policies){const p=(policies??capture.chainPolicies)?.find(x=>x.chainId===id);ensure(p&&/^0x[0-9a-f]{40}$/i.test(p.poolManager)&&/^[a-f0-9]{64}$/.test(p.managerRuntimeSha256),'This chain has no verified PoolManager policy');return{...p,chainId:id,poolManager:p.poolManager.toLowerCase(),deterministicDeployer:'0x4e59b44847b379578588920ca78fbf26c0b4956c'};}
/** Flat canonical input: template/projectName/chainId/owner + exact selected fields + captureRevision. publicKey stays in local enrollment inputs. */
export function normalizeExpansionRequest(input,capture,{now=Math.floor(Date.now()/1000),chainPolicies}={}){
 plain(input);const d=selected(capture,input),names=d.fields.map(f=>f.name),allowed=['template','projectName','chainId','owner','captureRevision',...names];
 ensure(Reflect.ownKeys(input).length===allowed.length&&Reflect.ownKeys(input).every(k=>allowed.includes(k)),'Configuration fields must match this launch template exactly');
 ensure(typeof input.template==='string'&&own(EXPANSION_DEFINITIONS,input.template),'Unknown expansion template');
 ensure(typeof input.projectName==='string'&&input.projectName.trim(),'Give this launch a project name');
 const chainId=decimal(input.chainId),owner=addr(input.owner);ensure(typeof input.captureRevision==='string'&&/^[a-f0-9]{64}$/.test(input.captureRevision),'Use the pinned capture revision');
 const chain=chainFor(capture,chainId,chainPolicies),raw=Object.fromEntries(names.map(k=>[k,input[k]]));
 const sqrt=decimal(raw.sqrtPriceX96);ensure(BigInt(sqrt)>=MIN_SQRT&&BigInt(sqrt)<=MAX_SQRT,'Starting sqrt price is outside the PoolManager range');
 let c;if(capture.expansion.group==='a'){delete raw.sqrtPriceX96;c={...validateConfiguration(input.template,raw,{now}),sqrtPriceX96:sqrt};}else if(capture.expansion.group==='b')c=validateBConfiguration(input.template,raw,{now,manager:chain.poolManager});else throw new TypeError('Unknown expansion source group');
 ensure(owner!==chain.poolManager&&owner!==c.currency0&&owner!==c.currency1,'Owner must be an actual wallet, separate from the pool assets and manager');
 return Object.freeze({template:input.template,projectName:input.projectName.trim(),chainId,owner,...c,captureRevision:input.captureRevision});
}
const key={currency0:{config:'currency0'},currency1:{config:'currency1'},fee:{config:'poolFee'},tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}};
function planFor(capture,d){
 const plan=[];for(const dep of d.dependencies??[]){ensure(capture.contracts[dep.id],'Missing launch dependency '+dep.id);plan.push({id:dep.id,kind:'create2',contract:dep.id,salt:dep.id==='verifier'?{const:'verifier'}:{const:'instance'},types:clone(dep.types),args:clone(dep.args),shared:dep.id==='verifier'||dep.id==='router'||dep.id==='authenticatedRouter',label:dep.id==='verifier'?'SLH-DSA verifier':dep.id==='oracle'?'Pinned price observation adapter':'Authenticated public swap router',detail:dep.id==='oracle'?'One-time bound feed-ratio adapter; no TWAP or independent quorum.':'Uses the exact precompiled runtime selected for this launch.'});}
 plan.push({id:'controller',kind:'create2',contract:'controller',salt:{const:'instance'},types:clone(d.constructor.types),args:clone(d.constructor.args),label:capture.title+' controller',detail:'Binds this chain, pool, immutable launch envelope and verified backup key.'});
 plan.push({id:'hook',kind:'call',to:{ref:'controller'},signature:'deployHook(bytes32)',types:['bytes32'],args:[{mine:{flags:d.hook.flags,deployer:{ref:'controller'},contract:'hook',types:clone(d.hook.types),args:clone(d.hook.args)}}],creates:'hook',onlyOwner:true,label:capture.title+' hook',detail:'The enrolled owner deploys the exact callback permissions at a mined CREATE2 address.'});
 const bind=d.plan?.find(x=>x.id==='oracle-bind');if(bind)plan.push({id:'oracle-bind',kind:'call',to:clone(bind.to),signature:bind.signature,types:clone(bind.types),args:clone(bind.args),onlyOwner:true,label:'Bind the observation adapter',detail:'Pins the exact pool, then permanently clears the one-time binder.'});
 plan.push({id:'pool',kind:'initialize',key:clone(key),onlyOwner:true,label:'Initialize the pool',detail:'Only the enrolled owner may set the initial price.',sqrtPriceX96:{config:'sqrtPriceX96'}});return plan;
}
/** Returns the complete artifact body; root must apply its reviewed full-body buildHash and loader integrity checks. */
export function expansionLaunchArtifactTemplate(capture,cfg,options={}){
 const configuration=normalizeExpansionRequest(cfg,capture,options),d=selected(capture,configuration),chain=chainFor(capture,configuration.chainId,options.chainPolicies),contracts=clone(capture.contracts);
 const needed=new Set(['controller','hook',...(d.dependencies??[]).map(x=>x.id)]);for(const role of Object.keys(contracts))if(!needed.has(role))delete contracts[role];
 const checks=clone(d.checks).filter(x=>!x.when||BigInt(configuration[x.when.config])>BigInt(x.when.greaterThan)).map(x=>{delete x.when;return x;});
 return{schemaVersion:1,kind:'qhooks-lab-deploy-build',template:configuration.template,chainId:configuration.chainId,configuration,sourceInputSha256:capture.sourceInputSha256,projectInputSha256:capture.sourceInputSha256,compiler:clone(capture.compiler),compilerInput:clone(capture.compilerInput),contracts,plan:planFor(capture,d),checks,templateTitle:capture.title,profile:capture.profile,recoveryDays:capture.recoveryDays,chain,salts:clone(capture.salts),hook:clone(capture.hook),compiled:true,deployed:false,sourceCount:capture.sourceCount,buildFormat:'generic-static-v2',captureRevision:configuration.captureRevision,expansion:clone(capture.expansion),definition:clone(d)};
}

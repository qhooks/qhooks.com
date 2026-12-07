import{policyOperation,cancellationOperation,proposalState,calendarHash}from'./quantum-a/policies.mjs';
import{encodePolicySchedule,encodePolicyExecute,encodePolicyCancel,encodePolicyDiscard}from'./quantum-a/owner-codec.mjs';
import{typedGraduationAction}from'./full-launch/prototypes/pq-graduation/client/graduation-typed-data.mjs';
import{encodeGraduationAction}from'./full-launch/prototypes/pq-graduation/client/graduation-codec.mjs';
import{verifyGraduationWalletApproval}from'./full-launch/prototypes/pq-graduation/client/graduation-wallet-proof.mjs';
import{slh_dsa_sha2_128s}from'./full-launch/prototypes/qpools/client/vendor/post-quantum/slh-dsa.js';
const ensure=(ok,m)=>{if(!ok)throw new TypeError(m);},ZERO='0x'+'0'.repeat(64),context=new TextEncoder().encode('QHOOKS/QGRAD/SLH128S/1'),bytes=h=>Uint8Array.from(h.slice(2).match(/../g)||[],x=>parseInt(x,16)),hex=b=>'0x'+Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const tags={ 'trade-size-pq':31,'trading-calendar-pq':32,'oracle-guard-pq':33,'eligibility-pq':34,'liquidity-floor-pq':35,'cooldown-pq':36};
export function reviewAPolicy({template,method,state,args=[],validAfter,validUntil},{now}){
 ensure(Object.hasOwn(tags,template)&&['schedule','cancel'].includes(method),'Unknown policy management action');
 ensure(state.runtimeVerified===true&&state.linked===true,'Verify the pinned deployment before authorization');
 const before=BigInt(validAfter),until=BigInt(validUntil),time=BigInt(now),kind=tags[template];ensure(time>=0n&&time<=BigInt(Number.MAX_SAFE_INTEGER),'Read a valid target-chain clock');ensure(before<=time&&until>time&&until>before,'Review a live policy signing window');
 let op,version=0n,policy=ZERO;
 if(method==='schedule'){
  const phase=proposalState(state,{now:Number(time)});ensure(['none','expired','key-changed'].includes(phase),'Resolve the existing policy proposal first');
  ensure(BigInt(args[0])===BigInt(state.policyVersion),'Policy version changed. Review again');
  if(kind===31)ensure(BigInt(args[1])===BigInt(state.maxSpecified0)&&BigInt(args[2])===BigInt(state.maxSpecified1),'Current trade caps changed');
  else if(kind===32)ensure(calendarHash(args[1])===state.policyHash,'Current calendar changed');
  else ensure(args[1]===state.policyHash,'Current policy changed');
  const eta=BigInt(args.at(-1));ensure(eta>=time+BigInt(state.minimumNotice)&&eta<until,'Activation must honor the notice and precede the signing expiry');
  op=policyOperation(kind,state,args);version=BigInt(args[0]);policy=state.policyHash;
 }else{ensure(proposalState(state,{now:Number(time)})!=='none','No policy proposal to cancel');ensure(until-before<=900n,'Cancellation signing window is at most15minutes');op=cancellationOperation(kind,state);}
 const action={schemaVersion:1n,chainId:BigInt(state.chainId),controller:state.controller,moduleId:state.moduleId,profileId:state.profileId,accountId:state.accountId,owner:state.owner,publicKey:state.publicKey,actionType:BigInt(op.kind),authEpoch:BigInt(state.authEpoch),policyVersion:version,policyHash:policy,operationHash:op.hash,nonce:BigInt(state.nonce),validAfter:before,validUntil:until};
 return freeze({template,method,state:structuredClone(state),args:structuredClone(args),validAfter:before.toString(),validUntil:until.toString(),action,operation:op,wallet:typedGraduationAction(action),messageHex:hex(encodeGraduationAction(action))});
}
export function preflightAPolicy(reviewed,latest,{now}){const fresh=reviewAPolicy({...reviewed,state:latest},{now});ensure(fresh.messageHex===reviewed.messageHex,'Policy, keys, nonce or proposal changed. Review again');return fresh;}
export function encodeAPolicyTransaction(reviewed,{wallet,pq},latest,{now}){const p=preflightAPolicy(reviewed,latest,{now});const w=verifyGraduationWalletApproval(p.action,wallet);ensure(typeof pq==='string'&&/^0x[0-9a-f]{15712}$/i.test(pq)&&slh_dsa_sha2_128s.verify(bytes(pq),encodeGraduationAction(p.action),bytes(p.action.publicKey),{context}),'Post-quantum approval does not match this policy');const proof=[p.action.nonce,p.action.validAfter,p.action.validUntil,w,pq];return freeze({chainId:String(p.action.chainId),from:p.action.owner,to:p.action.controller,value:'0x0',data:p.method==='schedule'?encodePolicySchedule(p.template,p.args,proof):encodePolicyCancel(p.template,proof)});}
export function preparePolicyExecution({template,args,state},{now}){ensure(Object.hasOwn(tags,template)&&state.runtimeVerified===true&&state.linked===true,'Verify the deployed policy');ensure(proposalState(state,{now})==='executable','This policy is not in its execution window');const operation=policyOperation(tags[template],state,args);ensure(operation.hash===state.pendingOperation,'Saved proposal does not match the exact pending operation');return freeze({to:state.controller,value:'0x0',data:encodePolicyExecute(template,args)});}
export function preparePolicyDiscard({template,state},{now}){ensure(Object.hasOwn(tags,template)&&state.runtimeVerified===true&&state.linked===true&&['expired','key-changed'].includes(proposalState(state,{now})),'Only a stale proposal can be discarded');return freeze({to:state.controller,value:'0x0',data:encodePolicyDiscard(template)});}

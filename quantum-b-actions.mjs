// Browser-root-ready. Pure reviewed configuration/intent/calldata; no provider, storage, key access or submission.
import{abiEncode}from'./full-launch/packages/launchpad/abi-encode.mjs';
import{encodeGraduationAction}from'./full-launch/prototypes/pq-graduation/client/graduation-codec.mjs';
import{graduationWalletDigest,verifyGraduationWalletApproval}from'./full-launch/prototypes/pq-graduation/client/graduation-wallet-proof.mjs';
import{keccak_256}from'./full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
import{slh_dsa_sha2_128s}from'./full-launch/prototypes/qpools/client/vendor/post-quantum/slh-dsa.js';
const text=new TextEncoder(),hex=b=>'0x'+Array.from(b,x=>x.toString(16).padStart(2,'0')).join(''),bytes=h=>Uint8Array.from(h.slice(2).match(/../g)||[],v=>parseInt(v,16));
const hash=h=>hex(keccak_256(bytes(h))),selector=s=>hex(keccak_256(text.encode(s))).slice(2,10),ZERO='0x'+'0'.repeat(64),ZERO_ADDRESS='0x'+'0'.repeat(40);
export const B_CONTEXT='QHOOKS/QGRAD/SLH128S/1';
const MODULE=hex(text.encode('QHOOKS/QGRAD/SLH128S/V1')).padEnd(66,'0'),PROFILE=hex(text.encode('SLH-DSA-SHA2-128s/FIPS205')).padEnd(66,'0');
const PROOF='(uint256,uint64,uint64,bytes,bytes)';
const SPECS={
 'pq-matched-donations:openEpoch':{kind:41,tag:'QHOOKS/MATCH/OPEN/1',types:['uint256','uint64','uint64','uint256','uint256','uint256','uint256'],signature:`openEpoch(uint256,uint64,uint64,uint256,uint256,uint256,uint256,${PROOF})`},
 'pq-lp-reward-epochs:openEpoch':{kind:42,tag:'QHOOKS/LPREWARD/OPEN/1',types:['uint256','uint64','uint64','uint256','uint256','uint256','uint256'],signature:`openEpoch(uint256,uint64,uint64,uint256,uint256,uint256,uint256,${PROOF})`},
 'pq-swap-rebate-epochs:openEpoch':{kind:43,tag:'QHOOKS/REBATE/OPEN/1',types:['uint256','uint64','uint64','uint256','uint256','uint256','uint256'],signature:`openEpoch(uint256,uint64,uint64,uint256,uint256,uint256,uint256,${PROOF})`},
 'pq-milestone-vesting:releaseGrant':{kind:44,tag:'QHOOKS/MILESTONE/RELEASE/1',types:['uint256','uint256'],signature:`releaseGrant(uint256,uint256,${PROOF})`},
 'pq-batch-auction:reschedule':{kind:45,tag:'QHOOKS/BATCH/SCHEDULE/1',types:['bytes32','uint64','uint64','uint64'],signature:`reschedule(bytes32,uint64,uint64,uint64,${PROOF})`},
 'pq-batch-auction:cancelAuction':{kind:45,tag:'QHOOKS/BATCH/CANCEL/1',types:['bytes32'],signature:`cancelAuction(bytes32,${PROOF})`},
 'pq-revenue-roster:queueRoster':{kind:46,tag:'QHOOKS/ROSTER/QUEUE/1',types:['bytes32','uint8',...Array(8).fill('address'),...Array(8).fill('uint16'),'uint64'],signature:`queueRoster(bytes32,(uint8,address[8],uint16[8]),uint64,${PROOF})`},
 'pq-revenue-roster:cancelRoster':{kind:46,tag:'QHOOKS/ROSTER/CANCEL/1',types:['bytes32'],signature:`cancelRoster(bytes32,${PROOF})`}
};
function fail(message){throw new TypeError(message);}
function own(o,k){if(!o||![Object.prototype,null].includes(Object.getPrototypeOf(o)))fail('Read a plain verified contract snapshot');const d=Object.getOwnPropertyDescriptor(o,k);if(!d||!Object.hasOwn(d,'value'))fail('Missing verified '+k);return d.value;}
function uint(v,bits=256){if(!['string','number','bigint'].includes(typeof v)||typeof v==='number'&&!Number.isSafeInteger(v)||!/^\d+$/.test(String(v)))fail('Use an unsigned decimal integer');const n=BigInt(v);if(n<0n||n>=1n<<BigInt(bits))fail('Integer exceeds contract type');return n;}
function address(v,zero=false){if(typeof v!=='string'||!/^0x[0-9a-f]{40}$/i.test(v))fail('Use a valid address');v=v.toLowerCase();if(!zero&&v===ZERO_ADDRESS)fail('Address cannot be zero');return v;}
function word(v,zero=false){if(typeof v!=='string'||!/^0x[0-9a-f]{64}$/i.test(v))fail('Use bytes32');v=v.toLowerCase();if(!zero&&v===ZERO)fail('Value cannot be zero');return v;}
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
function normalize(type,v){if(type==='address')return address(v,true);if(type==='bytes32')return word(v,true);return uint(v,Number(type.slice(4)||256)).toString();}
function roster(values,offset,forbidden){const count=Number(uint(values[offset],8));if(count<2||count>8)fail('Use2–8 revenue recipients');const recipients=values.slice(offset+1,offset+9).map(v=>address(v,true)),weights=values.slice(offset+9,offset+17).map(v=>uint(v,16));let total=0n;const used=new Set();for(let i=0;i<8;i++){if(i<count){if(recipients[i]===ZERO_ADDRESS||forbidden.includes(recipients[i])||used.has(recipients[i])||weights[i]===0n)fail('Use distinct payable revenue recipients with positive weights');used.add(recipients[i]);total+=weights[i];}else if(recipients[i]!==ZERO_ADDRESS||weights[i]!==0n)fail('Unused roster slots must be zero');}if(total!==10000n)fail('Revenue weights must sum to10000bps');return{count,recipients,weights:weights.map(String)};}
const COMMON=['runtimeVerified','linked','chainId','controller','hook','manager','poolId','owner','publicKey','accountId','authEpoch','nonce'];
const EXTRAS={
 openEpoch:['currentEpoch','epochEndsAt','maxRate0','maxRate1','maxDuration'],
 releaseGrant:['released','eligible','grantToken','beneficiary','grantAmount','minActiveLiquidity','requiredSeconds','startsAt','endsAt'],
 reschedule:['scheduleHash','commitStart','cancelled','maxDuration'],cancelAuction:['scheduleHash','commitStart','cancelled'],
 queueRoster:['rosterHash','pendingHash','minNotice'],cancelRoster:['pendingHash','pendingActivation']
};
function snapshot(source,method){const s={};for(const k of [...COMMON,...EXTRAS[method]])s[k]=own(source,k);if(s.runtimeVerified!==true||s.linked!==true)fail('Verify the deployed hook and controller before signing');for(const k of ['controller','hook','manager','owner'])s[k]=address(s[k]);for(const k of ['poolId','publicKey','accountId'])s[k]=word(s[k]);for(const k of ['chainId','authEpoch','nonce'])s[k]=uint(s[k]).toString();if(s.chainId==='0'||s.authEpoch==='0')fail('Invalid authorization state');return s;}
/** Builds the exact known operation and16-word existing GraduationAction. All user-visible values are canonical and deeply frozen. */
export function reviewBHookAction(request,{now=Math.floor(Date.now()/1000)}={}){
 if(!Number.isSafeInteger(now)||now<0)fail('Read the current time');const template=own(request,'template'),method=own(request,'method'),spec=SPECS[template+':'+method];if(!spec)fail('Unknown quantum hook action');
 const s=snapshot(own(request,'state'),method),input=own(request,'values');if(!Array.isArray(input)||input.length!==spec.types.length||Object.keys(input).length!==input.length||Array.from({length:input.length},(_,i)=>{const d=Object.getOwnPropertyDescriptor(input,String(i));return !d||!Object.hasOwn(d,'value');}).some(Boolean))fail('Action fields must match the known method');
 const values=spec.types.map((t,i)=>normalize(t,input[i]));const after=uint(own(request,'validAfter'),64),until=uint(own(request,'validUntil'),64);
 if(after>BigInt(now)||until<=BigInt(now)||until<=after||until-after>900n)fail('Review a fresh signing window of at most15minutes');
 let operationTypes=['address','bytes32',...spec.types],operationValues=[s.hook,s.poolId,...values];
 if(method==='openEpoch'){
  const [expected,start,end,rate0,rate1,b0,b1]=values.map(BigInt);if(expected!==uint(s.currentEpoch)||expected>0n&&uint(s.epochEndsAt)>BigInt(now))fail('An active epoch cannot reset its spend');
  if(start<BigInt(now)||end<=start||end-start>uint(s.maxDuration)||rate0>uint(s.maxRate0)||rate1>uint(s.maxRate1)||(rate0===0n&&rate1===0n)||(rate0>0n&&b0===0n)||(rate1>0n&&b1===0n))fail('Campaign must fit its immutable funded envelope');
  if(spec.kind===42&&(rate0*(end-start)>b0||rate1*(end-start)>b1))fail('Prefund the complete LP reward schedule');
  operationTypes.push('address');operationValues.push(s.owner);
 }else if(method==='releaseGrant'){
  if(s.eligible!==true||uint(values[0])!==uint(s.released)||uint(values[1])===0n||uint(values[1])>uint(s.grantAmount)-uint(s.released))fail('The immutable milestone must vest before release');
  operationTypes.push('address','address','uint256','uint128','uint64','uint64','uint64');operationValues.push(address(s.grantToken),address(s.beneficiary),String(s.grantAmount),String(s.minActiveLiquidity),String(s.requiredSeconds),String(s.startsAt),String(s.endsAt));
 }else if(method==='reschedule'||method==='cancelAuction'){
  if(s.cancelled!==false||BigInt(now)>=uint(s.commitStart)||values[0]!==word(s.scheduleHash))fail('An opened auction schedule cannot change');
  if(method==='reschedule'){const a=BigInt(values[1]),b=BigInt(values[2]),c=BigInt(values[3]);if(a<=BigInt(now)||b<=a||c<=b||c-a>uint(s.maxDuration))fail('Use ordered future auction windows inside the immutable maximum');}
 }else if(method==='queueRoster'){
  if(word(s.pendingHash,true)!==ZERO||values[0]!==word(s.rosterHash))fail('Refresh the current roster before scheduling another');
  roster(values,1,[s.hook,s.controller,s.manager]);const activation=BigInt(values.at(-1));if(activation<=BigInt(now)||activation-BigInt(now)<uint(s.minNotice))fail('Honor the immutable future-roster notice');
 }else if(method==='cancelRoster'){
  if(values[0]!==word(s.pendingHash)||BigInt(now)>=uint(s.pendingActivation))fail('Only a pending future roster can be cancelled');
 }
 const operationHash=hash(abiEncode(['string',...operationTypes],[spec.tag,...operationValues]));
 const action={schemaVersion:1n,chainId:BigInt(s.chainId),controller:s.controller,moduleId:MODULE,profileId:PROFILE,accountId:s.accountId,owner:s.owner,publicKey:s.publicKey,actionType:BigInt(spec.kind),authEpoch:BigInt(s.authEpoch),policyVersion:0n,policyHash:ZERO,operationHash,nonce:BigInt(s.nonce),validAfter:after,validUntil:until};
 const messageHex=hex(encodeGraduationAction(action)),walletDigest=graduationWalletDigest(action);
 const fields=[['schemaVersion','uint256'],['chainId','uint256'],['controller','address'],['moduleId','bytes32'],['profileId','bytes32'],['accountId','bytes32'],['owner','address'],['publicKey','bytes32'],['actionType','uint256'],['authEpoch','uint256'],['policyVersion','uint256'],['policyHash','bytes32'],['operationHash','bytes32'],['nonce','uint256'],['validAfter','uint64'],['validUntil','uint64']];
 const wallet={domain:{name:'QHooks QGraduation',version:'1',chainId:s.chainId,verifyingContract:s.controller},primaryType:'GraduationAction',types:{EIP712Domain:[{name:'name',type:'string'},{name:'version',type:'string'},{name:'chainId',type:'uint256'},{name:'verifyingContract',type:'address'}],GraduationAction:fields.map(([name,type])=>({name,type}))},message:Object.fromEntries(fields.map(([name])=>[name,typeof action[name]==='bigint'?action[name].toString():action[name]]))};
 return freeze({version:1,template,method,state:s,values,wallet,validAfter:after.toString(),validUntil:until.toString(),kind:spec.kind,operation:{tag:spec.tag,types:operationTypes,values:operationValues},action,messageHex,walletDigest,signature:spec.signature});
}
export function preflightBHookAction(reviewed,latest,{now=Math.floor(Date.now()/1000)}={}){
 const rebuilt=reviewBHookAction({...reviewed,state:latest},{now});if(rebuilt.messageHex!==reviewed.messageHex||rebuilt.walletDigest!==reviewed.walletDigest||rebuilt.signature!==reviewed.signature)fail('Configuration, keys or nonce changed; review again');return rebuilt;
}
export function verifyBHookProofs(reviewed,{wallet,pq}){
 wallet=verifyGraduationWalletApproval(reviewed.action,wallet);if(typeof pq!=='string'||!/^0x[0-9a-f]{15712}$/i.test(pq))fail('A full post-quantum proof is required');pq=pq.toLowerCase();
 if(!slh_dsa_sha2_128s.verify(bytes(pq),bytes(reviewed.messageHex),bytes(reviewed.action.publicKey),{context:text.encode(B_CONTEXT)}))fail('Post-quantum approval does not match this exact action');return{wallet,pq};
}
/** Returns one unsigned zero-value call. Caller must refresh state, review network fees and obtain normal wallet confirmation. */
export function encodeBHookTransaction(reviewed,proofs,latest,{now=Math.floor(Date.now()/1000)}={}){
 const p=preflightBHookAction(reviewed,latest,{now}),proof=verifyBHookProofs(p,proofs),spec=SPECS[p.template+':'+p.method];
 const body=abiEncode(['uint256','uint64','uint64','bytes','bytes'],[p.action.nonce.toString(),p.validAfter,p.validUntil,proof.wallet,proof.pq]);
 const head=abiEncode([...spec.types,'uint256'],[...p.values,String(32*(spec.types.length+1))]);
 return freeze({chainId:p.state.chainId,from:p.state.owner,to:p.state.controller,value:'0x0',data:'0x'+selector(p.signature)+head.slice(2)+body.slice(2),messageHex:p.messageHex,walletDigest:p.walletDigest});
}
export function bHookReadSchema(template){
 const base={owner:['controller','currentOwner()'],publicKey:['controller','currentPublicKey()'],accountId:['controller','accountId()'],authEpoch:['controller','authEpoch()'],nonce:['controller','nextNonce()'],poolId:['controller','poolId()']};
 if(template.endsWith('epochs')||template==='pq-matched-donations')return{...base,currentEpoch:['hook','currentEpoch()'],maxRate0:['hook','maxRate0()'],maxRate1:['hook','maxRate1()'],maxDuration:['hook','maxDuration()'],epochEndsAt:['hook','epochs(uint256)',{ref:'currentEpoch'},1]};
 if(template==='pq-milestone-vesting')return{...base,released:['hook','released()'],eligible:['hook','isVested()'],grantToken:['hook','grantCurrency()'],beneficiary:['hook','beneficiary()'],grantAmount:['hook','grantAmount()'],minActiveLiquidity:['hook','minActiveLiquidity()'],requiredSeconds:['hook','requiredSeconds()'],startsAt:['hook','startsAt()'],endsAt:['hook','endsAt()']};
 if(template==='pq-batch-auction')return{...base,scheduleHash:['hook','scheduleHash()'],commitStart:['hook','commitStart()'],cancelled:['hook','cancelled()'],maxDuration:['hook','maxDuration()']};
 if(template==='pq-revenue-roster')return{...base,rosterHash:['hook','rosterHash()'],pendingHash:['hook','pendingHash()'],pendingActivation:['hook','pendingActivation()'],minNotice:['hook','minNotice()']};
 fail('Unknown quantum hook template');
}

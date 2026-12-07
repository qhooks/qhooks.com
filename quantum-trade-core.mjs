import {abiEncode} from './quantum-trade-abi.mjs';
import {abiWord} from './quantum-trade-word.mjs';
import {keccak} from '/lab-deploy-core.mjs';

const Z='0x'+'0'.repeat(40), QMIN=4295128740n,QMAX=1461446703485210103287273052203988822378723970341n;
export const TRADE_TEMPLATES=['trade-size-pq','trading-calendar-pq','oracle-guard-pq','eligibility-pq','liquidity-floor-pq','cooldown-pq','pq-matched-donations','pq-lp-reward-epochs','pq-swap-rebate-epochs','pq-milestone-vesting','pq-batch-auction','pq-revenue-roster'];
export class TradeError extends Error {constructor(code,message,details={}){super(message);this.name='TradeError';this.code=code;this.details=details;}}
const fail=(code,message,details)=>{throw new TradeError(code,message,details);};
const addr=(x,zero=false)=>{if(typeof x!=='string'||!/^0x[0-9a-fA-F]{40}$/.test(x)||(!zero&&x.toLowerCase()===Z))fail('invalid_address','Enter a valid wallet or contract address.');return x.toLowerCase();};
const b32=x=>{if(typeof x!=='string'||!/^0x[0-9a-fA-F]{64}$/.test(x))fail('invalid_bytes32','A proof field is not a 32-byte value.');return x.toLowerCase();};
const num=(x,bits=256,signed=false)=>{if(typeof x==='number'){if(!Number.isSafeInteger(x))fail('unsafe_number','Use an exact decimal amount.');x=String(x);}if(typeof x!=='string'||!(signed?/^(0|-?[1-9][0-9]*)$/:/^(0|[1-9][0-9]*)$/).test(x)||x.length>79)fail('invalid_integer','Use an exact decimal amount.');const n=BigInt(x),lim=1n<<BigInt(signed?bits-1:bits);if(n<(signed?-lim:0n)||n>=lim)fail('integer_range','The amount exceeds the contract type.');return x;};
const selector=s=>keccak('0x'+Array.from(new TextEncoder().encode(s),x=>x.toString(16).padStart(2,'0')).join('')).slice(0,10);
const signed=n=>{const v=BigInt('0x'+n);return v>>255n?v-(1n<<256n):v;};
const word=(data,i=0)=>{if(typeof data!=='string'||!/^0x[0-9a-fA-F]*$/.test(data)||data.length<2+64*(i+1))fail('invalid_rpc_result','The chain returned an incomplete result.');return data.slice(2+i*64,2+(i+1)*64).toLowerCase();};
const addressWord=(data,i=0)=>'0x'+word(data,i).slice(24);
const uintWord=(data,i=0)=>BigInt('0x'+word(data,i));
const chainNumber=x=>num(x,256);
export function normalizeManifest(m){
 if(!m||typeof m!=='object'||Array.isArray(m))fail('invalid_manifest','Open a deployed pool manifest.');
 const p=m.pool?.key??m.pool,hook=m.hook?.address??m.hook;
 const o={schema:'qhooks-authenticated-trade-v2',chainId:chainNumber(m.chainId),template:m.template,manager:addr(m.manager??m.poolManager),controller:addr(m.controller??m.contracts?.controller?.address),hook:addr(hook),router:addr(m.router?.address??m.router??m.contracts?.router?.address??m.contracts?.authenticatedRouter?.address??m.authenticatedRouter?.address),pool:{currency0:addr(p?.currency0,true),currency1:addr(p?.currency1,true),fee:num(p?.fee,24),tickSpacing:num(p?.tickSpacing,24,true)}};
 if(!TRADE_TEMPLATES.includes(o.template))fail('unsupported_template','This pool template has no admitted standalone trade route.');
 if(BigInt(o.pool.currency0)>=BigInt(o.pool.currency1)||BigInt(o.pool.fee)>1_000_000n||BigInt(o.pool.tickSpacing)<=0n||BigInt(o.pool.tickSpacing)>32767n)fail('invalid_pool','The pool key is invalid.');
 if(p?.hooks&&addr(p.hooks)!==o.hook)fail('pool_mismatch','The manifest contains different hook addresses.');
 return o;
}
export function poolId(m){return keccak(abiEncode(['address','address','uint24','int24','address'],[m.pool.currency0,m.pool.currency1,m.pool.fee,m.pool.tickSpacing,m.hook]));}
export function membershipLeaf(chainId,namespace,payer,expiry,schema){return keccak(abiEncode(['string','uint256','bytes32','address','uint64','bytes32'],['QHOOKS/MEMBER/1',num(chainId),b32(namespace),addr(payer),num(expiry,64),b32(schema)]));}
export function encodeCredential(c){
 if(!c||!Array.isArray(c.path)||c.path.length>64)fail('membership_required','Provide your membership credential and Merkle path.');
 return '0x'+abiWord('uint64',num(c.expiry,64))+abiWord('uint256','64')+abiWord('uint256',String(c.path.length))+c.path.map(x=>abiWord('bytes32',b32(x))).join('');
}
export function verifyCredential(c,live,payer,chainId,now){
 if(!c||typeof c!=='object')fail('membership_required','Provide your membership credential and Merkle path.');
 if(b32(c.namespace)!==live.namespace||b32(c.schema)!==live.schema||b32(c.root)!==live.root)fail('credential_changed','The pool membership policy changed. Obtain a current credential.');
 if(BigInt(num(c.expiry,64))<=BigInt(now))fail('credential_expired','This membership credential has expired.');
 let n=membershipLeaf(chainId,c.namespace,payer,c.expiry,c.schema);encodeCredential(c);
 for(const p of c.path){const x=b32(p);n=keccak('0x'+[n,x].sort().map(y=>y.slice(2)).join(''));}
 if(n!==live.root)fail('not_a_member','This credential does not authorize the selected payer.');return encodeCredential(c);
}
export function normalizeIntent(m,x,now){
 if(!x||typeof x!=='object'||typeof x.zeroForOne!=='boolean')fail('invalid_intent','Choose the token to spend.');
 const payer=addr(x.payer),recipient=addr(x.recipient??x.payer),amountSpecified=num(x.amountSpecified,128,true),maxInput=num(x.maxInput,128),deadline=num(x.deadline,64),slippageBps=num(x.slippageBps??'100',16);
 if(recipient===m.router||BigInt(amountSpecified)===0n||BigInt(maxInput)===0n||BigInt(deadline)<=BigInt(now)||BigInt(slippageBps)>=10000n)fail('invalid_bounds','Check the amount, receiver, slippage and expiry.');
 if(BigInt(amountSpecified)<0n&&BigInt(maxInput)!==-BigInt(amountSpecified))fail('input_mismatch','Exact-input max spend must equal the requested amount.');
 const sqrtPriceLimitX96=num(x.sqrtPriceLimitX96??String(x.zeroForOne?QMIN:QMAX),160);
 if(BigInt(sqrtPriceLimitX96)<=4295128739n||BigInt(sqrtPriceLimitX96)>=1461446703485210103287273052203988822378723970342n)fail('price_limit','Choose a valid pool price limit.');
 return {payer,recipient,zeroForOne:x.zeroForOne,amountSpecified,maxInput,deadline,slippageBps,sqrtPriceLimitX96};
}
const flatTypes=['address','address','uint24','int24','address','bool','int256','uint160','address','uint256','uint256','uint64','bytes'];
const signature=method=>method+'((address,address,uint24,int24,address),(bool,int256,uint160),address,uint256,uint256,uint64,bytes)';
export function encodeRoute(method,m,i,minOutput,hookData){if(!['quote','swap'].includes(method))fail('invalid_method','Unsupported route method.');return selector(signature(method))+abiEncode(flatTypes,[m.pool.currency0,m.pool.currency1,m.pool.fee,m.pool.tickSpacing,m.hook,i.zeroForOne,i.amountSpecified,i.sqrtPriceLimitX96,i.recipient,i.maxInput,num(minOutput,128),i.deadline,hookData]).slice(2);}
export function contextHash(m,i,minOutput,hookData){return keccak(abiEncode(['uint256','address','bytes32','bool','int256','uint160','address','uint256','uint256','uint64','bytes32'],[m.chainId,i.payer,poolId(m),i.zeroForOne,i.amountSpecified,i.sqrtPriceLimitX96,i.recipient,i.maxInput,num(minOutput,128),i.deadline,keccak(hookData)]));}
export function maskRuntime(code,descriptor){
 if(typeof code!=='string'||!/^0x(?:[0-9a-fA-F]{2})*$/.test(code)||code.length!==2+descriptor.bytes*2)return null;
 let body=code.slice(2).toLowerCase();for(const group of descriptor.groups??[]){const values=group.map(({start,length})=>body.slice(start*2,(start+length)*2));if(!values.length||values.some(x=>x!==values[0]))return null;}for(const {start,length} of descriptor.immutables??[]){if(start<0||length<1||start+length>descriptor.bytes)return null;body=body.slice(0,start*2)+'0'.repeat(length*2)+body.slice((start+length)*2);}return keccak('0x'+body);
}
const safeText=x=>String(x??'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,48);
function decodeSymbol(data){try{if(data.length===66)return safeText(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(word(data).match(/../g),x=>parseInt(x,16))).replace(/\0+$/,''));const offset=Number(uintWord(data));if(offset!==32)return '';const len=Number(uintWord(data,1));if(len>48||data.length<130+len*2)return '';return safeText(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(data.slice(130,130+len*2).match(/../g)??[],x=>parseInt(x,16))));}catch{return '';}}
export function createTradeService({rpc,admissions,pins,callGas='0x1e8480'}){
 if(typeof rpc!=='function'||!pins)throw new TypeError('Trusted RPC adapter and compiled pins are required');
 async function run(m0,i0,{accepted,inspect=false}={}){
  const m=normalizeManifest(m0),admission=admissions?.[m.chainId];
  if(!admission||addr(admission.manager)!==m.manager)fail('chain_not_admitted','This pool manager has not been admitted on this chain.');
  const request=async(method,params)=>{try{return await rpc(m.chainId,method,params);}catch(e){if(e instanceof TradeError)throw e;const message=String(e?.info?.error?.message??e?.message??'');if(/out of gas|gas required exceeds|gas cap|exceeds.*gas/i.test(message))throw new TradeError('quote_read_budget','The quote exceeded the current chain read allowance. Try a smaller trade or retry later.',{retryable:true});const data=e?.data??e?.info?.error?.data; if(typeof data==='string'&&/^0x[0-9a-fA-F]*$/.test(data))throw new TradeError('rpc_revert','The contract rejected this call.',{revertData:data});throw new TradeError('chain_read_failed','The chain read failed. Retry in a moment.',{retryable:true});}};
  if(BigInt(await request('eth_chainId',[]))!==BigInt(m.chainId))fail('chain_mismatch','The connected chain does not match the selected pool.');
  const block=await request('eth_getBlockByNumber',['latest',false]);if(!block?.number||!block?.timestamp||!block?.hash)fail('invalid_block','A current chain block is unavailable.');
  const now=BigInt(block.timestamp),tag=block.number,i=normalizeIntent(m,inspect?{payer:i0.payer,zeroForOne:true,amountSpecified:'-1',maxInput:'1',deadline:String(now+600n)}:i0,now);
  const call=async(to,data)=>request('eth_call',[{from:i.payer,to,data,gas:callGas},tag]);
  const get=async(to,sig,types=[],vals=[])=>call(to,selector(sig)+abiEncode(types,vals).slice(2));
  const assertCode=async(address,pin,label)=>{const code=await request('eth_getCode',[address,tag]);let matches=false;if(pin?.sha256&&typeof code==='string'&&/^0x(?:[0-9a-fA-F]{2})+$/.test(code)){const bytes=Uint8Array.from(code.slice(2).match(/../g),x=>parseInt(x,16));const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');matches=hash===pin.sha256;}else matches=!!pin&&maskRuntime(code,pin)===pin.hash;if(!matches)fail('runtime_mismatch',label+' code does not match the supported deployment.');};
  const pair=pins.templates[m.template];if(!pair)fail('template_not_admitted','The selected hook version is unavailable.');
  await Promise.all([assertCode(m.manager,admission.runtime??{sha256:admission.managerRuntimeSha256},'Pool manager'),assertCode(m.router,pins.router,'Authenticated V2 router'),assertCode(m.controller,pair.controller,'Controller'),assertCode(m.hook,pair.hook,'Hook')]);
  const id=poolId(m);
  await Promise.all([
   [m.router,'manager()',m.manager,'address'],[m.controller,'manager()',m.manager,'address'],[m.hook,'manager()',m.manager,'address'],
   [m.controller,'hook()',m.hook,'address'],[m.hook,'controller()',m.controller,'address'],[m.controller,'poolId()',id,'bytes32'],[m.hook,'poolId()',id,'bytes32'],
   [m.controller,'currency0()',m.pool.currency0,'address'],[m.controller,'currency1()',m.pool.currency1,'address'],
   [m.hook,'currency0()',m.pool.currency0,'address'],[m.hook,'currency1()',m.pool.currency1,'address'],
   [m.controller,'poolFee()',m.pool.fee,'uint'],[m.hook,'poolFee()',m.pool.fee,'uint'],[m.controller,'tickSpacing()',m.pool.tickSpacing,'uint'],[m.hook,'tickSpacing()',m.pool.tickSpacing,'uint'],
   ...(['eligibility-pq','cooldown-pq','pq-swap-rebate-epochs'].includes(m.template)?[[m.hook,m.template==='pq-swap-rebate-epochs'?'authenticatedRouter()':'router()',m.router,'address']]:[])].map(async([target,sig,expected,kind])=>{
    const data=await get(target,sig),actual=kind==='address'?addressWord(data):kind==='bytes32'?'0x'+word(data):uintWord(data).toString();if(actual!==expected)fail('deployment_mismatch','The pool deployment does not match its manifest.',{getter:sig});
  }));
  const metadata=async(token)=>{if(token===Z)return {address:token,symbol:admission.nativeSymbol??'Native',decimals:18};let decimals=null,symbol='';try{const d=uintWord(await get(token,'decimals()'));if(d<=255n)decimals=Number(d);}catch{}try{symbol=decodeSymbol(await get(token,'symbol()'));}catch{}return {address:token,symbol:symbol||token.slice(0,6)+'…'+token.slice(-4),decimals};};
  let policy={},hookData='0x';
  if(m.template==='eligibility-pq'){
   for(const [field,sig]of [['root','root()'],['schema','schema()'],['namespace','credentialNamespace()']])policy[field]='0x'+word(await get(m.hook,sig));
   if(!inspect)hookData=verifyCredential(i0.credential,policy,i.payer,m.chainId,now);
  } else if(m.template==='cooldown-pq'){
   const last=uintWord(await get(m.hook,'lastSwapAt(address)',['address'],[i.payer])),seconds=uintWord(await get(m.hook,'cooldownSeconds()'));const availableAt=last===0n?0n:last+seconds;
   policy={lastSwapAt:last.toString(),cooldownSeconds:seconds.toString(),availableAt:availableAt.toString()};if(!inspect&&now<availableAt)fail('cooldown_active','This pool allows your next trade in '+(availableAt-now)+' seconds.',{availableAt:availableAt.toString(),retryAfterSeconds:(availableAt-now).toString()});
  }
  const readFields={
   'trade-size-pq':[['maximumInput0','maxSpecified0()'],['maximumInput1','maxSpecified1()']],
   'trading-calendar-pq':[['opensAt','currentSchedule()',0],['closesAt','currentSchedule()',1],['weekdayMask','currentSchedule()',2],['dailyStart','currentSchedule()',3],['dailyEnd','currentSchedule()',4]],
   'liquidity-floor-pq':[['minimumActiveLiquidity','minimumActiveLiquidity()'],['releaseAt','releaseAt()'],['terminalExitAt','terminalExitAt()']],
   'oracle-guard-pq':[['maxAgeSeconds','maxAge()'],['maxDeviationBps','maxDeviationBps()'],['minimumObservations','minimumObservations()']],
   'pq-matched-donations':[['currentEpoch','currentEpoch()']], 'pq-lp-reward-epochs':[['currentEpoch','currentEpoch()']], 'pq-swap-rebate-epochs':[['currentEpoch','currentEpoch()']],
   'pq-milestone-vesting':[['startsAt','startsAt()'],['endsAt','endsAt()']], 'pq-batch-auction':[['commitStart','commitStart()'],['commitEnd','commitEnd()'],['revealEnd','revealEnd()'],['cancelled','cancelled()']],
   'pq-revenue-roster':[['creatorFeeBps','creatorFeeBps()'],['pendingActivation','pendingActivation()']]
  };
  const cachedPolicyReads=new Map();for(const[field,sig,index=0]of readFields[m.template]??[]){let data=cachedPolicyReads.get(sig);if(!data){data=await get(m.hook,sig);cachedPolicyReads.set(sig,data);}policy[field]=uintWord(data,index).toString();}
  if(inspect)return {schema:'qhooks-authenticated-pool-v2',chain:{id:m.chainId,name:admission.name??m.chainId},manifest:m,poolId:id,blockNumber:tag,blockHash:block.hash,blockTimestamp:now.toString(),policy,token0:await metadata(m.pool.currency0),token1:await metadata(m.pool.currency1)};
  if(m.template==='pq-batch-auction'&&policy.cancelled==='0'&&now<BigInt(policy.revealEnd))fail('auction_pending','This pool opens for swaps after its auction reveal window ends.',{opensAt:policy.revealEnd});
  if(m.template==='trade-size-pq'){const specified0=BigInt(i.amountSpecified)<0n?i.zeroForOne:!i.zeroForOne,cap=BigInt(specified0?policy.maximumInput0:policy.maximumInput1);if((BigInt(i.amountSpecified)<0n?-BigInt(i.amountSpecified):BigInt(i.amountSpecified))>cap)fail('pool_size_bound','The amount exceeds this pool’s selected size bound.',{maximumSpecified:cap.toString()});}
  if(m.template==='trading-calendar-pq'){const mask=BigInt(policy.weekdayMask),day=(now/86400n+4n)%7n,second=now%86400n;if(now<BigInt(policy.opensAt)||now>=BigInt(policy.closesAt)||(mask!==0n&&((mask&(1n<<day))===0n||second<BigInt(policy.dailyStart)||second>=BigInt(policy.dailyEnd))))fail('pool_closed','This pool is outside its published UTC trading window.',{opensAt:policy.opensAt,closesAt:policy.closesAt});}
  let minOutput=BigInt(i.amountSpecified)>0n?BigInt(i.amountSpecified):1n;
  const quote=async(min)=>{let data;try{data=await call(m.router,encodeRoute('quote',m,i,min.toString(),hookData));}catch(e){if(e.code!=='rpc_revert')throw e;throw new TradeError('quote_reverted','The pool’s rules rejected this quote. Check its schedule, amount, membership and available liquidity.',{retryable:false,cause:e.code});}const packed=signed(word(data)),a0=packed>>128n,a1=BigInt.asIntN(128,packed),input=i.zeroForOne?-a0:-a1,output=i.zeroForOne?a1:a0;if(input<=0n||output<=0n||input>BigInt(i.maxInput))fail('invalid_delta','The pool returned an invalid trade amount.');return {amount0:a0.toString(),amount1:a1.toString(),input,output};};
  let q=await quote(minOutput);
  if(BigInt(i.amountSpecified)<0n){if(q.input!==-BigInt(i.amountSpecified))fail('partial_fill','The pool cannot fill the full requested input at this price limit. Reduce the amount.');minOutput=q.output*(10000n-BigInt(i.slippageBps))/10000n;if(minOutput===0n)minOutput=1n;q=await quote(minOutput);}
  if(q.output<minOutput)fail('slippage','The quote no longer meets the minimum output.');
  const binding=contextHash(m,i,minOutput.toString(),hookData);
  if(accepted){if(accepted.contextHash!==binding||String(accepted.minOutput)!==String(minOutput)||String(accepted.maxInput)!==i.maxInput||typeof accepted.blockHash!=='string'||!/^0x[0-9a-fA-F]{64}$/.test(accepted.blockHash))fail('quote_changed','The quote changed. Review the new amounts before preparing.');}
  const inputToken=i.zeroForOne?m.pool.currency0:m.pool.currency1,outputToken=i.zeroForOne?m.pool.currency1:m.pool.currency0;

  const readiness={balance:null,allowance:null,canFund:null,approvalRequired:null};
  try{readiness.balance=inputToken===Z?BigInt(await request('eth_getBalance',[i.payer,tag])).toString():uintWord(await get(inputToken,'balanceOf(address)',['address'],[i.payer])).toString();readiness.canFund=BigInt(readiness.balance)>=BigInt(i.maxInput);}catch{}
  if(inputToken!==Z){try{readiness.allowance=uintWord(await get(inputToken,'allowance(address,address)',['address','address'],[i.payer,m.router])).toString();readiness.approvalRequired=BigInt(readiness.allowance)<BigInt(i.maxInput);}catch{}}
  else {readiness.allowance=null;readiness.approvalRequired=false;}
  const swap={chainId:m.chainId,from:i.payer,to:m.router,data:encodeRoute('swap',m,i,minOutput.toString(),hookData),value:inputToken===Z?'0x'+BigInt(i.maxInput).toString(16):'0x0'};
  const approval=readiness.approvalRequired?{chainId:m.chainId,from:i.payer,to:inputToken,data:selector('approve(address,uint256)')+abiEncode(['address','uint256'],[m.router,i.maxInput]).slice(2),value:'0x0'}:null;
  return {schema:'qhooks-authenticated-quote-v2',manifest:m,intent:i,contextHash:binding,poolId:id,blockNumber:tag,blockHash:block.hash,blockTimestamp:now.toString(),amountIn:q.input.toString(),amountOut:q.output.toString(),delta:{amount0:q.amount0,amount1:q.amount1},minOutput:minOutput.toString(),maxInput:i.maxInput,policy,hookData,readiness,inputToken:await metadata(inputToken),outputToken:await metadata(outputToken),transactions:{approval,approvals:approval?(readiness.allowance!==null&&BigInt(readiness.allowance)>0n?[{...approval,data:selector('approve(address,uint256)')+abiEncode(['address','uint256'],[m.router,'0']).slice(2)},approval]:[approval]):[],swap},execution:'unsigned_wallet_transaction',feeRouter:false,oneClick:false,cashback:false};
 }
 return {inspect:(m,payer)=>run(m,{payer},{inspect:true}),quote:(m,i)=>run(m,i),prepare:(m,i,accepted)=>run(m,i,{accepted})};
}

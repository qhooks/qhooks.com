// Shared launch-suite v2 ABI and rules. No DOM or network ownership: reads use injected rpc(method, params).
import {calldata} from './sdk/qhooks.mjs';
import {BUILT} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {RECAPTURE_OFFERED,RECAPTURE_OFF_MESSAGE} from './qx-token-launch-options.locks-347f4778dc.collectany-2A4299C2.ink-7af516aa-2b6dc4d136d6.mjs';

export const SUITE_V2_ADDRESS = '0x7ee818f4ccfbd229bc55ba122517c3d6e650f74b';
export const SUITE_V2_CHAINS = Object.freeze(['4663','8453','42161','56','1']);
export const LAUNCH_V2_SELECTOR = '0x7501378c';
export const PREDICT_V2_SELECTOR = '0xedf978c8';
export const SUITE_V2_TYPE = '((address[],uint16[]),(address,uint16,uint32,uint32,uint32,uint8)[],(uint16,address[],uint16[]),address,(address[],uint16[],uint8),bool)';
const ZERO = '0x'+'0'.repeat(40), LOCKS = '0xd921e59e25f6bc283d60ec92799dc35fc40ce02a';
const lc=v=>typeof v==='string'?v.toLowerCase():v;
const address=v=>typeof v==='string'&&/^0x[0-9a-f]{40}$/i.test(v);
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const record=(v,allowed)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>allowed.includes(k));
export const SUITE_V2_COPY = Object.freeze({
 chain:'Choose a supported launch chain.',
 bundle:'Choose up to ten unique nonzero wallets with matching shares totaling 10000 basis points.',
 allocation:'Choose up to five allocations with nonzero beneficiaries, at least 10 basis points each and at most 3000 in total, and purposes from zero to four.',
 lock:'Set a cliff of at least 30 days, keep cliff plus duration within 3650 days and notice from 3 to 90 days.',
 team:'Choose 1 to 10 unique team wallets with shares of at least 100 basis points totaling 10000; choose a valid treasury index or none.',
 recapture:'Recapture arbitrage is supported only on Robinhood Chain with the factory WETH quote.',
 creator:'A first buy, bundle, allocations and rewards require the creator to be zero or the sender.',
 rewards:'Choose one to five unique reward assets, shares from 100 to 10000 basis points, and weights of at least 500 totaling 10000.',
 rewardQuote:'Rewards require wrapped native currency, Robinhood USDG or Base USDC as the quote.',
 address:'Enter a valid public wallet address.',
 factory:'Choose a factory supported by the launch suite on this chain.',
 quote:'Choose a quote supported by this factory.',
});
const defaults = input => ({
 bundle:input.bundle === undefined ? {wallets:[],bps:[]} : input.bundle, allocations:input.allocations === undefined ? [] : input.allocations,
 rewards:input.rewards === undefined ? {shareBps:0,assets:[],weights:[]} : input.rewards,
 team:input.team === undefined ? {wallets:[],shares:[],treasury:null} : input.team, recapture:input.recapture === undefined ? false : input.recapture,
});

// Validation does not throw on malformed JSON values. Without predicted, only rules
// that do not depend on the six-argument prediction are checked; call again after prediction.
export function validateSuiteV2(input, {chainId,quoteIndex=0,quote,factory,sender,predicted,suite=SUITE_V2_ADDRESS,recaptureOffered=RECAPTURE_OFFERED}={}) {
 if(input?.recapture===true&&recaptureOffered!==true)return [{field:'recapture',message:RECAPTURE_OFF_MESSAGE}];
 const errors=[],add=field=>{if(!errors.some(e=>e.field===field))errors.push({field,message:SUITE_V2_COPY[field]});};
 if(!record(input,Object.keys(input||{})))return [{field:'address',message:SUITE_V2_COPY.address}];
 const chain=BUILT.find(c=>c.id===String(chainId));
 if(!SUITE_V2_CHAINS.includes(String(chainId)))add('chain');
 if(!address(factory)||lc(factory)===ZERO)add('factory');
 if(!address(sender)||lc(sender)===ZERO)add('address');
 if(!address(quote)||lc(quote)===ZERO||!integer(quoteIndex,0,255))add('quote');
 const d=defaults(input), b=d.bundle, t=d.team, r=d.rewards, allocations=d.allocations;
 const reserved=[suite,factory,LOCKS,predicted?.holder,predicted?.split].filter(address).map(lc).filter(a=>a!==ZERO);
 const forbidden=new Set(reserved), teamForbidden=new Set([...reserved,quote,predicted?.token].filter(address).map(lc));
 if(!record(b,['wallets','bps'])||!Array.isArray(b.wallets)||!Array.isArray(b.bps)||b.wallets.length>10||b.wallets.length!==b.bps.length||b.wallets.some(w=>!address(w)||lc(w)===ZERO||forbidden.has(lc(w)))||new Set(b.wallets.map(lc)).size!==b.wallets.length||b.bps.some(n=>!integer(n,1,10000))||b.wallets.length&&b.bps.reduce((a,n)=>a+n,0)!==10000)add('bundle');
 // A nonempty bundle needs a first buy; callers that encode only extras may omit buyQuote.
 if(Array.isArray(b?.wallets)&&b.wallets.length&&input.buyQuote!==undefined&&/^(?:0)$/.test(String(input.buyQuote)))add('bundle');
 if(!Array.isArray(allocations)||allocations.length>5)add('allocation');
 else {
  for(const a of allocations){
   if(!record(a,['beneficiary','bps','cliff','duration','notice','purpose'])||!address(a.beneficiary)||lc(a.beneficiary)===ZERO||forbidden.has(lc(a.beneficiary))||!integer(a.bps,10,3000)||!integer(a.purpose,0,4)){add('allocation');continue;}
   if(!integer(a.cliff,30*86400,3650*86400)||!integer(a.duration??0,0,2**32-1)||!integer(a.notice??259200,259200,90*86400)||a.cliff+(a.duration??0)>3650*86400)add('lock');
  }
  if(allocations.reduce((n,a)=>n+(Number.isSafeInteger(a?.bps)?a.bps:0),0)>3000)add('allocation');
 }
 if(!record(t,['wallets','shares','treasury'])||!Array.isArray(t.wallets)||!Array.isArray(t.shares)||t.wallets.length>10||t.wallets.length!==t.shares.length||t.wallets.some(w=>!address(w)||lc(w)===ZERO||teamForbidden.has(lc(w)))||new Set(t.wallets.map(lc)).size!==t.wallets.length||t.shares.some(n=>!integer(n,100,10000))||t.wallets.length&&t.shares.reduce((a,n)=>a+n,0)!==10000||!(t.treasury===null||t.treasury===255||integer(t.treasury,0,t.wallets.length-1)))add('team');
 if(!record(r,['shareBps','assets','weights'])||!integer(r.shareBps,0,10000)||!Array.isArray(r.assets)||!Array.isArray(r.weights)||r.assets.length>5||r.assets.length!==r.weights.length||r.assets.some(a=>!address(a))||new Set(r.assets.map(lc)).size!==r.assets.length||r.shareBps===0&&r.assets.length||r.shareBps>0&&(r.shareBps<100||!r.assets.length||r.weights.some(n=>!integer(n,500,10000))||r.weights.reduce((a,n)=>a+n,0)!==10000))add('rewards');
 if(r?.shareBps>0&&chain&&![chain.wrappedNative,String(chainId)==='4663'?'0x5fc5360d0400a0fd4f2af552add042d716f1d168':null,String(chainId)==='8453'?chain.usdc:null].filter(Boolean).map(lc).includes(lc(quote)))add('rewardQuote');
 if(typeof d.recapture!=='boolean'||d.recapture&&(String(chainId)!=='4663'||quoteIndex!==0||lc(quote)!==lc(chain?.wrappedNative)))add('recapture');
 const creator=lc(input.creator??ZERO);
 if(input.creator!==undefined&&!address(input.creator))add('address');
 const hasBuy=/^[0-9]+$/.test(String(input.buyQuote??0))&&BigInt(input.buyQuote??0)>0n;
 if(creator!==ZERO&&(forbidden.has(creator)||creator!==lc(sender)&&(hasBuy||b?.wallets?.length||allocations?.length||r?.shareBps||t?.wallets?.length)))add('creator');
 if(input.referrer!==undefined&&!address(input.referrer))add('address');
 return errors;
}

// Encoding is deliberately separate from validation so callers can inspect a forced
// invalid call in read-only simulations. Production callers must validate first.
export function encodeSuiteLaunchV2({factory,call,bundle,allocations,rewards,referrer=ZERO,team,recapture}={}) {
 const d=defaults({bundle,allocations,rewards,team,recapture});
 return calldata(LAUNCH_V2_SELECTOR,['address','bytes',SUITE_V2_TYPE],[factory,call,[
  [d.bundle.wallets,d.bundle.bps],d.allocations.map(a=>[a.beneficiary,a.bps,a.cliff,a.duration??0,a.notice??259200,a.purpose]),
  [d.rewards.shareBps,d.rewards.assets,d.rewards.weights],referrer,
  [d.team.wallets,d.team.shares,d.team.treasury==null?255:d.team.treasury],d.recapture,
 ]]);
}
export function encodePredictV2({factory,sender,salt,rewards,allocations,team}) {
 return calldata(PREDICT_V2_SELECTOR,['address','address','bytes32','bool','bool','bool'],[factory,sender,salt,!!rewards,!!allocations,!!team]);
}
export function decodePredictV2(raw) {
 if(typeof raw!=='string'||!/^0x(?:0{24}[0-9a-f]{40}){3}$/i.test(raw))throw Error('Invalid suite prediction');
 return Object.fromEntries(['holder','split','token'].map((name,i)=>[name,'0x'+raw.slice(26+i*64,66+i*64).toLowerCase()]));
}
export async function predictV2(rpc,input) {
 return decodePredictV2(await rpc('eth_call',[{to:SUITE_V2_ADDRESS,data:encodePredictV2(input)},'latest']));
}

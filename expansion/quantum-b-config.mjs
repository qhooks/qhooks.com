// Pure static launch validation; no compiler, filesystem, provider, key access or submission.
import{B_DEFINITIONS}from'./quantum-b-definitions.mjs';
const ZERO='0x'+'0'.repeat(40),MAX=(1n<<256n)-1n,MAX_DELTA=(1n<<127n)-1n;
const ensure=(v,m)=>{if(!v)throw new TypeError(m);};
function address(v,nonzero){ensure(typeof v==='string'&&/^0x[0-9a-f]{40}$/i.test(v),'Use a complete hexadecimal address');v=v.toLowerCase();ensure(!nonzero||v!==ZERO,'Address cannot be zero');return v;}
function integer(v,f){ensure(['string','bigint','number'].includes(typeof v)&&!(typeof v==='number'&&!Number.isSafeInteger(v))&&/^-?\d+$/.test(String(v)),'Use exact decimal '+f.name);const n=BigInt(v);ensure(n>=BigInt(f.min)&&n<=BigInt(f.max),f.name+' exceeds its contract type or bound');return n.toString();}
export function validateBConfiguration(template,input,{now=Math.floor(Date.now()/1000),manager=null,controller=null,hook=null}={}){
 const d=B_DEFINITIONS[template];ensure(d,'Unknown quantum hook template');ensure(input&&Object.getPrototypeOf(input)===Object.prototype,'Configuration must be a plain object');
 const names=d.fields.map(f=>f.name),keys=Reflect.ownKeys(input);ensure(keys.length===names.length&&keys.every(k=>typeof k==='string'&&names.includes(k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(input,k),'value')),'Configuration fields must match this template exactly');
 const c={};for(const f of d.fields){if(f.type==='address')c[f.name]=address(input[f.name],f.nonzero);else if(f.type==='boolean'){ensure(typeof input[f.name]==='boolean','Use a true/false value for '+f.name);c[f.name]=input[f.name];}else c[f.name]=integer(input[f.name],f);}
 const n=k=>BigInt(c[k]),forbidden=[manager,controller,hook].filter(Boolean).map(v=>address(v,true));
 ensure(BigInt(c.currency0)<BigInt(c.currency1),'Pool tokens must be in address order');
 const recipient=k=>ensure(!forbidden.includes(c[k]),k+' cannot be the manager, controller or hook');
 if(['pq-matched-donations','pq-lp-reward-epochs','pq-swap-rebate-epochs'].includes(template)){
  ensure(n('maxRate0')>0n||n('maxRate1')>0n,'Choose at least one positive campaign rate');recipient('unusedRecipient');
  if(template==='pq-lp-reward-epochs')ensure(n('maxRate0')*n('maxDuration')<=MAX_DELTA&&n('maxRate1')*n('maxDuration')<=MAX_DELTA,'Complete emissions must fit PoolManager donation accounting');
 }else if(template==='pq-milestone-vesting'){
  ensure([c.currency0,c.currency1].includes(c.grantToken),'Grant token must be one of the pool currencies');recipient('beneficiary');recipient('residualRecipient');
  ensure(n('startsAt')>BigInt(now)&&n('endsAt')>n('startsAt')&&n('requiredSeconds')<=n('endsAt')-n('startsAt'),'Use future ordered vesting times with enough qualifying time');
 }else if(template==='pq-batch-auction'){
  recipient('proceedsRecipient');recipient('unsoldRecipient');ensure(n('lotSize')*n('supplyLots')<=MAX,'Funded sale inventory exceeds uint256');
  const count=Number(c.priceCount);for(let i=0;i<8;i++){if(i<count)ensure(n('price'+i)>0n&&(i===0||n('price'+i)>n('price'+(i-1))),'Active auction prices must increase strictly');else ensure(n('price'+i)===0n,'Unused auction levels must be zero');}
  ensure(n('commitStart')>BigInt(now)&&n('commitEnd')>n('commitStart')&&n('revealEnd')>n('commitEnd')&&n('revealEnd')-n('commitStart')<=n('maxDuration'),'Use ordered future auction windows within maxDuration');
 }else if(template==='pq-revenue-roster'){
  const count=Number(c.recipientCount),seen=new Set();let sum=0n;
  for(let i=0;i<8;i++){if(i<count){ensure(c['recipient'+i]!==ZERO&&!seen.has(c['recipient'+i]),'Active revenue recipients must be nonzero and distinct');recipient('recipient'+i);ensure(n('weight'+i)>0n,'Active revenue weights must be positive');seen.add(c['recipient'+i]);sum+=n('weight'+i);}else ensure(c['recipient'+i]===ZERO&&n('weight'+i)===0n,'Unused revenue slots must be zero');}
  ensure(sum===10000n,'Revenue weights must sum exactly to10000bps');
 }
 return Object.freeze(c);
}

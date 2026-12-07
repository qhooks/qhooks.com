import {abiWord} from './abi-word.mjs';
import {OWNER_CALLS} from './owner-descriptors.mjs';
function ensure(ok,message){if(!ok)throw new TypeError(message);}
const normalized=v=>{
 if(typeof v==='number'){ensure(Number.isSafeInteger(v),'Integer exceeds safe JavaScript precision');return String(v);}
 return typeof v==='bigint'?v.toString():v;
};
function flatten(inputs,args){
 ensure(Array.isArray(args)&&args.length===inputs.length,'Owner arguments do not match the selected operation');const out=[];
 for(let i=0;i<inputs.length;i++){
  const item=inputs[i],value=args[i];
  if(item.type==='tuple')out.push(...flatten(item.components,value));
  else{ensure(!item.type.includes('[')&&item.type!=='bytes'&&item.type!=='string','Only the fixed static policy payload is supported');const text=typeof value==='string'&&value.startsWith('0X')?'0x'+value.slice(2).toLowerCase():value;
   out.push(abiWord(item.type,normalized(typeof text==='string'&&/^0x/i.test(text)?text.toLowerCase():text)));}
 }
 return out;
}
function proofParts(proof){
 const p=Array.isArray(proof)?proof:[proof?.nonce,proof?.validAfter,proof?.validUntil,proof?.wallet,proof?.pq];
 ensure(p.length===5&&typeof p[3]==='string'&&/^0x[0-9a-f]{130}$/i.test(p[3])&&typeof p[4]==='string'&&/^0x[0-9a-f]{15712}$/i.test(p[4]),'Both complete signatures are required');
 const head=[abiWord('uint256',normalized(p[0])),abiWord('uint64',normalized(p[1])),abiWord('uint64',normalized(p[2]))];
 ensure(BigInt(p[2])>BigInt(p[1]),'The proof validity window is empty');
 const bytes=hex=>{const raw=hex.slice(2).toLowerCase();return abiWord('uint256',String(raw.length/2))+raw.padEnd(Math.ceil(raw.length/64)*64,'0');};
 const wallet=bytes(p[3]),pq=bytes(p[4]);
 return head.join('')+abiWord('uint256','160')+abiWord('uint256',String(160+wallet.length/2))+wallet+pq;
}
function descriptor(template,method){const row=OWNER_CALLS[template];ensure(row&&Object.hasOwn(row,method),'Unknown owner operation');return row[method];}
export function encodePolicySchedule(template,args,proof){
 const d=descriptor(template,'schedule');const prefix=flatten(d.inputs.slice(0,-1),args),tail=proofParts(proof);
 return d.selector+prefix.join('')+abiWord('uint256',String((prefix.length+1)*32))+tail;
}
export function encodePolicyExecute(template,args){const d=descriptor(template,'execute');return d.selector+flatten(d.inputs,args).join('');}
export function encodePolicyCancel(template,proof){const d=descriptor(template,'cancel');return d.selector+abiWord('uint256','32')+proofParts(proof);}
export function encodePolicyDiscard(template){return descriptor(template,'discard').selector;}

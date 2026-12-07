import {hashABI,canonicalValues} from './policy-primitives.mjs';
const ZERO='0x'+'0'.repeat(64);
export const POLICY_TAGS=Object.freeze({31:'QHOOKS/TRADE-SIZE/REPLACE/1',32:'QHOOKS/CALENDAR/REPLACE/1',33:'QHOOKS/ORACLE/REPLACE/1',34:'QHOOKS/ELIGIBILITY/REPLACE/1',35:'QHOOKS/LPFLOOR/REPLACE/1',36:'QHOOKS/COOLDOWN/REPLACE/1'});
import {fail,address,word,integer,validateConfiguration} from './configuration.mjs';
export {fail,address,word,integer,validateConfiguration} from './configuration.mjs';
const hash=hashABI;
export function calendarHash(s){return hash(['string','uint64','uint64','uint8','uint32','uint32'],['QHOOKS/QTIME/SCHEDULE/1',...s]);}
export function policyOperation(kind,s,args){
 const prefix=['address','bytes32'],base=[address(s.hook),word(s.poolId)];let types,values;
 switch(kind){
  case 31:{const[v,old0,old1,next0,next1,at]=args;types=[...prefix,'uint256','uint128','uint128','uint128','uint128','uint128','uint128','uint64'];values=[...base,v,old0,old1,next0,next1,s.maximumCap0,s.maximumCap1,at];break;}
  case 32:{const[v,old,next,at]=args;types=[...prefix,'uint256','bytes32','bytes32','uint64','uint64','uint32','uint64'];values=[...base,v,calendarHash(old),calendarHash(next),s.earliestStart,s.latestEnd,s.minimumOpenSeconds,at];break;}
  case 33:{const[v,old,next,at]=args;types=[...prefix,'uint256','bytes32','address','bytes32','uint32','uint16','uint8','uint64'];values=[...base,v,old,...next,at];break;}
  case 34:{const[v,old,root,schema,at]=args;types=[...prefix,'uint256','bytes32','bytes32','bytes32','bytes32','address','uint64'];values=[...base,v,old,root,schema,s.credentialNamespace,s.router,at];break;}
  case 35:{const[v,old,floor,release,at]=args;types=[...prefix,'uint256','bytes32','uint128','uint64','uint128','uint64','uint64'];values=[...base,v,old,floor,release,s.maximumFloor,s.terminalExitAt,at];break;}
  case 36:{const[v,old,seconds,at]=args;types=[...prefix,'uint256','bytes32','uint32','uint32','address','uint64'];values=[...base,v,old,seconds,s.maximumCooldown,s.router,at];break;}
  default:fail('unknown_policy_action');
 }
 const tag=POLICY_TAGS[kind],canonical=canonicalValues(values);return Object.freeze({kind,tag,types:Object.freeze(types),values:Object.freeze(canonical),hash:hash(['string',...types],[tag,...canonical])});
}
export function cancellationOperation(kind,s){
 if(!Object.hasOwn(POLICY_TAGS,kind))fail('unknown_policy_action');const types=['uint256','address','bytes32','bytes32','uint64','uint64','uint256'];
 const values=[kind,address(s.hook),word(s.poolId),word(s.pendingOperation),s.pendingActivation,s.pendingExpiry,s.pendingAuthEpoch];
 return Object.freeze({kind:kind+1000,tag:'QHOOKS/EXPANSION/CANCEL/1',types,values:canonicalValues(values),hash:hash(['string',...types],['QHOOKS/EXPANSION/CANCEL/1',...values])});
}
export function proposalState(s,{now=Math.floor(Date.now()/1000)}={}){
 try{
  if(!s||typeof s.pendingOperation!=='string'||!/^0x[0-9a-f]{64}$/i.test(s.pendingOperation))return'unknown';
  if(s.pendingOperation.toLowerCase()===ZERO)return'none';
  if(BigInt(s.pendingAuthEpoch)!==BigInt(s.authEpoch))return'key-changed';
  if(BigInt(now)>=BigInt(s.pendingExpiry))return'expired';
  return BigInt(now)<BigInt(s.pendingActivation)?'notice':'executable';
 }catch{return'unknown';}
}
export function credentialLeaf({chainId,namespace,payer,expiresAt,schema}){
 return hash(['string','uint256','bytes32','address','uint64','bytes32'],['QHOOKS/MEMBER/1',integer(chainId,'uint256'),word(namespace),address(payer),integer(expiresAt,'uint64'),word(schema)]);
}
export function resolveReference(ref,ctx){
 const key=Object.keys(ref);if(key.length!==1||!['input','config','chain','ref','const'].includes(key[0]))fail('unknown_manifest_reference');
 if(key[0]==='const')return ref.const;const value=ctx[key[0]]?.[ref[key[0]]];if(value===undefined)fail('missing_manifest_reference');return value;
}
export function nestedStaticConstructor(inputs,flatValues){let index=0;const walk=xs=>xs.map(x=>{if(x.type==='tuple')return walk(x.components);if(x.type.includes('[')||x.type==='bytes'||x.type==='string')fail('constructor_is_not_static');return flatValues[index++];});const result=walk(inputs);if(index!==flatValues.length)fail('constructor_field_count');return result;}

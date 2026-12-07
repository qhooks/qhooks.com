import {keccak} from '/lab-deploy-core.mjs';
import {abiEncode} from '/full-launch/packages/launchpad/abi-encode.mjs';
const normalize=v=>{
 if(typeof v==='bigint')return v.toString();
 if(typeof v==='number'){if(!Number.isSafeInteger(v))throw new TypeError('Unsafe numeric policy field');return String(v);}
 return typeof v==='string'&&/^0x/i.test(v)?v.toLowerCase():v;
};
export function canonicalValues(values){return values.map(normalize);}
export function hashABI(types,values){return keccak(abiEncode(types,canonicalValues(values)));}

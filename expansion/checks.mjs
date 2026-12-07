// Fixed static readback checks, including getter arguments and tuple-word returns.
import{selector,encode,resolve,keccak,word}from'../lab-deploy-core.mjs';
const ensure=(v,m)=>{if(!v)throw new TypeError(m);};
export function assertExpansionInputs(artifact,inputs){
 ensure(artifact?.expansion?.version===1,'Not an expansion launch');
 ensure(typeof inputs?.owner==='string'&&inputs.owner.toLowerCase()===artifact.configuration.owner,'Owner changed since launch review');
 ensure(String(inputs.sqrtPriceX96)===artifact.configuration.sqrtPriceX96,'Initial price changed since launch review');
 ensure(typeof inputs.publicKey==='string'&&/^0x[0-9a-f]{64}$/i.test(inputs.publicKey)&&!/^0x0+$/i.test(inputs.publicKey),'Use the verified backup public key');return true;
}
export function expansionPlannedChecks(artifact,inputs,addresses){
 assertExpansionInputs(artifact,inputs);ensure(addresses?.hook,'Hook address is required');const c=artifact.configuration;
 const poolId=keccak('0x'+encode(['address','address','uint24','int24','address'],[c.currency0,c.currency1,c.poolFee,c.tickSpacing,addresses.hook]));
 const ctx={artifact,inputs,addresses:{...addresses,poolId}};
 return artifact.checks.map(x=>({contract:x.contract,read:x.read,to:ctx.addresses[x.contract],data:selector(x.read)+encode(x.types??[],(x.args??[]).map(a=>resolve(a,ctx))),expected:resolve(x.expect,ctx),returns:x.returns??'bytes32',word:x.word??0}));
}
export function expansionWordMatches(result,check){
 if(typeof result!=='string'||!/^0x(?:[0-9a-f]{64})+$/i.test(result)||!Number.isSafeInteger(check.word)||check.word<0)return false;
 const r=result.slice(2+check.word*64,2+(check.word+1)*64).toLowerCase();try{return r===word(check.returns,check.expected).toLowerCase();}catch{return false;}
}

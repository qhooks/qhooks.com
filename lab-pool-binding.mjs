import {selector} from './lab-deploy-core.mjs';
const ZERO32='0x'+'0'.repeat(64),ZERO_ADDRESS='0x'+'0'.repeat(40);
export function classifyPoolBinding(actual,expected){
 if(!/^0x[0-9a-f]{64}$/i.test(actual.boundPoolId??'')||!/^0x[0-9a-f]{40}$/i.test(actual.boundHook??''))throw new TypeError('Pool binding readback is unavailable');
 const id=actual.boundPoolId.toLowerCase(),hook=actual.boundHook.toLowerCase();
 if(id===ZERO32&&hook===ZERO_ADDRESS)return'pending';
 if(id===expected.poolId.toLowerCase()&&hook===expected.hook.toLowerCase())return'done';
 throw new TypeError('The observation adapter is bound to a different pool or hook. No further transaction will be sent.');
}
export async function poolBindingDone(transaction,request,{block='latest'}={}){
 if(!transaction.poolBinding)throw new TypeError('No reviewed pool-binding context');
 const results=await Promise.all(['boundPoolId()','boundHook()'].map(selector).map(data=>request('eth_call',[{to:transaction.to,data},block])));
 const [id,hook]=results;if(!/^0x[0-9a-f]{64}$/i.test(hook??''))throw new TypeError('Pool binding hook readback is unavailable');
 return classifyPoolBinding({boundPoolId:id,boundHook:'0x'+hook.slice(-40)},transaction.poolBinding)==='done';
}

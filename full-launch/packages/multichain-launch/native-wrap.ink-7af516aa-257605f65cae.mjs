// No caller-supplied route, target or dependency override on the public entry.
import {createLaunchDependencies} from './dependencies.ink-7af516aa-d4f783a773b5.mjs';
import {createNativeWrapCore} from './wrap-core.ink-7af516aa-a124aeb0a400.mjs';
export async function createNativeWrap({provider,session,chainId,amount,saved=null,save,onChange,clock,policyText}){
 const dependencies=await createLaunchDependencies({chainId,policyText});
 return createNativeWrapCore({provider,session,chainId,dependencies,amount,saved,save,onChange,clock});
}

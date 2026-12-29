// L129 additive candidate; not the current public entry.
// The public entry point has no dependency-guard override or skip option.
import {createLaunchActionAdmission} from './admission.ink-7af516aa-5949da287142.locks2-34a67f8211.mjs';
import {createLaunchActionExecution} from './l129-execution-core-r2.ink-7af516aa-b00ae4ba87b6.locks2-286f404e7d.mjs';
export async function createConnectedLaunchAction({provider,session,context,policyText,toolkitText,metadataText,tokenFields,fields,signer=null,saved=null,save,onChange,clock}){
 const admission=await createLaunchActionAdmission({context,policyText,toolkitText,metadataText,tokenFields});
 return createLaunchActionExecution({provider,session,context,admission,fields,signer,saved,save,onChange,clock});
}

// L129 additive candidate; not the current public entry.
// Public six-chain dispatcher. The five accepted non-shared-balance paths are
// unchanged; Arc adds a native/USDC combined reserve gate. No service overrides.
import {createLaunchWorkspace as createStandardWorkspace} from './l129-workspace-complete-r2.locks2-c006180dd5.mjs';
import {createLaunchWorkspaceCore as createArcWorkspace} from './l129-workspace-arc-compatible-core-r2.locks2-20cf795172.mjs';
import {createLaunchDependencies} from './dependencies.locks2-66c1239dba.mjs';
import {createTokenDeployment} from '../token-launch/deployment.locks2-8011221e4c.mjs';
import {createLaunchDeployment} from './deployment.locks2-4c039412ba.mjs';
import {createConnectedLaunchAction} from './actions/l129-connected-r2.locks2-33d6bf0a09.mjs';
export async function createLaunchWorkspace({provider,session,chainId,owner,fields,publicKey,signer=null,saved=null,save,onChange,clock,toolkitText,metadataText,tokenText,policyText}){
 const options={provider,session,chainId,owner,fields,publicKey,signer,saved,save,onChange,clock,toolkitText,metadataText,tokenText};
 if(chainId!=='5042')return createStandardWorkspace({...options,policyText});
 const services={dependencies:id=>createLaunchDependencies({chainId:id,policyText}),token:createTokenDeployment,deployment:createLaunchDeployment,action:args=>createConnectedLaunchAction({...args,policyText})};
 return createArcWorkspace({...options,services});
}

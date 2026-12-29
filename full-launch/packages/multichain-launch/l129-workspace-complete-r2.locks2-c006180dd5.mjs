// L129 additive candidate; not the current public entry.
// Public live-page entry. Production dependencies and services remain fixed.
import {createLaunchWorkspaceCore} from './l129-workspace-complete-core-r2.locks2-669730d601.mjs';
import {createLaunchDependencies} from './dependencies.locks2-66c1239dba.mjs';
import {selectedPair} from './stock-pairs.locks2-9f31e879e1.mjs';
import {createTokenDeployment} from '../token-launch/deployment.locks2-8011221e4c.mjs';
import {createLaunchDeployment} from './deployment.locks2-4c039412ba.mjs';
import {createConnectedLaunchAction} from './actions/l129-connected-r2.locks2-33d6bf0a09.mjs';
export async function createLaunchWorkspace({provider,session,chainId,owner,fields,publicKey,signer=null,saved=null,save,onChange,clock,toolkitText,metadataText,tokenText,policyText}){
 const services={dependencies:id=>createLaunchDependencies({chainId:id,policyText,quote:selectedPair(id)}),token:createTokenDeployment,deployment:createLaunchDeployment,action:args=>createConnectedLaunchAction({...args,policyText})};
 return createLaunchWorkspaceCore({provider,session,chainId,owner,fields,publicKey,signer,saved,save,onChange,clock,toolkitText,metadataText,tokenText,services});
}

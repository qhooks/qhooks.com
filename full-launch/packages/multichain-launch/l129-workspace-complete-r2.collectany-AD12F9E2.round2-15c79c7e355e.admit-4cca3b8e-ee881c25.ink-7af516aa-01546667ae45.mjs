// L129 additive candidate; not the current public entry.
// Public live-page entry. Production dependencies and services remain fixed.
import {createLaunchWorkspaceCore} from './l129-workspace-complete-core-r2.collectany-56FB56C8.round2-c3f404ec98d8.admit-4cca3b8e-16931109.ink-7af516aa-db74e27cc8c0.mjs';
import {createLaunchDependencies} from './dependencies.ink-7af516aa-d4f783a773b5.mjs';
import {selectedPair} from './stock-pairs.mjs';
import {createTokenDeployment} from '../token-launch/deployment.ink-7af516aa-e7451e8b4cc8.mjs';
import {createLaunchDeployment} from './deployment.ink-7af516aa-bb3523a802d7.mjs';
import {createConnectedLaunchAction} from './actions/l129-connected-r2.ink-7af516aa-3c47a856f3d5.mjs';
export async function createLaunchWorkspace({provider,session,chainId,owner,fields,publicKey,signer=null,saved=null,save,onChange,clock,toolkitText,metadataText,tokenText,policyText}){
 const services={dependencies:id=>createLaunchDependencies({chainId:id,policyText,quote:selectedPair(id)}),token:createTokenDeployment,deployment:createLaunchDeployment,action:args=>createConnectedLaunchAction({...args,policyText})};
 return createLaunchWorkspaceCore({provider,session,chainId,owner,fields,publicKey,signer,saved,save,onChange,clock,toolkitText,metadataText,tokenText,services});
}

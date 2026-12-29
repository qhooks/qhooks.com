// L129 additive candidate; not the current public entry.
// Public live-page entry. Production dependencies and services remain fixed.
import {createLaunchWorkspaceCore} from './l129-workspace-complete-core-r2.locks-56fb56c8d5.multi-05435ffce7.poolfee-83d73288f157.collectany-C088AC09.round2-4d2c706bcbbf.admit-4cca3b8e-eef125e0.ink-7af516aa-28e845b3aa09.locks2-ce21df67cc.mjs';
import {createLaunchDependencies} from './dependencies.ink-7af516aa-d4f783a773b5.locks2-91f2a34e03.mjs';
import {selectedPair} from './stock-pairs.locks2-9f31e879e1.mjs';
import {createTokenDeployment} from '../token-launch/deployment.ink-7af516aa-e7451e8b4cc8.locks2-98485badba.mjs';
import {createLaunchDeployment} from './deployment.ink-7af516aa-bb3523a802d7.locks2-bad8a2f8c5.mjs';
import {createConnectedLaunchAction} from './actions/l129-connected-r2.ink-7af516aa-3c47a856f3d5.locks2-f3c8dd324a.mjs';
export async function createLaunchWorkspace({provider,session,chainId,owner,fields,publicKey,signer=null,saved=null,save,onChange,clock,toolkitText,metadataText,tokenText,policyText}){
 const services={dependencies:id=>createLaunchDependencies({chainId:id,policyText,quote:selectedPair(id)}),token:createTokenDeployment,deployment:createLaunchDeployment,action:args=>createConnectedLaunchAction({...args,policyText})};
 return createLaunchWorkspaceCore({provider,session,chainId,owner,fields,publicKey,signer,saved,save,onChange,clock,toolkitText,metadataText,tokenText,services});
}

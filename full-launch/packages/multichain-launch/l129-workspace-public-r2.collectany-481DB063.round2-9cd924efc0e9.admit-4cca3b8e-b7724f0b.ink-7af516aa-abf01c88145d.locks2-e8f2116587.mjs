// L129 additive candidate; not the current public entry.
// Public six-chain dispatcher. The five accepted non-shared-balance paths are
// unchanged; Arc adds a native/USDC combined reserve gate. No service overrides.
import {createLaunchWorkspace as createStandardWorkspace} from './l129-workspace-complete-r2.collectany-AD12F9E2.round2-15c79c7e355e.admit-4cca3b8e-ee881c25.ink-7af516aa-01546667ae45.locks2-25f2cb5790.mjs';
import {createLaunchWorkspaceCore as createArcWorkspace} from './l129-workspace-arc-compatible-core-r2.collectany-F0C94EDB.round2-7c895f5c2ede.admit-4cca3b8e-fbe21e3f.ink-7af516aa-7509b4c61e6f.locks2-31dfa56af5.mjs';
import {createLaunchDependencies} from './dependencies.ink-7af516aa-d4f783a773b5.locks2-91f2a34e03.mjs';
import {createTokenDeployment} from '../token-launch/deployment.ink-7af516aa-e7451e8b4cc8.locks2-98485badba.mjs';
import {createLaunchDeployment} from './deployment.ink-7af516aa-bb3523a802d7.locks2-bad8a2f8c5.mjs';
import {createConnectedLaunchAction} from './actions/l129-connected-r2.ink-7af516aa-3c47a856f3d5.locks2-f3c8dd324a.mjs';
export async function createLaunchWorkspace({provider,session,chainId,owner,fields,publicKey,signer=null,saved=null,save,onChange,clock,toolkitText,metadataText,tokenText,policyText}){
 const options={provider,session,chainId,owner,fields,publicKey,signer,saved,save,onChange,clock,toolkitText,metadataText,tokenText};
 if(chainId!=='5042')return createStandardWorkspace({...options,policyText});
 const services={dependencies:id=>createLaunchDependencies({chainId:id,policyText}),token:createTokenDeployment,deployment:createLaunchDeployment,action:args=>createConnectedLaunchAction({...args,policyText})};
 return createArcWorkspace({...options,services});
}

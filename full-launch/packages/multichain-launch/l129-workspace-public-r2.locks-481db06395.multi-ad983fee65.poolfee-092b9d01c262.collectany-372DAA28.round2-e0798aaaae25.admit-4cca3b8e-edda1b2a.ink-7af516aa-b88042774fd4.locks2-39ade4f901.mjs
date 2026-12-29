// L129 additive candidate; not the current public entry.
// Public six-chain dispatcher. The five accepted non-shared-balance paths are
// unchanged; Arc adds a native/USDC combined reserve gate. No service overrides.
import {createLaunchWorkspace as createStandardWorkspace} from './l129-workspace-complete-r2.locks-ad12f9e287.multi-098cc2abfa.poolfee-fa211ab354e3.collectany-483A37AE.round2-c4ce5793c39b.admit-4cca3b8e-b2af0e58.ink-7af516aa-8c7210057314.locks2-9aeefb45ca.mjs';
import {createLaunchWorkspaceCore as createArcWorkspace} from './l129-workspace-arc-compatible-core-r2.locks-f0c94edb67.multi-c6b35a63ba.poolfee-1e52d444b2df.collectany-47AFE72E.round2-06d8953168ca.admit-4cca3b8e-8a6150b0.ink-7af516aa-c6b58f98afc4.locks2-f4f55ef425.mjs';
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

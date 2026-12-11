import {Interface,keccak256,ZeroAddress} from '../vendor/ethers.mjs';
const iface=new Interface(['function masterCopy() view returns(address)','function getOwners() view returns(address[])','function getThreshold() view returns(uint256)']);
const need=(v,m)=>{if(!v)throw Error(m);},eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
export const MONAD_TEAM_SAFE='0x2b1Cf7c4071A98A59709166DFA73C7acb7E83E71';
export async function verifyRecipientSafe(policy,rpc){
 need(policy?.chainId===143&&eq(policy.recipient,MONAD_TEAM_SAFE),'Wrong Monad team Safe');
 need(BigInt(await rpc('eth_chainId',[]))===143n,'Check the Safe on Monad');
 const code=await rpc('eth_getCode',[policy.recipient,'latest']);
 need(code!=='0x','Deploy the team Safe on Monad in the Safe app before this step');
 need(keccak256(code)===policy.proxyRuntimeHash,'Recipient does not have the pinned Safe proxy code on Monad');
 const read=async name=>iface.decodeFunctionResult(name,await rpc('eth_call',[{to:policy.recipient,data:iface.encodeFunctionData(name)},'latest']))[0];
 const singleton=await read('masterCopy');need(eq(singleton,policy.singleton),'Safe singleton differs from the Base reference');
 const implementation=await rpc('eth_getCode',[singleton,'latest']);need(implementation!=='0x'&&keccak256(implementation)===policy.singletonRuntimeHash,'Safe singleton code differs on Monad');
 const owners=Array.from(await read('getOwners')),threshold=await read('getThreshold');
 need(threshold>0n&&threshold<=BigInt(owners.length)&&owners.every(a=>!eq(a,ZeroAddress))&&new Set(owners.map(a=>a.toLowerCase())).size===owners.length,'Team Safe is not initialized on Monad');
 need(Array.isArray(policy.baseOwners)&&owners.map(a=>a.toLowerCase()).sort().join()===policy.baseOwners.map(a=>a.toLowerCase()).sort().join()&&String(threshold)===String(policy.baseThreshold),'Monad Safe owners or threshold differ from the reviewed Base Safe');
 return {recipient:policy.recipient,singleton,owners,threshold:String(threshold)};
}
export function requireMonadGo(plan){if(plan.chainId===143)need(plan.releaseGate?.claudeGo===true,'Waiting for Claude GO before Monad deployment signing');}

const ensure=(ok,m)=>{if(!ok)throw new TypeError(m);};
export async function verifyLabChainPolicy(artifact,request){
 if(artifact.buildFormat!=='generic-static-v2')return null;
 const c=artifact.chain;ensure(c?.chainId===artifact.chainId&&/^0x[a-f0-9]{40}$/i.test(c.poolManager)&&/^0x[a-f0-9]{40}$/i.test(c.stateView?.address)&&/^0x[a-f0-9]{40}$/i.test(c.deterministicDeployer),'Complete pinned chain policy is required');
 const policy=[['PoolManager',c.poolManager,c.managerRuntimeSha256],['StateView',c.stateView.address,c.stateView.runtimeSha256],['Deterministic deployer',c.deterministicDeployer,c.deterministicDeployerRuntimeSha256]];for(const[, ,hash]of policy)ensure(/^[a-f0-9]{64}$/.test(hash),'Pinned runtime hash is required');
 ensure(BigInt(await request('eth_chainId',[]))===BigInt(c.chainId),'Read provider is on the wrong chain');const block=await request('eth_getBlockByNumber',['latest',false]);ensure(block&&/^0x[a-f0-9]+$/i.test(block.number)&&/^0x[a-f0-9]{64}$/i.test(block.hash),'Canonical chain block is unavailable');
 await Promise.all(policy.map(async([name,address,expected])=>{const code=await request('eth_getCode',[address,block.number]);ensure(typeof code==='string'&&/^0x(?:[a-f0-9]{2})+$/i.test(code),name+' code is unavailable');const bytes=Uint8Array.from(code.slice(2).match(/../g),x=>parseInt(x,16)),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');ensure(digest===expected,name+' runtime differs from the immutable launch policy');}));
 const again=await request('eth_getBlockByNumber',[block.number,false]);ensure(again?.hash===block.hash,'The chain observation reorganized. Review again');return{number:block.number,hash:block.hash};
}

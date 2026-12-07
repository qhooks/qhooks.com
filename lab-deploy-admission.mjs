const ensure=(ok,message)=>{if(!ok)throw new TypeError(message);};
export function admitLabBuild(a,req,computedHash,{keyless=false}={}){
 ensure(a?.kind==='qhooks-lab-deploy-build'&&a.schemaVersion===1,'Not a supported Lab deployment build');
 ensure(keyless||a.profile==='SLH-DSA-SHA2-128s','This launch requires the SLH-DSA-SHA2-128s profile');
 ensure(typeof computedHash==='string'&&/^[a-f0-9]{64}$/.test(computedHash)&&computedHash===a.buildHash,'The build manifest did not check out');
 ensure(a.chainId===req.chainId&&a.template===req.template,'The build changed the selected chain or template');
 ensure(a.chain&&/^0x[0-9a-f]{40}$/i.test(a.chain.poolManager)&&typeof a.chain.name==='string','Chain-bound manager required');
 ensure(Array.isArray(a.plan)&&a.plan.length>0&&a.plan.length<=32&&Array.isArray(a.checks)&&a.checks.length<=128,'Bounded deployment plan and readback checks required');
 ensure(a.contracts&&Object.keys(a.contracts).length>0&&Object.keys(a.contracts).length<=16,'Bounded contract manifest required');
 for(const c of Object.values(a.contracts)){
  ensure(typeof c.name==='string'&&c.name.length<=100,'Contract name required');
  ensure(typeof c.bytecode==='string'&&/^0x(?:[a-f0-9]{2})+$/i.test(c.bytecode)&&c.bytecode.length<=98306,'Creation code exceeds the EVM admission limit');
  ensure(typeof c.deployedBytecode==='string'&&/^0x(?:[a-f0-9]{2})+$/i.test(c.deployedBytecode)&&c.deployedBytecode.length<=49154,'Runtime code exceeds the EVM admission limit');
  const ranges=c.immutables??[],size=(c.deployedBytecode.length-2)/2;ensure(Array.isArray(ranges)&&ranges.length<=64&&ranges.every(group=>Array.isArray(group)&&group.length>0&&group.length<=512&&group.every(pair=>Array.isArray(pair)&&pair.length===2&&Number.isSafeInteger(pair[0])&&pair[0]>=0&&pair[1]===32&&pair[0]+pair[1]<=size)),'The capture has invalid immutable-reference positions');
 }
 for(const[name,value]of Object.entries(req)){
  const actual=a.configuration?.[name];
  ensure(actual!=null&&(/^0x[0-9a-f]+$/i.test(value)?String(actual).toLowerCase()===value.toLowerCase():String(actual)===value),'The build changed '+name+'. No key or wallet approval is requested.');
 }
 return a;
}

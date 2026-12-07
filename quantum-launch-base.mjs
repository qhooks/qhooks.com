import {buildHash} from './lab-deploy-core.mjs';
export const CHAIN_POLICY=[{"chainId":"8453","name":"Base","poolManager":"0x498581ff718922c3f8e6a244956af099b2652b2b","managerRuntimeSha256":"b08ceda0478797f4a64fa9a089a97290411d71ce00131ccf599412210c191868"},{"chainId":"4663","name":"Robinhood Chain","poolManager":"0x8366a39cc670b4001a1121b8f6a443a643e40951","managerRuntimeSha256":"6eb21c69298b064e37fcf8089a941ae096fe08c0f179b2d399567aef1b10585b"},{"chainId":"1","name":"Ethereum","poolManager":"0x000000000004444c5dc75cb358380d2e3de08a90","managerRuntimeSha256":"3316c7b1c67095ef6fc9b7e62fc754ad1e46e1c9119564ea4f5615a252af893e"},{"chainId":"42161","name":"Arbitrum One","poolManager":"0x360e68faccca8ca495c1b759fd9eee466db9fb32","managerRuntimeSha256":"395c56a54ab2e08c7314e529c1be825d4443f80ccf4c0979a9a8e6847490b00b"},{"chainId":"56","name":"BNB Chain","poolManager":"0x28e2ea090877bf75740558f6bfb36a5ffee9e9df","managerRuntimeSha256":"694a431d81b6da55c8d75d0df8b3959ef088bb2f92b3281ada188e02c2e760f2"}];
const CHAINS={"8453":{"name":"Base","poolManager":"0x498581ff718922c3f8e6a244956af099b2652b2b"},"4663":{"name":"Robinhood Chain","poolManager":"0x8366a39cc670b4001a1121b8f6a443a643e40951"},"1":{"name":"Ethereum","poolManager":"0x000000000004444c5dc75cb358380d2e3de08a90"},"42161":{"name":"Arbitrum One","poolManager":"0x360e68faccca8ca495c1b759fd9eee466db9fb32"},"56":{"name":"BNB Chain","poolManager":"0x28e2ea090877bf75740558f6bfb36a5ffee9e9df"}};
const SALTS={verifier:'0x56046fa8c1e71746a56390c828e9a70302b9474f3d7f9ffb8ed29cd2ec4f2479',instance:'0xc0bc1dcede438ece015a63100519eda9e1fab19538b0a48835354eed9c98037a'};
export const CAPTURE_INDEX={"creator":{"asset":"/quantum-captures/7e51e5830e580a290392506d281d626d45503ce631b0758018f71b5c4aa0a3b3.json","sha256":"44edd0f7986fde73d766b80780ec71ad707152a7d26906f2a36f2bc5807e6741","captureId":"7e51e5830e580a290392506d281d626d45503ce631b0758018f71b5c4aa0a3b3","title":"Creator Revenue","sourceInputSha256":"624f617363fb41cffce5b0442fd7fabd65bbec5416593d6bfb125446652211fa","roles":["hook","vault","verifier"],"bytes":290703},"split":{"asset":"/quantum-captures/edee3bf1416ce610b458fa6601f04e79598ad766f25c74d09880a16e0ded499c.json","sha256":"f11cc4d884ce5f0282b0dba0b727b67f0591c102fe72f2ea3fd1858ff56b755d","captureId":"edee3bf1416ce610b458fa6601f04e79598ad766f25c74d09880a16e0ded499c","title":"Revenue Split","sourceInputSha256":"e331b090889dc85b7b552d903bfb909f30e987faa46d6639cebe47c1bf6ec15d","roles":["hook","vault","vaultB","verifier"],"bytes":300216},"price-band":{"asset":"/quantum-captures/56985c54f459608f304adfc5770fcc4d57a7b00f4fa430bf41e5814d76f330a0.json","sha256":"5d207b4e12ce17e80467a66f9c13f061aa26bfff6f221ed9505f2e322f4c0939","captureId":"56985c54f459608f304adfc5770fcc4d57a7b00f4fa430bf41e5814d76f330a0","title":"Price Bands","sourceInputSha256":"4d2d5f53d5945d2f56c603ca673849bda6bcae664291ce0d74873bef32cb71d0","roles":["controller","hook","verifier"],"bytes":321573},"volume-epoch":{"asset":"/quantum-captures/1383946ed9b1494a2878e266433cd220b5cab96eba7dbd42ba01e30248aea9cb.json","sha256":"c045bdd8764dec8f0ef4c1268f8b1afdd2147e5fdbcf876bd7fca1bfd01ffbcb","captureId":"1383946ed9b1494a2878e266433cd220b5cab96eba7dbd42ba01e30248aea9cb","title":"Volume Epochs","sourceInputSha256":"48c066ed5a073e164dfbef40791977d870a7b4b50dcfe851a78fe9cb2734f18f","roles":["controller","hook","verifier"],"bytes":301523},"circuit":{"asset":"/quantum-captures/4f9918015125e218abbcfbe64d2d21c7babb4df13861c2092e7bbe9c9b46c6af.json","sha256":"a21e9544693590001ea670ed2b082058625b240480270fb94341f6e9c12c3148","captureId":"4f9918015125e218abbcfbe64d2d21c7babb4df13861c2092e7bbe9c9b46c6af","title":"Circuit Recovery","sourceInputSha256":"8465337eac125cad482315fa4fe7f1d8e63d07a199ea128ff46f301b8b757f1d","roles":["controller","hook","verifier"],"bytes":291976},"dynamic-fee":{"asset":"/quantum-captures/48825736dc8764331cbcfe7bd6627cca7770b0dabb78d06184f449b770a9bd7c.json","sha256":"e724b25dd0ffc11c9abf85240d16ab0e49ca024c8071216bc5b38ded9ffcf3ec","captureId":"48825736dc8764331cbcfe7bd6627cca7770b0dabb78d06184f449b770a9bd7c","title":"Dynamic Fees","sourceInputSha256":"a2fca693275370dd015019ba06a87d2d25bd0c04a533afbefe2f1da4f2f72873","roles":["controller","hook","verifier"],"bytes":331609},"directional-fee":{"asset":"/quantum-captures/d6697de76c78cafe4953cd8170fd6f1a0ec68451d2eaa2fd2713264507bedf0c.json","sha256":"10c219114ba46b0b7aad261e8caac4b9021fc191b6f2ce787e23ef1c96935f8c","captureId":"d6697de76c78cafe4953cd8170fd6f1a0ec68451d2eaa2fd2713264507bedf0c","title":"Directional Fees","sourceInputSha256":"b28d741c81b77cb6cf88e8921858d7895fbc27280ddeb4a6bbc1fa4370b11718","roles":["controller","hook","verifier"],"bytes":320657}};
export const TEMPLATE_CATALOG={"kind":"qhooks-quantum-launch-templates","schemaVersion":1,"profile":"SLH-DSA-SHA2-128s","recoveryDays":90,"chains":[{"chainId":"8453","name":"Base","poolManager":"0x498581ff718922c3f8e6a244956af099b2652b2b","managerRuntimeSha256":"b08ceda0478797f4a64fa9a089a97290411d71ce00131ccf599412210c191868","stateView":{"address":"0xa3c0c9b65bad0b08107aa264b0f3db444b867a71","runtimeSha256":"bd50437a34de4e1e9536bc7c8495c514b4a3b457ae5f68b1195ce58951c14689"},"deterministicDeployer":"0x4e59b44847b379578588920ca78fbf26c0b4956c","deterministicDeployerRuntimeSha256":"e0af82ad2e5188285db8ba0b2ae054d13f0fd4fe325c48c7f2dace48454404b9"},{"chainId":"4663","name":"Robinhood Chain","poolManager":"0x8366a39cc670b4001a1121b8f6a443a643e40951","managerRuntimeSha256":"6eb21c69298b064e37fcf8089a941ae096fe08c0f179b2d399567aef1b10585b","stateView":{"address":"0xf3334192d15450cdd385c8b70e03f9a6bd9e673b","runtimeSha256":"60cd24035661345b74c14895a641420f2598f910e376fb3f115bbd6bf504c8c0"},"deterministicDeployer":"0x4e59b44847b379578588920ca78fbf26c0b4956c","deterministicDeployerRuntimeSha256":"e0af82ad2e5188285db8ba0b2ae054d13f0fd4fe325c48c7f2dace48454404b9"},{"chainId":"1","name":"Ethereum","poolManager":"0x000000000004444c5dc75cb358380d2e3de08a90","managerRuntimeSha256":"3316c7b1c67095ef6fc9b7e62fc754ad1e46e1c9119564ea4f5615a252af893e","stateView":{"address":"0x7ffe42c4a5deea5b0fec41c94c136cf115597227","runtimeSha256":"afb76fbf22525470301fdd914354516e10e64e11872c773ee33b1834e1beb2ef"},"deterministicDeployer":"0x4e59b44847b379578588920ca78fbf26c0b4956c","deterministicDeployerRuntimeSha256":"e0af82ad2e5188285db8ba0b2ae054d13f0fd4fe325c48c7f2dace48454404b9"},{"chainId":"42161","name":"Arbitrum One","poolManager":"0x360e68faccca8ca495c1b759fd9eee466db9fb32","managerRuntimeSha256":"395c56a54ab2e08c7314e529c1be825d4443f80ccf4c0979a9a8e6847490b00b","stateView":{"address":"0x76fd297e2d437cd7f76d50f01afe6160f86e9990","runtimeSha256":"649f6a15dd1da5c251ceba5a9aceae6e604b8148e1dc1cb3a16ff13d146b83a0"},"deterministicDeployer":"0x4e59b44847b379578588920ca78fbf26c0b4956c","deterministicDeployerRuntimeSha256":"e0af82ad2e5188285db8ba0b2ae054d13f0fd4fe325c48c7f2dace48454404b9"},{"chainId":"56","name":"BNB Chain","poolManager":"0x28e2ea090877bf75740558f6bfb36a5ffee9e9df","managerRuntimeSha256":"694a431d81b6da55c8d75d0df8b3959ef088bb2f92b3281ada188e02c2e760f2","stateView":{"address":"0xd13dd3d6e93f276fafc9db9e6bb47c1180aee0c4","runtimeSha256":"5b68d1a1378521f362a73e02c16476422aabe23348b878cd3aab0529b874d9a5"},"deterministicDeployer":"0x4e59b44847b379578588920ca78fbf26c0b4956c","deterministicDeployerRuntimeSha256":"e0af82ad2e5188285db8ba0b2ae054d13f0fd4fe325c48c7f2dace48454404b9"}],"templates":[{"id":"creator","template":"creator","title":"Creator Revenue","quantumId":"qcreator-fee-pq-vault","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"owner","label":"Owner wallet","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"feeBps","label":"Creator fee (basis points)","type":"integer","abiType":"uint16","required":true,"valueType":"string"},{"name":"poolFee","label":"Pool fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"},{"id":"split","template":"split","title":"Revenue Split","quantumId":"qrevenue-split-pq-vaults","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"owner","label":"Owner wallet","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"ownerB","label":"Second beneficiary wallet","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"publicKeyB","label":"Second beneficiary quantum public key","type":"hex","abiType":"bytes32","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"feeBps","label":"Creator fee (basis points)","type":"integer","abiType":"uint16","required":true,"valueType":"string"},{"name":"shareBps","label":"First beneficiary share (basis points)","type":"integer","abiType":"uint16","required":true,"valueType":"string"},{"name":"poolFee","label":"Pool fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"},{"id":"price-band","template":"price-band","title":"Price Bands","quantumId":"qprice-band-pq-governance","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"poolFee","label":"Pool fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"},{"name":"minSqrtPriceX96","label":"Lower square-root price (Q64.96)","type":"integer","abiType":"uint160","required":true,"valueType":"string"},{"name":"maxSqrtPriceX96","label":"Upper square-root price (Q64.96)","type":"integer","abiType":"uint160","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"},{"id":"volume-epoch","template":"volume-epoch","title":"Volume Epochs","quantumId":"qvolume-epochs-pq-renewal","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"poolFee","label":"Pool fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"},{"name":"epochSeconds","label":"Volume epoch duration (seconds)","type":"integer","abiType":"uint64","required":true,"valueType":"string"},{"name":"initialStartsAt","label":"First epoch start (Unix seconds)","type":"integer","abiType":"uint64","required":true,"valueType":"string"},{"name":"initialEndsAt","label":"First epoch end (Unix seconds)","type":"integer","abiType":"uint64","required":true,"valueType":"string"},{"name":"initialCap0For1","label":"First-direction raw-token budget","type":"integer","abiType":"uint128","required":true,"valueType":"string"},{"name":"initialCap1For0","label":"Second-direction raw-token budget","type":"integer","abiType":"uint128","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"},{"id":"circuit","template":"circuit","title":"Circuit Recovery","quantumId":"qcircuit-recovery-pq-resume","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"poolFee","label":"Pool fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"},{"name":"cooldownSeconds","label":"Circuit cooldown (seconds)","type":"integer","abiType":"uint64","required":true,"valueType":"string"},{"name":"initialThreshold0For1","label":"First-direction raw-token threshold","type":"integer","abiType":"uint128","required":true,"valueType":"string"},{"name":"initialThreshold1For0","label":"Second-direction raw-token threshold","type":"integer","abiType":"uint128","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"},{"id":"dynamic-fee","template":"dynamic-fee","title":"Dynamic Fees","quantumId":"qdynamic-fee-pq-governance","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"},{"name":"initialLpFee","label":"Initial LP fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"maxLpFee","label":"Permanent LP fee ceiling (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"},{"id":"directional-fee","template":"directional-fee","title":"Directional Fees","quantumId":"qdirectional-fees-pq-schedules","fields":[{"name":"projectName","label":"Project name","type":"text","required":true,"valueType":"string"},{"name":"currency0","label":"First currency (lower address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"currency1","label":"Second currency (higher address)","type":"address","abiType":"address","required":true,"valueType":"string"},{"name":"tickSpacing","label":"Tick spacing","type":"integer","abiType":"int24","required":true,"valueType":"string"},{"name":"initialFee0For1","label":"First-direction LP fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"initialFee1For0","label":"Second-direction LP fee (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"},{"name":"maxLpFee","label":"Permanent LP fee ceiling (pips)","type":"integer","abiType":"uint24","required":true,"valueType":"string"}],"requiresKey":true,"protectedScope":"named policy or claim action","buildPath":"/api/lab/deploy/build"}],"existingEighth":{"id":"graduation","title":"Liquidity Migration","href":"/graduation-studio","profile":"SLH-DSA-SHA2-128s"}};
const ZERO='0x0000000000000000000000000000000000000000';
const DYNAMIC_FEE_FLAG=8388608;

const ensure=(ok,m)=>{if(!ok)throw new TypeError(m);};
function plainObject(input,keys){
 ensure(input&&typeof input==='object'&&!Array.isArray(input)&&Object.getPrototypeOf(input)===Object.prototype,'Configuration must be an object');
 const own=Reflect.ownKeys(input);
 ensure(own.length===keys.length&&own.every(k=>keys.includes(k)),'Configuration fields must be exactly: '+keys.join(', '));
 for(const k of own)ensure(typeof Object.getOwnPropertyDescriptor(input,k).value==='string','All fields must be strings');
 return input;
}
function decimal(input,key,min,max){
 const v=input[key];ensure(/^(0|[1-9][0-9]{0,8})$/.test(v),'Invalid '+key);
 const n=Number(v);ensure(n>=min&&n<=max,key+' out of range');return n;
}
/// Integers too large for `decimal` (sqrt prices, raw-unit budgets, timestamps); returned as a decimal string.
function big(input,key,min,max){
 const v=input[key];ensure(/^(0|[1-9][0-9]{0,77})$/.test(v),'Invalid '+key);
 const n=BigInt(v);ensure(n>=BigInt(min)&&n<=BigInt(max),key+' out of range');return n.toString();
}
const MIN_SQRT=4295128739n,MAX_SQRT=1461446703485210103287273052203988822378723970342n,U64=(1n<<64n)-1n,U128=(1n<<128n)-1n;
function addr(input,key,{zeroOk=false}={}){
 const v=input[key];ensure(/^0x[0-9a-fA-F]{40}$/.test(v),'Invalid '+key);
 const a=v.toLowerCase();ensure(zeroOk||a!==ZERO,key+' must not be the zero address');return a;
}
function common(input){
 const projectName=input.projectName.trim();
 ensure(/^[A-Za-z0-9][A-Za-z0-9 _.-]{0,63}$/.test(projectName),'Project name: 1–64 letters, numbers, spaces, dots, dashes or underscores');
 ensure(Object.hasOwn(CHAINS,input.chainId),'Choose Base, Robinhood Chain, Ethereum, Arbitrum One or BNB Chain');
 return {projectName,chainId:input.chainId};
}
const lit=a=>`address(uint160(${BigInt(a).toString()}))`;

const VERIFIER_STEP=Object.freeze({id:'verifier',kind:'create2',contract:'verifier',salt:{const:'verifier'},args:[],types:[],shared:true,
 label:'Post-quantum signature verifier',detail:'SLH-DSA-SHA2-128s, shared by every Lab deployment on this chain. Skipped when it already exists.'});

/// A governed template on the SLH-DSA two-key path: a generated controller (bound to the chain's PoolManager, the
/// pair and the policy) created at the shared instance salt, the owner-only `deployHook` at a salt mined for the
/// hook's permission bits, then the pool. `extra` are the template's own fields after the pair; `ctor` the
/// controller constructor's extra arguments in order; `hookArgs` the hook constructor after (manager, c0, c1).
function governed(g){
 const fields=['template','projectName','chainId','currency0','currency1',...g.extra];
 const lits=(d)=>g.ctor.map(([t,k])=>t==='int24'||t==='uint24'?String(d[k]):String(d[k])).join(',\n            ');
 return Object.freeze({
  title:g.title,sources:g.id,fields,
  validate(input){
   const c=common(input),currency0=addr(input,'currency0',{zeroOk:true}),currency1=addr(input,'currency1');
   ensure(BigInt(currency0)<BigInt(currency1),'currency0 must be the lower token address (native ETH/BNB is 0x000…000)');
   return {template:g.id,...c,currency0,currency1,...g.validate(input)};
  },
  source(d){
   const name='Configured'+g.controllerFile.replace('SlhController','Controller');
   return {['src/lab-public/'+name+'.sol']:`// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {${g.controllerFile}} from './${g.controllerFile}.sol';
import {IPoolManager} from '@uniswap/v4-core/src/interfaces/IPoolManager.sol';

/// Generated by the QHooks Lab (${g.title}) for ${CHAINS[d.chainId].name}, chain ${d.chainId}.
/// Bound to that chain's Uniswap v4 PoolManager and one token pair; every policy change needs the owner wallet and
/// the post-quantum key.
contract ${name} is ${g.controllerFile} {
    constructor(address verifier_, address owner_, bytes32 publicKey_)
        ${g.controllerFile}(
            verifier_,
            owner_,
            publicKey_,
            IPoolManager(${lit(CHAINS[d.chainId].poolManager)}),
            ${lit(d.currency0)},
            ${lit(d.currency1)},
            ${lits(d)}
        )
    {
        require(block.chainid == ${d.chainId}, "Invalid chain ID");
    }
}
`};
  },
  get contracts(){const name='Configured'+g.controllerFile.replace('SlhController','Controller');return {controller:['src/lab-public/'+name+'.sol',name],hook:['src/'+g.hookFile,g.hookName],verifier:['src/slh-pq-benchmark/SlhDsaSha2128s.sol','QHooksSlhDsaProbe']};},
  hook:{flags:g.flags,permissions:g.permissions},
  keys:{owner:{input:'owner'}},
  plan:d=>[
   VERIFIER_STEP,
   {id:'controller',kind:'create2',contract:'controller',salt:{const:'instance'},types:['address','address','bytes32'],
    args:[{ref:'verifier'},{input:'owner'},{input:'publicKey'}],label:g.title+' controller',detail:g.detail},
   {id:'hook',kind:'call',to:{ref:'controller'},signature:'deployHook(bytes32)',types:['bytes32'],
    args:[{mine:{flags:g.flags,deployer:{ref:'controller'},contract:'hook',types:['address','address','address',...g.hookArgs.map(a=>a[0])],
     args:[{chain:'poolManager'},{config:'currency0'},{config:'currency1'},...g.hookArgs.map(a=>a[1])]}}],
    creates:'hook',onlyOwner:true,
    label:g.title+' hook',detail:'The controller creates the hook at a CREATE2 address mined so its permission bits are exactly '+g.permissions.join(' + ')+'.'},
   {id:'pool',kind:'initialize',key:{currency0:{config:'currency0'},currency1:{config:'currency1'},fee:g.poolFee,tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}},
    label:'Initialise the pool',detail:'Creates the Uniswap v4 pool with this hook at your starting price.'}
  ],
  checks:d=>[
   {contract:'controller',read:'manager()',expect:{chain:'poolManager'}},{contract:'controller',read:'currentOwner()',expect:{input:'owner'}},
   {contract:'controller',read:'currentPublicKey()',expect:{input:'publicKey'}},{contract:'controller',read:'verifier()',expect:{ref:'verifier'}},
   {contract:'controller',read:'hook()',expect:{ref:'hook'}},{contract:'hook',read:'controller()',expect:{ref:'controller'}},...g.checks
  ]
 });
}

export const TEMPLATES=Object.freeze({
 creator:Object.freeze({
  title:'Creator Revenue',
  fields:['template','projectName','chainId','owner','currency0','currency1','feeBps','poolFee','tickSpacing'],
  validate(input){
   const c=common(input),owner=addr(input,'owner'),currency0=addr(input,'currency0'),currency1=addr(input,'currency1');
   ensure(BigInt(currency0)<BigInt(currency1),'currency0 must be the lower token address');
   ensure(owner!==currency0&&owner!==currency1,'The fee owner cannot be one of the tokens');
   return {template:'creator',...c,owner,currency0,currency1,feeBps:decimal(input,'feeBps',1,1000),poolFee:decimal(input,'poolFee',0,1000000),tickSpacing:decimal(input,'tickSpacing',1,32767)};
  },
  source(d){
   return {'src/lab-public/ConfiguredCreatorHook.sol':`// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {QCreatorFeeHook} from '../hooks/src/QCreatorFeeHook.sol';
import {IPoolManager} from '@uniswap/v4-core/src/interfaces/IPoolManager.sol';
import {Currency} from '@uniswap/v4-core/src/types/Currency.sol';
import {Hooks} from '@uniswap/v4-core/src/libraries/Hooks.sol';

/// Generated by the QHooks Lab (Creator Revenue) for ${CHAINS[d.chainId].name}, chain ${d.chainId}.
/// Bound to that chain's Uniswap v4 PoolManager; creator fees mint as PoolManager claims to the fee vault.
contract ConfiguredCreatorHook is QCreatorFeeHook {
    constructor(address vault_)
        QCreatorFeeHook(
            IPoolManager(${lit(CHAINS[d.chainId].poolManager)}),
            Currency.wrap(${lit(d.currency0)}),
            Currency.wrap(${lit(d.currency1)}),
            ${d.poolFee},
            ${d.tickSpacing},
            Hooks.AFTER_SWAP_FLAG | Hooks.AFTER_SWAP_RETURNS_DELTA_FLAG,
            vault_,
            ${d.feeBps}
        )
    {
        require(block.chainid == ${d.chainId}, "Invalid chain ID");
    }
}
`};
  },
  contracts:{hook:['src/lab-public/ConfiguredCreatorHook.sol','ConfiguredCreatorHook'],vault:['src/lab-public/ClaimQVaultSlh.sol','ClaimQVaultSlh'],verifier:['src/slh-pq-benchmark/SlhDsaSha2128s.sol','QHooksSlhDsaProbe']},
  hook:{flags:68,permissions:['afterSwap','afterSwapReturnDelta']},
  keys:{owner:{config:'owner'}},
  plan:d=>[
   VERIFIER_STEP,
   {id:'vault',kind:'create2',contract:'vault',salt:{const:'instance'},types:['address','address','bytes32','address','address','address'],
    args:[{ref:'verifier'},{config:'owner'},{input:'publicKey'},{chain:'poolManager'},{config:'currency0'},{config:'currency1'}],
    label:'Creator fee vault',detail:'Holds the creator-fee claims. Withdrawals need the owner wallet and the post-quantum key; this enrols the key.'},
   {id:'hook',kind:'create2',contract:'hook',salt:{mine:{flags:68}},types:['address'],args:[{ref:'vault'}],
    label:'Creator Revenue hook',detail:'CREATE2 address mined so its permission bits are exactly afterSwap + afterSwapReturnDelta.'},
   {id:'pool',kind:'initialize',key:{currency0:{config:'currency0'},currency1:{config:'currency1'},fee:{config:'poolFee'},tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}},
    label:'Initialise the pool',detail:'Creates the Uniswap v4 pool with this hook at your starting price.'}
  ],
  checks:d=>[
   {contract:'vault',read:'manager()',expect:{chain:'poolManager'}},{contract:'vault',read:'currentOwner()',expect:{config:'owner'}},
   {contract:'vault',read:'currentPublicKey()',expect:{input:'publicKey'}},{contract:'vault',read:'verifier()',expect:{ref:'verifier'}},
   {contract:'hook',read:'vault()',expect:{ref:'vault'}},{contract:'hook',read:'feeBps()',expect:{config:'feeBps'}},{contract:'hook',read:'manager()',expect:{chain:'poolManager'}}
  ]
 }),
 'dynamic-fee':Object.freeze({
  title:'Dynamic Fees',
  fields:['template','projectName','chainId','currency0','currency1','tickSpacing','initialLpFee','maxLpFee'],
  validate(input){
   const c=common(input),currency0=addr(input,'currency0',{zeroOk:true}),currency1=addr(input,'currency1');
   ensure(BigInt(currency0)<BigInt(currency1),'currency0 must be the lower token address (native ETH/BNB is 0x000…000)');
   const maxLpFee=decimal(input,'maxLpFee',1,100000);
   return {template:'dynamic-fee',...c,currency0,currency1,tickSpacing:decimal(input,'tickSpacing',1,32767),initialLpFee:decimal(input,'initialLpFee',0,maxLpFee),maxLpFee};
  },
  source(d){
   return {'src/lab-public/ConfiguredDynamicFeeController.sol':`// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {LPFeeSlhController} from './LPFeeSlhController.sol';
import {IPoolManager} from '@uniswap/v4-core/src/interfaces/IPoolManager.sol';

/// Generated by the QHooks Lab (Dynamic Fees) for ${CHAINS[d.chainId].name}, chain ${d.chainId}.
/// Bound to that chain's Uniswap v4 PoolManager and one token pair. The fee starts at ${d.initialLpFee} pips and
/// can never exceed ${d.maxLpFee} pips; every change needs the owner wallet and the post-quantum key.
contract ConfiguredDynamicFeeController is LPFeeSlhController {
    constructor(address verifier_, address owner_, bytes32 publicKey_)
        LPFeeSlhController(
            verifier_,
            owner_,
            publicKey_,
            IPoolManager(${lit(CHAINS[d.chainId].poolManager)}),
            ${lit(d.currency0)},
            ${lit(d.currency1)},
            ${d.tickSpacing},
            ${d.initialLpFee},
            ${d.maxLpFee}
        )
    {
        require(block.chainid == ${d.chainId}, "Invalid chain ID");
    }
}
`};
  },
  contracts:{controller:['src/lab-public/ConfiguredDynamicFeeController.sol','ConfiguredDynamicFeeController'],hook:['src/pq-dynamic-fees/src/GovernedDynamicFeeHook.sol','GovernedDynamicFeeHook'],verifier:['src/slh-pq-benchmark/SlhDsaSha2128s.sol','QHooksSlhDsaProbe']},
  hook:{flags:4096,permissions:['afterInitialize']},
  keys:{owner:{input:'owner'}},
  plan:d=>[
   VERIFIER_STEP,
   {id:'controller',kind:'create2',contract:'controller',salt:{const:'instance'},types:['address','address','bytes32'],
    args:[{ref:'verifier'},{input:'owner'},{input:'publicKey'}],
    label:'Fee controller',detail:'Holds the fee policy. Fee changes need the owner wallet and the post-quantum key; this enrols the key.'},
   {id:'hook',kind:'call',to:{ref:'controller'},signature:'deployHook(bytes32)',types:['bytes32'],
    args:[{mine:{flags:4096,deployer:{ref:'controller'},contract:'hook',types:['address','address','address','uint24','int24','address','uint24','uint24'],
     args:[{chain:'poolManager'},{config:'currency0'},{config:'currency1'},{const:DYNAMIC_FEE_FLAG},{config:'tickSpacing'},{ref:'controller'},{config:'initialLpFee'},{config:'maxLpFee'}]}}],
    creates:'hook',onlyOwner:true,
    label:'Dynamic fee hook',detail:'The controller creates the hook at a CREATE2 address mined so its permission bits are exactly afterInitialize.'},
   {id:'pool',kind:'initialize',key:{currency0:{config:'currency0'},currency1:{config:'currency1'},fee:{const:DYNAMIC_FEE_FLAG},tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}},
    label:'Initialise the pool',detail:'Creates the Uniswap v4 pool with this hook at your starting price; the hook sets the starting LP fee.'}
  ],
  checks:d=>[
   {contract:'controller',read:'manager()',expect:{chain:'poolManager'}},{contract:'controller',read:'currentOwner()',expect:{input:'owner'}},
   {contract:'controller',read:'currentPublicKey()',expect:{input:'publicKey'}},{contract:'controller',read:'verifier()',expect:{ref:'verifier'}},
   {contract:'controller',read:'hook()',expect:{ref:'hook'}},{contract:'hook',read:'controller()',expect:{ref:'controller'}},
   {contract:'hook',read:'maxLpFee()',expect:{config:'maxLpFee'}},{contract:'hook',read:'manager()',expect:{chain:'poolManager'}}
  ]
 }),
 'price-band':governed({id:'price-band',title:'Price Bands',controllerFile:'PriceBandSlhController',hookFile:'pq-price-band/src/GovernedPriceBandHook.sol',hookName:'GovernedPriceBandHook',
  flags:4160,permissions:['afterInitialize','afterSwap'],
  extra:['poolFee','tickSpacing','minSqrtPriceX96','maxSqrtPriceX96'],
  validate(input){
   const minSqrtPriceX96=big(input,'minSqrtPriceX96',MIN_SQRT,MAX_SQRT),maxSqrtPriceX96=big(input,'maxSqrtPriceX96',MIN_SQRT,MAX_SQRT);
   ensure(BigInt(minSqrtPriceX96)<BigInt(maxSqrtPriceX96),'The band minimum must be below its maximum');
   return {poolFee:decimal(input,'poolFee',0,1000000),tickSpacing:decimal(input,'tickSpacing',1,32767),minSqrtPriceX96,maxSqrtPriceX96};
  },
  ctor:[['uint24','poolFee'],['int24','tickSpacing'],['uint160','minSqrtPriceX96'],['uint160','maxSqrtPriceX96']],
  hookArgs:[['uint24',{config:'poolFee'}],['int24',{config:'tickSpacing'}],['address',{ref:'controller'}],['uint160',{config:'minSqrtPriceX96'}],['uint160',{config:'maxSqrtPriceX96'}]],
  poolFee:{config:'poolFee'},
  detail:'Holds the price band. Every band change needs the owner wallet and the post-quantum key; this enrols the key.',
  checks:[{contract:'hook',read:'minSqrtPriceX96()',expect:{config:'minSqrtPriceX96'}},{contract:'hook',read:'maxSqrtPriceX96()',expect:{config:'maxSqrtPriceX96'}},{contract:'hook',read:'initialized()',expect:{const:1}}]}),
 'volume-epoch':governed({id:'volume-epoch',title:'Volume Epochs',controllerFile:'VolumeEpochSlhController',hookFile:'pq-volume-epochs/src/GovernedVolumeEpochHook.sol',hookName:'GovernedVolumeEpochHook',
  flags:4160,permissions:['afterInitialize','afterSwap'],
  extra:['poolFee','tickSpacing','epochSeconds','initialStartsAt','initialEndsAt','initialCap0For1','initialCap1For0'],
  validate(input){
   const epochSeconds=big(input,'epochSeconds',60,365n*86400n),initialStartsAt=big(input,'initialStartsAt',1,U64),initialEndsAt=big(input,'initialEndsAt',1,U64);
   ensure(BigInt(initialEndsAt)-BigInt(initialStartsAt)===BigInt(epochSeconds),'The first epoch must last exactly the epoch duration');
   return {poolFee:decimal(input,'poolFee',0,1000000),tickSpacing:decimal(input,'tickSpacing',1,32767),epochSeconds,initialStartsAt,initialEndsAt,
    initialCap0For1:big(input,'initialCap0For1',1,U128),initialCap1For0:big(input,'initialCap1For0',1,U128)};
  },
  ctor:[['uint24','poolFee'],['int24','tickSpacing'],['uint64','epochSeconds'],['uint64','initialStartsAt'],['uint64','initialEndsAt'],['uint128','initialCap0For1'],['uint128','initialCap1For0']],
  hookArgs:[['uint24',{config:'poolFee'}],['int24',{config:'tickSpacing'}],['address',{ref:'controller'}],['uint64',{config:'epochSeconds'}],['uint64',{config:'initialStartsAt'}],['uint64',{config:'initialEndsAt'}],['uint128',{config:'initialCap0For1'}],['uint128',{config:'initialCap1For0'}]],
  poolFee:{config:'poolFee'},
  detail:'Holds the epoch policy. Opening each next epoch needs the owner wallet and the post-quantum key; this enrols the key.',
  checks:[{contract:'hook',read:'epochSeconds()',expect:{config:'epochSeconds'}},{contract:'hook',read:'currentEpoch()',expect:{const:0}},{contract:'hook',read:'initialized()',expect:{const:1}}]}),
 'directional-fee':governed({id:'directional-fee',title:'Directional Fees',controllerFile:'DirectionalFeeSlhController',hookFile:'pq-directional-fees/src/GovernedDirectionalFeeHook.sol',hookName:'GovernedDirectionalFeeHook',
  flags:128,permissions:['beforeSwap'],
  extra:['tickSpacing','initialFee0For1','initialFee1For0','maxLpFee'],
  validate(input){
   const maxLpFee=decimal(input,'maxLpFee',1,100000);
   return {tickSpacing:decimal(input,'tickSpacing',1,32767),initialFee0For1:decimal(input,'initialFee0For1',0,maxLpFee),initialFee1For0:decimal(input,'initialFee1For0',0,maxLpFee),maxLpFee};
  },
  ctor:[['int24','tickSpacing'],['uint24','initialFee0For1'],['uint24','initialFee1For0'],['uint24','maxLpFee']],
  hookArgs:[['uint24',{const:DYNAMIC_FEE_FLAG}],['int24',{config:'tickSpacing'}],['address',{ref:'controller'}],['uint24',{config:'initialFee0For1'}],['uint24',{config:'initialFee1For0'}],['uint24',{config:'maxLpFee'}]],
  poolFee:{const:DYNAMIC_FEE_FLAG},
  detail:'Holds the fee policy. Scheduling new fees needs the owner wallet and the post-quantum key; this enrols the key.',
  checks:[{contract:'hook',read:'maxLpFee()',expect:{config:'maxLpFee'}},{contract:'hook',read:'activeFee0For1()',expect:{config:'initialFee0For1'}},{contract:'hook',read:'activeFee1For0()',expect:{config:'initialFee1For0'}}]}),
 circuit:governed({id:'circuit',title:'Circuit Recovery',controllerFile:'CircuitRecoverySlhController',hookFile:'pq-circuit-recovery/src/GovernedCircuitRecoveryHook.sol',hookName:'GovernedCircuitRecoveryHook',
  flags:4288,permissions:['afterInitialize','beforeSwap','afterSwap'],
  extra:['poolFee','tickSpacing','cooldownSeconds','initialThreshold0For1','initialThreshold1For0'],
  validate(input){
   return {poolFee:decimal(input,'poolFee',0,1000000),tickSpacing:decimal(input,'tickSpacing',1,32767),cooldownSeconds:big(input,'cooldownSeconds',60,30n*86400n),
    initialThreshold0For1:big(input,'initialThreshold0For1',1,U128),initialThreshold1For0:big(input,'initialThreshold1For0',1,U128)};
  },
  ctor:[['uint24','poolFee'],['int24','tickSpacing'],['uint64','cooldownSeconds'],['uint128','initialThreshold0For1'],['uint128','initialThreshold1For0']],
  hookArgs:[['uint24',{config:'poolFee'}],['int24',{config:'tickSpacing'}],['address',{ref:'controller'}],['uint64',{config:'cooldownSeconds'}],['uint128',{config:'initialThreshold0For1'}],['uint128',{config:'initialThreshold1For0'}]],
  poolFee:{config:'poolFee'},
  detail:'Holds the circuit policy. Resuming after a trip needs the owner wallet and the post-quantum key; this enrols the key.',
  checks:[{contract:'hook',read:'cooldownSeconds()',expect:{config:'cooldownSeconds'}},{contract:'hook',read:'threshold0For1()',expect:{config:'initialThreshold0For1'}},{contract:'hook',read:'tripped()',expect:{const:0}}]}),
 // Revenue Split: creator fees split between two payees by fixed weights, each paid into its own SLH-DSA vault
 // (its own wallet and post-quantum key). The deploying wallet's key enrols payee 1's vault; payee 2 supplies their
 // wallet and public key (created in their own browser), so neither payee can withdraw the other's share.
 split:Object.freeze({
  title:'Revenue Split',
  sources:'split',
  fields:['template','projectName','chainId','owner','ownerB','publicKeyB','currency0','currency1','feeBps','shareBps','poolFee','tickSpacing'],
  validate(input){
   const c=common(input),owner=addr(input,'owner'),ownerB=addr(input,'ownerB'),currency0=addr(input,'currency0'),currency1=addr(input,'currency1');
   ensure(BigInt(currency0)<BigInt(currency1),'currency0 must be the lower token address');
   ensure(owner!==ownerB,'The two payees must be different wallets');
   for(const o of [owner,ownerB])ensure(o!==currency0&&o!==currency1,'A payee cannot be one of the tokens');
   const publicKeyB=String(input.publicKeyB).toLowerCase();ensure(/^0x[0-9a-f]{64}$/.test(publicKeyB)&&BigInt(publicKeyB)!==0n,'Payee 2 post-quantum public key: 0x and 64 hex characters');
   return {template:'split',...c,owner,ownerB,publicKeyB,currency0,currency1,feeBps:decimal(input,'feeBps',1,1000),shareBps:decimal(input,'shareBps',1,9999),
    poolFee:decimal(input,'poolFee',0,1000000),tickSpacing:decimal(input,'tickSpacing',1,32767)};
  },
  source(d){
   return {'src/lab-public/ConfiguredSplitHook.sol':`// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {QRevenueSplitHook} from '../hooks/src/QRevenueSplitHook.sol';
import {IPoolManager} from '@uniswap/v4-core/src/interfaces/IPoolManager.sol';
import {Currency} from '@uniswap/v4-core/src/types/Currency.sol';

/// Generated by the QHooks Lab (Revenue Split) for ${CHAINS[d.chainId].name}, chain ${d.chainId}.
/// Bound to that chain's Uniswap v4 PoolManager; creator fees split ${d.shareBps} / ${10000 - d.shareBps} (basis points) between two fee vaults.
contract ConfiguredSplitHook is QRevenueSplitHook {
    constructor(address vault0_, address vault1_)
        QRevenueSplitHook(
            IPoolManager(${lit(CHAINS[d.chainId].poolManager)}),
            Currency.wrap(${lit(d.currency0)}),
            Currency.wrap(${lit(d.currency1)}),
            ${d.poolFee},
            ${d.tickSpacing},
            splitRecipients(vault0_, vault1_),
            splitWeights(),
            ${d.feeBps}
        )
    {
        require(block.chainid == ${d.chainId}, "Invalid chain ID");
    }
}

function splitRecipients(address a, address b) pure returns (address[] memory r) {
    r = new address[](2);
    r[0] = a;
    r[1] = b;
}

function splitWeights() pure returns (uint16[] memory w) {
    w = new uint16[](2);
    w[0] = ${d.shareBps};
    w[1] = ${10000 - d.shareBps};
}
`};
  },
  contracts:{hook:['src/lab-public/ConfiguredSplitHook.sol','ConfiguredSplitHook'],vault:['src/lab-public/ClaimQVaultSlh.sol','ClaimQVaultSlh'],vaultB:['src/lab-public/ClaimQVaultSlh.sol','ClaimQVaultSlh'],verifier:['src/slh-pq-benchmark/SlhDsaSha2128s.sol','QHooksSlhDsaProbe']},
  hook:{flags:68,permissions:['afterSwap','afterSwapReturnDelta']},
  keys:{owner:{config:'owner'}},
  plan:d=>[
   VERIFIER_STEP,
   {id:'vault',kind:'create2',contract:'vault',salt:{const:'instance'},types:['address','address','bytes32','address','address','address'],
    args:[{ref:'verifier'},{config:'owner'},{input:'publicKey'},{chain:'poolManager'},{config:'currency0'},{config:'currency1'}],
    label:'Payee 1 fee vault',detail:'Holds payee 1’s share of the creator fees. Withdrawals need payee 1’s wallet and this post-quantum key; this enrols the key.'},
   {id:'vaultB',kind:'create2',contract:'vaultB',salt:{const:'instance'},types:['address','address','bytes32','address','address','address'],
    args:[{ref:'verifier'},{config:'ownerB'},{config:'publicKeyB'},{chain:'poolManager'},{config:'currency0'},{config:'currency1'}],
    label:'Payee 2 fee vault',detail:'Holds payee 2’s share. Only payee 2’s wallet and their own post-quantum key can withdraw it.'},
   {id:'hook',kind:'create2',contract:'hook',salt:{mine:{flags:68}},types:['address','address'],args:[{ref:'vault'},{ref:'vaultB'}],
    label:'Revenue Split hook',detail:'CREATE2 address mined so its permission bits are exactly afterSwap + afterSwapReturnDelta.'},
   {id:'pool',kind:'initialize',key:{currency0:{config:'currency0'},currency1:{config:'currency1'},fee:{config:'poolFee'},tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}},
    label:'Initialise the pool',detail:'Creates the Uniswap v4 pool with this hook at your starting price.'}
  ],
  checks:d=>[
   {contract:'vault',read:'manager()',expect:{chain:'poolManager'}},{contract:'vault',read:'currentOwner()',expect:{config:'owner'}},
   {contract:'vault',read:'currentPublicKey()',expect:{input:'publicKey'}},{contract:'vault',read:'verifier()',expect:{ref:'verifier'}},
   {contract:'vaultB',read:'currentOwner()',expect:{config:'ownerB'}},{contract:'vaultB',read:'currentPublicKey()',expect:{config:'publicKeyB'}},
   {contract:'vaultB',read:'verifier()',expect:{ref:'verifier'}},
   {contract:'hook',read:'feeBps()',expect:{config:'feeBps'}},{contract:'hook',read:'manager()',expect:{chain:'poolManager'}},{contract:'hook',read:'recipientCount()',expect:{const:2}}
  ]
 }),
 // Volatility Fee: a regular v4 hook with no keys; the pool's LP fee follows recent price movement. One CREATE2
 // transaction (salt mined for afterInitialize | beforeSwap | afterSwap), then a dynamic-fee pool.
 volfee:Object.freeze({
  title:'Volatility Fee',
  sources:'volfee',
  keyless:true,
  fields:['template','projectName','chainId','currency0','currency1','tickSpacing','baseFee','maxFee','feePerTickCentiPips','halfLife'],
  validate(input){
   const c=common(input),currency0=addr(input,'currency0',{zeroOk:true}),currency1=addr(input,'currency1');
   ensure(BigInt(currency0)<BigInt(currency1),'currency0 must be the lower token address (native ETH/BNB is 0x000…000)');
   const maxFee=decimal(input,'maxFee',0,100000);
   return {template:'volfee',...c,currency0,currency1,tickSpacing:decimal(input,'tickSpacing',1,32767),baseFee:decimal(input,'baseFee',0,maxFee),maxFee,
    feePerTickCentiPips:decimal(input,'feePerTickCentiPips',0,100000000),halfLife:decimal(input,'halfLife',12,604800)};
  },
  source(d){
   return {'src/lab-public/ConfiguredVolatilityFeeHook.sol':`// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {QVolatilityFeeHook} from '../lab-volfee/QVolatilityFeeHook.sol';
import {IPoolManager} from '@uniswap/v4-core/src/interfaces/IPoolManager.sol';
import {Currency} from '@uniswap/v4-core/src/types/Currency.sol';

/// Generated by the QHooks Lab (Volatility Fee) for ${CHAINS[d.chainId].name}, chain ${d.chainId}.
/// Bound to that chain's Uniswap v4 PoolManager and one dynamic-fee pool. No owner, no keys.
contract ConfiguredVolatilityFeeHook is QVolatilityFeeHook {
    constructor()
        QVolatilityFeeHook(
            IPoolManager(${lit(CHAINS[d.chainId].poolManager)}),
            Currency.wrap(${lit(d.currency0)}),
            Currency.wrap(${lit(d.currency1)}),
            ${d.tickSpacing},
            ${d.baseFee},
            ${d.maxFee},
            ${d.feePerTickCentiPips},
            ${d.halfLife}
        )
    {
        require(block.chainid == ${d.chainId}, "Invalid chain ID");
    }
}
`};
  },
  contracts:{hook:['src/lab-public/ConfiguredVolatilityFeeHook.sol','ConfiguredVolatilityFeeHook']},
  hook:{flags:4288,permissions:['afterInitialize','beforeSwap','afterSwap']},
  keys:{},
  plan:d=>[
   {id:'hook',kind:'create2',contract:'hook',salt:{mine:{flags:4288}},types:[],args:[],
    label:'Volatility fee hook',detail:'CREATE2 address mined so its permission bits are exactly afterInitialize + beforeSwap + afterSwap.'},
   {id:'pool',kind:'initialize',key:{currency0:{config:'currency0'},currency1:{config:'currency1'},fee:{const:DYNAMIC_FEE_FLAG},tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}},
    label:'Initialise the pool',detail:'Creates the dynamic-fee Uniswap v4 pool with this hook at your starting price; the hook sets each swap’s fee.'}
  ],
  checks:d=>[
   {contract:'hook',read:'manager()',expect:{chain:'poolManager'}},{contract:'hook',read:'BASE_FEE()',expect:{config:'baseFee'}},
   {contract:'hook',read:'MAX_FEE()',expect:{config:'maxFee'}},{contract:'hook',read:'FEE_PER_TICK_CENTI_PIPS()',expect:{config:'feePerTickCentiPips'}},
   {contract:'hook',read:'HALF_LIFE()',expect:{config:'halfLife'}},{contract:'hook',read:'bound()',expect:{const:1}}
  ]
 }),
 // TWAP Oracle: a regular v4 hook with no keys. One CREATE2 transaction (salt mined for afterInitialize |
 // beforeSwap), then the pool. No owner afterwards: nothing to sign, nothing anyone can change.
 twap:Object.freeze({
  title:'TWAP Oracle',
  sources:'twap',
  keyless:true,
  fields:['template','projectName','chainId','currency0','currency1','poolFee','tickSpacing','maxTickMove','cardinality'],
  validate(input){
   const c=common(input),currency0=addr(input,'currency0',{zeroOk:true}),currency1=addr(input,'currency1');
   ensure(BigInt(currency0)<BigInt(currency1),'currency0 must be the lower token address (native ETH/BNB is 0x000…000)');
   return {template:'twap',...c,currency0,currency1,poolFee:decimal(input,'poolFee',0,1000000),tickSpacing:decimal(input,'tickSpacing',1,32767),
    maxTickMove:decimal(input,'maxTickMove',0,887272),cardinality:decimal(input,'cardinality',1,1024)};
  },
  source(d){
   return {'src/lab-public/ConfiguredTwapOracleHook.sol':`// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {QTwapOracleHook} from '../lab-twap/QTwapOracleHook.sol';
import {IPoolManager} from '@uniswap/v4-core/src/interfaces/IPoolManager.sol';
import {Currency} from '@uniswap/v4-core/src/types/Currency.sol';

/// Generated by the QHooks Lab (TWAP Oracle) for ${CHAINS[d.chainId].name}, chain ${d.chainId}.
/// Bound to that chain's Uniswap v4 PoolManager and one pool. No owner, no keys, no fees.
contract ConfiguredTwapOracleHook is QTwapOracleHook {
    constructor()
        QTwapOracleHook(
            IPoolManager(${lit(CHAINS[d.chainId].poolManager)}),
            Currency.wrap(${lit(d.currency0)}),
            Currency.wrap(${lit(d.currency1)}),
            ${d.poolFee},
            ${d.tickSpacing},
            ${d.maxTickMove},
            ${d.cardinality}
        )
    {
        require(block.chainid == ${d.chainId}, "Invalid chain ID");
    }
}
`};
  },
  contracts:{hook:['src/lab-public/ConfiguredTwapOracleHook.sol','ConfiguredTwapOracleHook']},
  hook:{flags:4224,permissions:['afterInitialize','beforeSwap']},
  keys:{},
  plan:d=>[
   {id:'hook',kind:'create2',contract:'hook',salt:{mine:{flags:4224}},types:[],args:[],
    label:'TWAP oracle hook',detail:'CREATE2 address mined so its permission bits are exactly afterInitialize + beforeSwap.'},
   {id:'pool',kind:'initialize',key:{currency0:{config:'currency0'},currency1:{config:'currency1'},fee:{config:'poolFee'},tickSpacing:{config:'tickSpacing'},hooks:{ref:'hook'}},
    label:'Initialise the pool',detail:'Creates the Uniswap v4 pool with this hook at your starting price; the oracle starts recording from here.'}
  ],
  checks:d=>[
   {contract:'hook',read:'manager()',expect:{chain:'poolManager'}},{contract:'hook',read:'MAX_TICK_MOVE()',expect:{config:'maxTickMove'}},
   {contract:'hook',read:'INITIAL_CARDINALITY()',expect:{config:'cardinality'}},{contract:'hook',read:'fee()',expect:{config:'poolFee'}},
   {contract:'hook',read:'bound()',expect:{const:1}},{contract:'hook',read:'cardinalityNext()',expect:{config:'cardinality'}}
  ]
 }),
});

function readPinned(relative,pin){
 assert.ok(!path.isAbsolute(relative)&&!relative.split('/').includes('..'));
 let cursor=root;for(const part of relative.split('/')){cursor=path.join(cursor,part);assert.equal(fs.lstatSync(cursor).isSymbolicLink(),false);}
 const bytes=fs.readFileSync(cursor);assert.equal(sha(bytes),pin.sha256,'source drift: '+relative);assert.equal(bytes.length,pin.bytes);
 return bytes.toString('utf8');
}
function pinnedSources(group='base'){
 const [PINS,PINS_SHA]=PIN_GROUPS[group]||[];assert.ok(PINS,'unknown source group '+group);
 const text=fs.readFileSync(path.join(root,PINS));
 assert.equal(sha(text),PINS_SHA,'pin file drift');
 const pins=JSON.parse(text);assert.equal(pins.kind,'qhooks-lab-deploy-sources');
 return Object.fromEntries(Object.entries(pins.files).map(([name,pin])=>{assert.match(name,/^(src|vendor)\/[A-Za-z0-9_./-]+\.sol$/);return [name,readPinned(pin.path,pin)];}));
}

export function normalizeQuantumLaunchRequest(input){
 ensure(input&&typeof input==='object'&&!Array.isArray(input),'A launch configuration is required');
 const {captureRevision,...raw}=input,t=TEMPLATES[raw.template];ensure(t&&Object.hasOwn(CAPTURE_INDEX,raw.template),'Unknown quantum hook template');
 plainObject(raw,t.fields);const revision=captureRevision??CAPTURE_INDEX[raw.template].captureId;ensure(/^[a-f0-9]{64}$/.test(revision),'Invalid capture revision');
 return {...t.validate(raw),captureRevision:revision};
}
const CONTROLLER_FIELDS={expectedChainId_:{config:'chainId'},verifier_:{ref:'verifier'},owner_:{input:'owner'},publicKey_:{input:'publicKey'},manager_:{chain:'poolManager'},currency0_:{config:'currency0'},currency1_:{config:'currency1'},poolFee_:{config:'poolFee'},tickSpacing_:{config:'tickSpacing'},initialMinSqrtPriceX96_:{config:'minSqrtPriceX96'},initialMaxSqrtPriceX96_:{config:'maxSqrtPriceX96'}};
function configuredConstructor(c){const ctor=c.abi.find(a=>a.type==='constructor');ensure(ctor,'Missing constructor');return {types:ctor.inputs.map(a=>a.type),args:ctor.inputs.map(a=>CONTROLLER_FIELDS[a.name]??{config:a.name.replace(/_$/,'')})};}
export function quantumLaunchPlan(template,configuration,contracts,hookPolicy=TEMPLATES[template].hook){
 const t=TEMPLATES[template],plan=structuredClone(t.plan(configuration));
 const pinMineFlags=value=>{if(!value||typeof value!=='object')return;if(value.mine&&Object.hasOwn(value.mine,'flags'))value.mine.flags=hookPolicy.flags;for(const child of Object.values(value))pinMineFlags(child);};
 for(const step of plan)if(step.contract==='hook'||step.creates==='hook')pinMineFlags(step);
 for(const step of plan){
  if(step.kind!=='create2'||step.contract==='verifier')continue;
  if(step.contract==='controller'){Object.assign(step,configuredConstructor(contracts.controller));continue;}
  if(step.contract==='vault'||step.contract==='vaultB'){step.types.unshift('uint256');step.args.unshift({config:'chainId'});continue;}
  if(step.contract==='hook'&&template==='creator'){step.types=['uint256','address','address','address','uint24','int24','address','uint16'];step.args=[{config:'chainId'},{chain:'poolManager'},{config:'currency0'},{config:'currency1'},{config:'poolFee'},{config:'tickSpacing'},{ref:'vault'},{config:'feeBps'}];}
  if(step.contract==='hook'&&template==='split'){step.types=['uint256','address','address','address','uint24','int24','address','address','uint16','uint16'];step.args=[{config:'chainId'},{chain:'poolManager'},{config:'currency0'},{config:'currency1'},{config:'poolFee'},{config:'tickSpacing'},{ref:'vault'},{ref:'vaultB'},{config:'shareBps'},{config:'feeBps'}];}
 }
 return plan;
}
export async function quantumLaunchArtifact(capture,input){
 const configuration=normalizeQuantumLaunchRequest(input),t=TEMPLATES[configuration.template];
 ensure(capture?.kind==='qhooks-quantum-launch-capture'&&capture.schemaVersion===1&&capture.template===configuration.template&&capture.profile==='SLH-DSA-SHA2-128s','Quantum capture identity mismatch');
 const {contracts,sourceInputSha256}=capture,plan=structuredClone(capture.planTemplate??quantumLaunchPlan(configuration.template,configuration,contracts,capture.hook)),checks=structuredClone(capture.checks??t.checks(configuration));
 const chain={chainId:configuration.chainId,...(capture.chainPolicies?.find(c=>c.chainId===configuration.chainId)??CHAINS[configuration.chainId]),deterministicDeployer:'0x4e59b44847b379578588920ca78fbf26c0b4956c'};
 const artifact={schemaVersion:1,kind:'qhooks-lab-deploy-build',template:configuration.template,chainId:configuration.chainId,configuration,sourceInputSha256,plan,checks,contracts,templateTitle:t.title,projectInputSha256:sourceInputSha256,compiler:capture.compiler,profile:capture.profile,recoveryDays:capture.recoveryDays,chain,salts:capture.salts,hook:capture.hook,compiled:true,deployed:false,sourceCount:capture.sourceCount,compilerInput:capture.compilerInput,buildFormat:'generic-static-v2',captureRevision:configuration.captureRevision};
 artifact.buildHash=await buildHash(artifact);return artifact;
}
export function canonicalBuildRequest(input){const normalized=normalizeQuantumLaunchRequest(input),t=TEMPLATES[input.template];return {...Object.fromEntries(t.fields.map(k=>[k,input[k]])),captureRevision:normalized.captureRevision};}
function base64url(text){return btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
export function quantumBuildId(input,captureId=input.captureRevision??CAPTURE_INDEX[input.template]?.captureId){ensure(/^[a-f0-9]{64}$/.test(captureId??''),'Invalid capture identity');const request=canonicalBuildRequest({...input,captureRevision:captureId});return captureId+'.'+base64url(JSON.stringify(request));}
export function quantumBuildFromId(id){ensure(typeof id==='string'&&id.length<=16000,'Build reference is too large');const m=/^([a-f0-9]{64})\.([A-Za-z0-9_-]+)$/.exec(id);ensure(m,'Invalid build reference');let raw;try{const text=atob(m[2].replace(/-/g,'+').replace(/_/g,'/'));raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(text,c=>c.charCodeAt(0))));}catch{throw new TypeError('Invalid build reference');}const request=canonicalBuildRequest(raw);ensure(request.captureRevision===m[1]&&quantumBuildId(request,m[1])===id,'Noncanonical build reference');return{captureId:m[1],request};}

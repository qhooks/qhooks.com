import * as E from '../vendor/ethers.mjs';
import {verifyRelease} from './signing-core.mjs';
import {planHashes} from './plan-hashes.mjs';
import {createLiveActions} from './live-actions.qtoken-adbff89f0b-77bd0bce.qauto-e1b082df-abc67c52.mjs';
import {mountQTokenFlow} from './token-flow.qtoken-adbff89f0b-a373f938.qauto-e1b082df-3e05867b.mjs';
import {loadEffectiveProfile} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
export {loadEffectiveProfile,profileCard,profileCardLine} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
export {encryptLeanBackup,unlockBackup} from './encrypted-key.mjs';
const eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase(),need=(v,m)=>{if(!v)throw Error(m);};
const MODULE=E.zeroPadBytes(E.toUtf8Bytes('QHOOKS/QPAIR/SESSION/1'),32);
const json=async path=>{const r=await fetch(path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});need(r.ok,'Q-token configuration is unavailable. Try again.');return r.json();};
export async function loadQTokenContext({chainId,token,symbol,owner,read}){
 const registry=await json('/qpairs/index.json'),row=registry.chains.find(c=>String(c.chainId)===String(chainId)&&c.live===true);if(!row)return null;
 need(E.isAddress(token)&&token!==E.ZeroAddress,'Choose a token contract.');
 const raw=await(await fetch('/qpairs/'+row.file,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)})).text();
 need(E.hexlify(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))).slice(2)===planHashes[row.name],'Q-token deployment plan changed.');
 const plan=JSON.parse(raw),abis=await json('/qpairs/abis.json'),profile=await loadEffectiveProfile(row.name).catch(()=>({underlyings:[],pools:[],autoState:'unavailable'}));
 need(plan.chainId===Number(chainId),'Wrong Q-token network.');
 const p=new E.BrowserProvider({request:({method,params=[]})=>read(method,params)},'any'),factory=new E.Contract(plan.addresses.factory,abis.QPairFactory,p);let dead=false;
 const alive=()=>need(!dead,'This panel closed. Review the action again.');
 const fresh=async()=>{alive();await verifyRelease(plan,(method,params)=>read(method,params));alive();};
 const currentToken=async()=>{alive();const address=await factory.tokenForUnderlying(token);alive();return address;};
 async function inspectWallet(address){
  alive();need(E.isAddress(address),'Enter your QWallet address.');need(await factory.isQWalletVault(address),'Use a registered QPair-capable QWallet.');
  const a=new E.Contract(address,abis.QPairAccount,p);need(eq(await a.currentOwner(),owner),'This QWallet belongs to another wallet.');need(eq(await a.QPAIR_MODULE(),MODULE),'This QWallet needs the QPair account module.');alive();return E.getAddress(address);
 }
 async function prepare(kind,{publicKey,salt}={}){
  alive();need(E.isAddress(owner),'Sign in to QHooks to continue.');await fresh();let data,expected;
  if(kind==='token'){need(await currentToken()===E.ZeroAddress,'This q-token already exists. Check again.');data=factory.interface.encodeFunctionData('createQToken',[token]);expected=await factory.predictQToken(token);}
  else if(kind==='vault'){
   need(E.isHexString(publicKey,32)&&publicKey!==E.ZeroHash&&E.isHexString(salt,32),'Verify your saved encrypted backup first.');
   const config={owner,scheme:2,publicKey,recoveryScheme:0,recoveryKey:E.ZeroHash,recoveryDelay:0};data=factory.interface.encodeFunctionData('createVault',[salt,config]);expected=await factory.predictVault(salt,config);need(await p.getCode(expected)==='0x','This QWallet is already deployed. Use its address below.');
  }else throw Error('Unsupported Q-token setup action.');
  const tx={from:owner,to:plan.addresses.factory,data,value:'0',chainId:plan.chainId};await p.call(tx);const gas=await p.estimateGas(tx),gasPrice=BigInt(await read('eth_gasPrice',[]));alive();
  const snapshot={kind,transaction:tx,expected,gas:gas.toString(),gasCostWei:String(gas*gasPrice),createdAt:Date.now(),publicKey,salt};
  snapshot.recheck=async()=>{alive();need(Date.now()-snapshot.createdAt<=60000,'This review expired. Prepare it again.');await fresh();
   need(snapshot.transaction.to===plan.addresses.factory&&snapshot.transaction.value==='0'&&snapshot.transaction.chainId===plan.chainId&&snapshot.transaction.from===owner&&snapshot.transaction.data===data,'Review the exact setup again.');
   if(kind==='token')need(await currentToken()===E.ZeroAddress,'This q-token already exists. Check again.');
   else need(await p.getCode(expected)==='0x','This QWallet already exists. Check again.');
   await p.call(snapshot.transaction);alive();
  };return snapshot;
 }
 async function mountFlow(root,{account,sessionId,sessionPublicKey,provider}){
  await inspectWallet(account);const qToken=await currentToken();need(qToken!==E.ZeroAddress,'Create this q-token first.');
  const currentProfile=await loadEffectiveProfile(row.name).catch(()=>({underlyings:[],pools:[],autoState:'unavailable'})),entry=currentProfile.pools?.find(x=>[x.key.currency0,x.key.currency1].some(a=>eq(a,token))),pool=entry?.key,quote=pool?(eq(pool.currency0,token)?pool.currency1:pool.currency0):E.ZeroAddress;
  const erc20=['function decimals()view returns(uint8)'];const decimals=Number(await new E.Contract(token,erc20,p).decimals()),quoteDecimals=quote===E.ZeroAddress?18:Number(await new E.Contract(quote,erc20,p).decimals());need(decimals>=0&&decimals<=36&&quoteDecimals>=0&&quoteDecimals<=36,'Unsupported token decimals.');
  const route=buy=>pool?({router:plan.router,manager:plan.manager,hops:[{key:pool,zeroForOne:buy?eq(pool.currency0,quote):eq(pool.currency0,token),hookData:'0x'}],wrapNative:E.ZeroAddress,feeOnInput:buy,feeBps:100}):null;
  const actions=await createLiveActions({chain:row.name,provider,account,qToken,sessionId,sessionPublicKey,scheme:2,pool,buyRoute:route(true),sellRoute:route(false),decimals,quoteDecimals});alive();
  const view=mountQTokenFlow(root,{symbol,chain:row.name==='robinhood'?'Robinhood Chain':row.name,actions});
  return{destroy(){view.destroy();actions.dispose();}};
 }
 async function checkPending(record){
  alive();if(record?.kind==='token'&&await currentToken()!==E.ZeroAddress)return'confirmed';
  if(record?.kind==='vault'&&E.isAddress(record.expected)&&await p.getCode(record.expected)!=='0x'){await inspectWallet(record.expected);return'confirmed';}
  if(record?.hash){const receipt=await p.getTransactionReceipt(record.hash);if(receipt?.status===0)return'reverted';}
  return'pending';
 }
 return{plan,abis,profile,owner,token,symbol,currentToken,inspectWallet,prepare,mountFlow,checkPending,nativeSymbol:plan.nativeSymbol,dispose(){dead=true;p.destroy();}};
}

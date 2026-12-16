// Injected read transport only: the connected wallet, then the site's read proxy.
import {guardSpend} from './qx-gas-reserve.ink-7af516aa-cbc1413f4144.mjs';
const uint=v=>{try{if(v==null)return null;const n=BigInt(v);return n>=0n?n:null;}catch{return null;}};
async function matching(provider,chainId){try{return provider&&BigInt(await provider.request({method:'eth_chainId'}))===BigInt(chainId)?provider:null;}catch{return null;}}
async function proxy(chainId,method,params,fetchImpl){
 if(!/^\d+$/.test(String(chainId)))return null;
 try{const r=await fetchImpl('/api/rpc/'+chainId,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(4000)});return r.ok?uint((await r.json()).result):null;}catch{return null;}
}
export function createGasPriceReader({fetchImpl=(...a)=>globalThis.fetch(...a),now=Date.now}={}) {
 const cache=new Map();return async({chainId,provider,fetchImpl:readFetch=fetchImpl})=>{
 const id=String(chainId);if(id==='solana')return null;const entry=cache.get(id);if(entry&&now()-entry.at<60000)return entry.value;
 let value=null,p=await matching(provider,id);try{if(p)value=uint(await p.request({method:'eth_gasPrice',params:[]}));}catch{}
 if(!value)value=await proxy(id,'eth_gasPrice',[],readFetch);if(value===0n)value=null;cache.set(id,{at:now(),value});return value;
 };}
const gasPriceReader=createGasPriceReader();
export async function readNativeBudget({chainId,owner,wantWei,balanceWei=null,provider,fetchImpl=(...a)=>globalThis.fetch(...a),gasPriceReader:readPrice=gasPriceReader}) {
 const id=String(chainId);let balance=uint(balanceWei);
 if(balance===null&&id!=='solana'){
 const p=await matching(provider,id);try{if(p)balance=uint(await p.request({method:'eth_getBalance',params:[owner,'latest']}));}catch{}
 if(balance===null)balance=await proxy(id,'eth_getBalance',[owner,'latest'],fetchImpl);
 }
 if(balance===null)throw Object.assign(Error('Refreshing'),{code:'balance_unavailable'});
 const gasPriceWei=await readPrice({chainId:id,provider,fetchImpl});return guardSpend({chainId:id,native:true,side:'buy',balanceWei:balance,wantWei,gasPriceWei});
}
export function requireBudget(result){if(result.refused)throw Object.assign(Error(result.message),result,{status:409});return result;}

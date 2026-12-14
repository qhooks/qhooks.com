// Launch presentation adapter only. Contract pins/creation remain the reviewed QPairs kit.
import * as E from '../vendor/ethers.mjs';
import {planHashes} from './plan-hashes.mjs';
import {verifyRelease} from './signing-core.mjs';
const need=(v,m)=>{if(!v)throw Error(m);},eq=(a,b)=>String(a).toLowerCase()===String(b).toLowerCase();
export const QPAIR_FACTORY='0x7BDd4731BF0B3C150Ac369215dcDB7118a4e1Aa1';
const iface=new E.Interface(['function createQToken(address) returns(address)','function tokenForUnderlying(address) view returns(address)']);
const launched=E.id('Launched(bytes32,address,address,address,string,string,string,uint8,address,int24,int24,uint256,uint24)');
export function qLaunchTransaction(token,chainId,owner){need(E.isAddress(token)&&token!==E.ZeroAddress&&E.isAddress(owner),'Check the launch token and wallet.');return{to:QPAIR_FACTORY,data:iface.encodeFunctionData('createQToken',[token]),value:'0',chainId:Number(chainId),from:owner,kind:'q-token'};}
export function assertQLaunchTransaction(tx,{token,chainId,owner}){const expected=qLaunchTransaction(token,chainId,owner);need(eq(tx.to,expected.to)&&eq(tx.data,expected.data)&&BigInt(tx.value??0)===0n&&Number(tx.chainId)===Number(chainId)&&eq(tx.from,owner),'Review the exact q-token creation again.');return true;}
export function launchReceiptToken(receipt,{factory,owner,hash}){
 need(receipt&&BigInt(receipt.status)===1n&&eq(receipt.transactionHash,hash),'The launch receipt has not confirmed.');
 const logs=(receipt.logs||[]).filter(l=>eq(l.address,factory)&&eq(l.topics?.[0],launched)&&l.topics?.length===4&&E.isHexString(l.topics[2],32)&&E.isHexString(l.topics[3],32)&&eq('0x'+l.topics[3].slice(-40),owner));
 need(logs.length===1,'The launch receipt must identify exactly one token.');const token='0x'+logs[0].topics[2].slice(-40);need(E.isAddress(token)&&token!==E.ZeroAddress&&/^0x0{24}/i.test(logs[0].topics[2]),'The launch token is invalid.');return E.getAddress(token);
}
export async function loadLaunchQContext(chainId,rpc,{fetcher=globalThis.fetch}={}){
 const json=async path=>{const r=await fetcher(path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});need(r.ok,'Q-token setup could not load. Try again.');return r.json();};
 const index=await json('/qpairs/index.json'),row=index.chains?.find(c=>c.live===true&&Number(c.chainId)===Number(chainId));if(!row)return null;
 const response=await fetcher('/qpairs/'+row.file,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)});need(response.ok,'Q-token plan could not load.');const raw=await response.text(),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),v=>v.toString(16).padStart(2,'0')).join('');need(sha===planHashes[row.name],'Q-token deployment plan changed.');
 const plan=JSON.parse(raw);need(plan.chainId===Number(chainId)&&eq(plan.addresses.factory,QPAIR_FACTORY),'Wrong q-token factory.');await verifyRelease(plan,rpc);
 const existing=async token=>{const raw=await rpc('eth_call',[{to:QPAIR_FACTORY,data:iface.encodeFunctionData('tokenForUnderlying',[token])},'latest']);return iface.decodeFunctionResult('tokenForUnderlying',raw)[0];};
 return{plan,existing,transaction:(token,owner)=>qLaunchTransaction(token,chainId,owner),async check(tx,token,owner){await verifyRelease(plan,rpc);assertQLaunchTransaction(tx,{token,chainId,owner});need(eq(await existing(token),E.ZeroAddress),'This q-token already exists. Check its status.');}};
}

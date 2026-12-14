import {renderSessionSummary} from './session-summary.qtoken-adbff89f0b-1e62eb02.mjs';
import * as E from '../vendor/ethers.mjs';
import {inspectSessionRequest,approveSessionRequest} from './session-review.qtoken-adbff89f0b-5b5d6eea.qauto-e1b082df-f2340232.mjs';
import {planHashes} from './plan-hashes.mjs';
import {unlockBackup} from './encrypted-key.mjs';
import {loadEffectiveProfile} from './auto-profile.qauto-e1b082df-9f42531d.mjs';
const $=id=>document.getElementById(id);let checked,provider,revision=0;
function reset(){revision++;checked=null;$('review').hidden=true;$('approve').disabled=true;provider?.destroy();provider=null;}
for(const id of ['request','chain','account','rpc'])$(id).addEventListener('change',reset);
$('key').onchange=()=>{$('approve').disabled=!checked||!$('key').files.length;};
const note=s=>{$('status').textContent=s;};
$('check').onclick=async()=>{reset();const rev=revision;$('check').disabled=true;try{
 const request=JSON.parse(await $('request').files[0].text()),account=$('account').value.trim(),rpc=$('rpc').value.trim();if(!E.isAddress(account)||request.account.toLowerCase()!==account.toLowerCase())throw Error('Enter your QWallet address independently of the request');if(!rpc.startsWith('https://')&&!/^http:\/\/127\.0\.0\.1:/.test(rpc))throw Error('Choose a public HTTPS RPC');
 const chain=$('chain').value,raw=await(await fetch(`/qpairs/${chain}.json`,{redirect:'error'})).text(),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),v=>v.toString(16).padStart(2,'0')).join('');if(sha!==planHashes[chain])throw Error('Reviewed deployment plan differs');const plan=JSON.parse(raw),abis=await(await fetch('/qpairs/abis.json')).json();provider=new E.JsonRpcProvider(rpc,undefined,{batchMaxCount:1});const hookRegistryRaw=await(await fetch('/qpairs/hook-admissions.json',{redirect:'error'})).text(),tokenProfile=()=>loadEffectiveProfile(chain),options={plan,provider,abis,hookRegistryRaw,tokenProfile},decoded=await inspectSessionRequest(request,options);if(rev!==revision)throw Error('Request changed. Check again');
 checked={request,options,decoded,rev};renderSessionSummary($('summary'),decoded.summary);$('review').hidden=false;$('approve').disabled=!$('key').files.length;note('Chain and QWallet checked. Read every permission before approving.');
}catch(e){note(e.shortMessage||e.message);}finally{$('check').disabled=false;}};
$('approve').onclick=async()=>{const c=checked;if(!c)return;$('approve').disabled=true;let signer;try{
 signer=await unlockBackup(await $('key').files[0].text(),$('passphrase').value);$('passphrase').value='';
 if(c.rev!==revision)throw Error('Request changed. Check again');const proof=await approveSessionRequest(c.request,{...c.options,signer,confirm:async summary=>c.rev===revision&&JSON.stringify(summary)===JSON.stringify(c.decoded.summary)});if(c.rev!==revision)throw Error('Request changed');
 const url=URL.createObjectURL(new Blob([JSON.stringify(proof,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='qpair-signature-response.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);note('Signature response saved. Return it to the first device to finish approval.');
}catch(e){note(e.shortMessage||e.message);$('approve').disabled=false;}finally{signer?.lock();$('passphrase').value='';$('key').value='';}};

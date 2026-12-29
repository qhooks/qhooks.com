import {FIRST_RUN_HOME_CHAINS} from "/qx-first-run-home.safe9-082a6a51da.session-59e4618ee381.walletpoll-5610E4E8.walletloop-4b8326093515.ink-7af516aa-024d66e7b6c7.locks2-dc695f981c.mjs";
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {qrMatrix} from './qx-first-run-qr.mjs';
export function firstRunDeposit(pref,{owner=null,target=globalThis.window}={}){
 const chainId=pref?.chainId??FIRST_RUN_HOME_CHAINS[pref?.asset]??FIRST_RUN_HOME_CHAINS.USDC;
 const family=String(chainId)==='solana'?'solana':'evm',network=family==='solana'?'Solana':chainById(chainId)?.name;
 // QHMulti.addressFor explicitly excludes watched accounts. A tour owner is a verified connection.
 let address=null;
 if(owner){
  const raw=typeof owner==='string'?owner:owner.owner,ownerFamily=typeof owner==='object'?owner.family:raw?.startsWith('solana:')?'solana':'evm';
  address=(family==='solana'&&pref?.solanaWallet)||target?.QHMulti?.addressFor?.(family)||(ownerFamily===family?raw?.replace(/^solana:/,''):null);
 }
 if(family==='evm'?!/^0x[0-9a-f]{40}$/i.test(address||''):! /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address||''))address=null;
 return {chainId:String(chainId),family,network:network||String(chainId),address};
}
export function firstRunDepositLabel(address,family='evm'){
 if(typeof address!=='string')return '';
 return address.slice(0,family==='solana'?4:6)+'…'+address.slice(-4);
}
export function firstRunQr(doc,address){
 const {modules}=qrMatrix(address),size=modules.length+8,ns='http://www.w3.org/2000/svg';
 const svg=doc.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 ${size} ${size}`);svg.setAttribute('role','img');svg.setAttribute('aria-label','Deposit address QR code');svg.setAttribute('data-qfr-qr','');svg.setAttribute('data-address',address);
 const bg=doc.createElementNS(ns,'rect');bg.setAttribute('width',size);bg.setAttribute('height',size);bg.setAttribute('fill','#fff');svg.append(bg);
 const path=doc.createElementNS(ns,'path');let d='';for(let y=0;y<modules.length;y++)for(let x=0;x<modules.length;x++)if(modules[y][x])d+=`M${x+4},${y+4}h1v1h-1z`;
 path.setAttribute('d',d);path.setAttribute('fill','#101411');svg.append(path);return svg;
}
// Observe existing sheets, never poll for wallet state or request a funding endpoint.
export function firstRunNativeSheet(target,ctx,{open,find,timeoutMs=2200}){
 return new Promise((resolve,reject)=>{
  const doc=target.document;let opened=false,stopped=false,timer,observer;
  const finish=error=>{if(stopped)return;stopped=true;clearTimeout(timer);observer?.disconnect();ctx.signal.removeEventListener('abort',cancel);error?reject(error):resolve();};
  const cancel=()=>finish(Error('The tour action was cancelled.'));
  const check=()=>{try{ctx.assertCurrent();const sheet=find();if(sheet&&sheet.isConnected&&!sheet.hidden&&(sheet.open===undefined||sheet.open)){opened=true;clearTimeout(timer);}else if(opened)finish();}catch(error){finish(error);}};
  ctx.signal.addEventListener('abort',cancel,{once:true});
  observer=new target.MutationObserver(check);observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open']});
  timer=setTimeout(()=>finish(Error('This setup could not open. You can skip and continue.')),timeoutMs);
  try{ctx.assertCurrent();open(check,finish);check();}catch(error){finish(error);}
 });
}
export function openFirstRunDeposit(target,ctx){
 let waiting=null;
 return firstRunNativeSheet(target,ctx,{
  find:()=>target.document.querySelector('dialog.pf-deposit-sheet'),
  open(check,fail){
   const click=()=>{const button=target.document.querySelector('.pf-deposit');if(!button||!button.getClientRects().length)return false;waiting?.disconnect();waiting=null;button.click();check();return true;};
   if(click())return;
   // This is the exact Portfolio Deposit control; funding() is private to that route.
   waiting=new target.MutationObserver(()=>{try{ctx.assertCurrent();click();}catch(error){fail(error);}});
   waiting.observe(target.document.body,{childList:true,subtree:true});target.location.hash='#/portfolio';
  }
 }).finally(()=>waiting?.disconnect());
}
export async function connectFirstRunWallet(target,ctx,family){
 ctx.assertCurrent();if(!target.QHWallet?.open)throw Error('Open Connect to choose your wallet.');
 const result=await target.QHWallet.open(family);ctx.assertCurrent();return result;
}

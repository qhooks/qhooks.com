import {getWalletHub} from "/wallet-hub-fresh.safe9-195abb319b.session-474a9853ae08.walletloop-b80e46034cb3.ink-7af516aa-2738cba09389.mjs";
import {INTENT,createReader,validateManifest} from './messier-safe-core-v2.mjs';
import {makeRpc} from './messier-safe-rpc-v1.mjs';
import {isMetaMaskEntry,isEmailEntry,requireMetaMask} from './messier-safe-wallet-v1.mjs';
const hub=getWalletHub(window),root=document.getElementById('safe-state');
const names=['Qhooks 1','Qhooks2'],fmt=value=>new Intl.NumberFormat('en',{maximumFractionDigits:4}).format(Number(value)/1e18);
let reader,state,busy=false,refreshing=false,selecting=false,choices=[],readerError='',status='',tone='',pendingHash='';
const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs))if(v!==false&&v!=null)n.setAttribute(k,v===true?'':v);n.append(...kids);return n;};
const rpc=makeRpc();
function say(text,kind=''){status=text;tone=kind;render();}
async function selectMetaMask(entry){
 if(busy||selecting)return;
 selecting=true;choices=[];say('Choose Qhooks 1 or Qhooks2 in MetaMask.');
 try{await hub.connect(entry.uuid);requireMetaMask(hub.snapshot().current);}
 catch(e){say(e.message||'MetaMask did not connect. Try again.','bad');}
 finally{selecting=false;render();}
}
function connectMetaMask(){
 if(busy||selecting)return;
 hub.scan();choices=hub.snapshot().wallets.filter(isMetaMaskEntry);
 if(choices.length===1){void selectMetaMask(choices[0]);return;}
 if(choices.length>1){say('Choose your MetaMask connection below.');return;}
 say('Use MetaMask Mobile in the wallet window, or open this page in MetaMask.');
 hub.open();
 const more=document.getElementById('qhc-more-wallets');if(more)more.open=true;
 const chain=document.getElementById('qhc-mobile-chain');if(chain?.querySelector('option[value="4663"]'))chain.value='4663';
 document.getElementById('qhc-mobile-login')?.focus();
}
document.getElementById('safe-metamask-switch').addEventListener('click',()=>{
 if(busy||selecting)return;
 if(isMetaMaskEntry(hub.snapshot().current?.entry))hub.open();else connectMetaMask();
});
async function refresh(){
 if(refreshing||busy||!reader)return;refreshing=true;render();
 try{state=await reader.snapshot();readerError='';}catch(e){state=null;readerError=e.message||'Could not verify the live Safe.';}
 finally{refreshing=false;render();}
}
async function ownerCheck(conn){
 requireMetaMask(conn,hub.snapshot().current);
 const [chain,accounts]=await Promise.all([conn.entry.provider.request({method:'eth_chainId'}),conn.entry.provider.request({method:'eth_accounts'})]);
 if(BigInt(chain)!==4663n||!Array.isArray(accounts)||String(accounts[0]).toLowerCase()!==String(conn.owner).toLowerCase())throw Error('The wallet account or network changed. Nothing was sent.');
}
async function send(kind){
 if(busy||refreshing||selecting)return;let conn=hub.snapshot().current;
 try{requireMetaMask(conn,hub.snapshot().current);}catch(e){say(e.message,'bad');return;}
 busy=true;pendingHash='';say('Checking the transfer and current Safe nonce…');
 try{
  if(String(conn.chainId)!=='4663'){say('Switching to Robinhood Chain…');conn=await hub.switchChain('4663');if(!conn)throw Error('Switch your wallet to Robinhood Chain, then try again.');}
  await ownerCheck(conn);
  const s=await reader.snapshot();state=s;
  const tx=await reader.prepare(kind,conn.owner,s);
  const block=await rpc('eth_getBlockByNumber',['latest',false]);
  if(block.baseFeePerGas){let tip='0x0';try{tip=await conn.entry.provider.request({method:'eth_maxPriorityFeePerGas'});}catch{}
   tx.maxPriorityFeePerGas='0x'+BigInt(tip).toString(16);tx.maxFeePerGas='0x'+(BigInt(block.baseFeePerGas)*2n+BigInt(tip)).toString(16);}
  await reader.finalCheck(s);await ownerCheck(conn);
  say('Simulation passed for 2,600,000 QHOOKS to 0xA071818083694F2dB7A06a3F4830d87385d1DF42. Confirm this '+(kind==='approve'?'approval':'transfer')+' in MetaMask.');
  pendingHash=await conn.entry.provider.request({method:'eth_sendTransaction',params:[tx]});
  say('Sent. Waiting for confirmation…');
  let receipt=null;
  for(let i=0;i<120;i++){receipt=await rpc('eth_getTransactionReceipt',[pendingHash]);if(receipt)break;await new Promise(resolve=>setTimeout(resolve,2000));}
  if(!receipt)throw Error('Still pending. Check this transaction before trying again.');
  if(receipt.status!=='0x1')throw Error('The transaction failed. Check wallet activity before trying again.');
  if(kind==='exec'){
   await reader.receiptProof(receipt,s.hash);state=await reader.snapshot();
   if(!state.done||state.nonce<=s.nonce)throw Error('Receipt received, but the final transfer read-back is not yet confirmed. Refresh to check.');
   say('Confirmed: 2,600,000 QHOOKS transferred to 0xA071…DF42.','ok');
  }else{
   state=await reader.snapshot();const me=INTENT.owners.indexOf(String(conn.owner).toLowerCase());
   if(state.hash!==s.hash||!state.approved[me])throw Error('The Safe nonce changed. Refresh to check the current approval.');
   say('Approved. Open this link with '+names[1-me]+' to send.','ok');
  }
 }catch(e){
  const cancelled=!pendingHash&&/reject|denied|cancel|4001/i.test(e?.message||'');
  say(cancelled?'Cancelled in your wallet. Nothing was sent.':(e?.message||'That did not go through.'),'bad');
 }finally{busy=false;await refresh();render();}
}
function render(){
 const conn=hub.snapshot().current,i=INTENT.owners.indexOf(String(conn?.owner).toLowerCase());
 const metamask=isMetaMaskEntry(conn?.entry),header=document.getElementById('safe-metamask-switch');
 header.textContent=metamask?'MetaMask · '+conn.owner.slice(0,6)+'…'+conn.owner.slice(-4):'Use MetaMask';header.disabled=busy||selecting;
 let label=conn?'Switch to MetaMask':'Connect MetaMask owner',action=connectMetaMask,note=conn?'Your '+(isEmailEntry(conn.entry)?'QHooks email wallet':'current wallet')+' is connected. Switch to the MetaMask Safe owner before approving.':'Connect Qhooks 1 or Qhooks2 in MetaMask. Both owners authorize the same fixed transfer.',disabled=busy||refreshing||selecting;
 if(!state){disabled=true;label=readerError?'Unable to verify':'Checking the live Safe…';note=readerError||'Reading owners, balance, nonce and transfer history.';}
 else if(state.done){disabled=true;label='Transfer complete';note='The exact transfer is confirmed on-chain. Continue to Messier below.';}
 else if(state.safeBalance<BigInt(INTENT.amount)){disabled=true;label='Not enough liquid QHOOKS';note='The fixed amount is 2,600,000 QHOOKS. Nothing can be sent.';}
 else if(metamask&&i<0){label='Choose a Safe owner in MetaMask';action=()=>hub.open();note='This MetaMask account is not a Safe owner. Choose Qhooks 1 or Qhooks2 in MetaMask, then return here.';}
 else if(metamask&&i>=0){
  if(state.approved[1-i]){label='Step 2 · Send 2,600,000 QHOOKS';action=()=>send('exec');note=names[1-i]+' approved this Safe nonce. Sending from '+names[i]+' completes the transfer.';}
  else if(state.approved[i]){disabled=true;label='Waiting for '+names[1-i];note='Approved by '+names[i]+'. Open this same link with '+names[1-i]+' to send.';}
  else{label='Step 1 · Approve as '+names[i];action=()=>send('approve');note='This approves only the fixed transfer at the live Safe nonce. Then '+names[1-i]+' sends.';}
 }
 if(busy)label='Waiting for confirmation…';
 else if(selecting)label='Connecting MetaMask…';
 const button=el('button',{type:'button',class:'go',disabled},label);button.addEventListener('click',action);
 const refreshButton=el('button',{type:'button',class:'refresh',disabled:busy||refreshing},refreshing?'Refreshing…':'Refresh');refreshButton.addEventListener('click',refresh);
 const owners=el('div',{class:'owners'},...INTENT.owners.map((a,j)=>el('div',{class:'owner'},el('div',{},names[j],el('small',{},a.slice(0,8)+'…'+a.slice(-4))),el('span',{class:'badge'},state?.done?'Complete':state?.approved[j]?'Approved':'Not approved'))));
 const connection=el('p',{class:'safe-wallet-current'},conn?(metamask?'MetaMask':isEmailEntry(conn.entry)?'QHooks email wallet':conn.entry.name||'Other wallet')+' · '+conn.owner:'No MetaMask owner connected');
 const options=el('div',{class:'safe-wallet-options'},...choices.map(entry=>{const b=el('button',{type:'button',disabled:busy||selecting},entry.name||'MetaMask');b.addEventListener('click',()=>selectMetaMask(entry));return b;}));
 const contents=[el('div',{class:'meta'},el('span',{},state?'Live Safe nonce '+state.nonce:'Safe read-back'),refreshButton),connection,owners,button,el('p',{class:'notice'},note),options,el('p',{class:'status',role:'status','aria-live':'polite','data-tone':tone||false},status)];
 if(!metamask)contents.push(el('a',{class:'safe-phone-link',href:'https://metamask.app.link/dapp/qhooks.com/safe-messier-fund.html?chain=4663'},'Open this page in MetaMask'));
 if(state)contents.push(el('p',{class:'hint'},'Safe: '+fmt(state.safeBalance)+' QHOOKS · Receiving wallet: '+fmt(state.recipientBalance)+' QHOOKS'));
 const hash=state?.done?.transactionHash||pendingHash;if(hash)contents.push(el('a',{class:'text-link',href:'https://robinhoodchain.blockscout.com/tx/'+hash,target:'_blank',rel:'noopener noreferrer'},'View transaction on-chain'));
 root.replaceChildren(...contents);root.setAttribute('aria-busy',String(busy||refreshing));
}
render();
fetch('/messier-safe-v2.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Transfer details are unavailable.');return r.json();}).then(m=>{reader=createReader(rpc,validateManifest(m));return refresh();}).catch(e=>{readerError=e.message;render();});
hub.subscribe(()=>{render();if(!busy)refresh();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});

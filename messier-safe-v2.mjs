import {getWalletHub} from '/wallet-hub-fresh.mjs';
import {INTENT,createReader,validateManifest} from './messier-safe-core-v2.mjs';
import {makeRpc} from './messier-safe-rpc-v1.mjs';
const hub=getWalletHub(window),root=document.getElementById('safe-state');
const names=['Qhooks 1','Qhooks2'],fmt=value=>new Intl.NumberFormat('en',{maximumFractionDigits:4}).format(Number(value)/1e18);
let reader,state,busy=false,refreshing=false,readerError='',status='',tone='',pendingHash='';
const el=(tag,attrs={},...kids)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs))if(v!==false&&v!=null)n.setAttribute(k,v===true?'':v);n.append(...kids);return n;};
const rpc=makeRpc();
function say(text,kind=''){status=text;tone=kind;render();}
async function refresh(){
 if(refreshing||busy||!reader)return;refreshing=true;render();
 try{state=await reader.snapshot();readerError='';}catch(e){state=null;readerError=e.message||'Could not verify the live Safe.';}
 finally{refreshing=false;render();}
}
async function ownerCheck(conn){
 const current=hub.snapshot().current;
 if(current?.entry.provider!==conn.entry.provider||String(current?.owner).toLowerCase()!==String(conn.owner).toLowerCase())throw Error('Your wallet changed. Refresh and try again.');
 const [chain,accounts]=await Promise.all([conn.entry.provider.request({method:'eth_chainId'}),conn.entry.provider.request({method:'eth_accounts'})]);
 if(BigInt(chain)!==4663n||!Array.isArray(accounts)||String(accounts[0]).toLowerCase()!==String(conn.owner).toLowerCase())throw Error('The wallet account or network changed. Nothing was sent.');
}
async function send(kind){
 if(busy||refreshing)return;let conn=hub.snapshot().current;if(!conn){hub.open();return;}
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
  say('Simulation passed. Confirm this '+(kind==='approve'?'approval':'transfer')+' in your wallet.');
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
 let label='Connect an owner wallet',action=()=>hub.open(),note='Use Qhooks 1 or Qhooks2. Both owners authorize the same fixed transfer.',disabled=busy||refreshing;
 if(!state){disabled=true;label=readerError?'Unable to verify':'Checking the live Safe…';note=readerError||'Reading owners, balance, nonce and transfer history.';}
 else if(state.done){disabled=true;label='Transfer complete';note='The exact transfer is confirmed on-chain. Continue to Messier below.';}
 else if(state.safeBalance<BigInt(INTENT.amount)){disabled=true;label='Not enough liquid QHOOKS';note='The fixed amount is 2,600,000 QHOOKS. Nothing can be sent.';}
 else if(conn&&i<0){label='Switch to an owner wallet';note='This wallet cannot authorize the Safe. Choose Qhooks 1 or Qhooks2.';}
 else if(i>=0){
  if(state.approved[1-i]){label='Step 2 · Send 2,600,000 QHOOKS';action=()=>send('exec');note=names[1-i]+' approved this Safe nonce. Sending from '+names[i]+' completes the transfer.';}
  else if(state.approved[i]){disabled=true;label='Waiting for '+names[1-i];note='Approved by '+names[i]+'. Open this same link with '+names[1-i]+' to send.';}
  else{label='Step 1 · Approve as '+names[i];action=()=>send('approve');note='This approves only the fixed transfer at the live Safe nonce. Then '+names[1-i]+' sends.';}
 }
 if(busy)label='Waiting for confirmation…';
 const button=el('button',{type:'button',class:'go',disabled},label);button.addEventListener('click',action);
 const refreshButton=el('button',{type:'button',class:'refresh',disabled:busy||refreshing},refreshing?'Refreshing…':'Refresh');refreshButton.addEventListener('click',refresh);
 const owners=el('div',{class:'owners'},...INTENT.owners.map((a,j)=>el('div',{class:'owner'},el('div',{},names[j],el('small',{},a.slice(0,8)+'…'+a.slice(-4))),el('span',{class:'badge'},state?.done?'Complete':state?.approved[j]?'Approved':'Not approved'))));
 const contents=[el('div',{class:'meta'},el('span',{},state?'Live Safe nonce '+state.nonce:'Safe read-back'),refreshButton),owners,button,el('p',{class:'notice'},note),el('p',{class:'status',role:'status','aria-live':'polite','data-tone':tone||false},status)];
 if(state)contents.push(el('p',{class:'hint'},'Safe: '+fmt(state.safeBalance)+' QHOOKS · Receiving wallet: '+fmt(state.recipientBalance)+' QHOOKS'));
 const hash=state?.done?.transactionHash||pendingHash;if(hash)contents.push(el('a',{class:'text-link',href:'https://robinhoodchain.blockscout.com/tx/'+hash,target:'_blank',rel:'noopener noreferrer'},'View transaction on-chain'));
 root.replaceChildren(...contents);root.setAttribute('aria-busy',String(busy||refreshing));
}
render();
fetch('/messier-safe-v2.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Transfer details are unavailable.');return r.json();}).then(m=>{reader=createReader(rpc,validateManifest(m));return refresh();}).catch(e=>{readerError=e.message;render();});
hub.subscribe(()=>{render();if(!busy)refresh();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});

// Fixed ERC20 CALL, using the existing arb2 owner approveHash / other-owner execute flow.
// No keys, signatures or transactions are generated on page load.
export const INTENT=Object.freeze({chainId:4663,safe:'0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71',token:'0x20429af7ca3b0ce4d99edbaa0693f26c5df05195',recipient:'0xaf48a5ab32ef96ee7a72ed6ed4534be1bc928c73',amount:'2600000000000000000000000',owners:['0x88db60586866294409e47bbbb0b436104f09c1b5','0x9b13398df547c18e68d1cfe086ff1cb5f1a84127']});
export const TRANSFER_TOPIC='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const word=v=>(typeof v==='string'&&v.startsWith('0x')?v.slice(2):BigInt(v).toString(16)).padStart(64,'0');
const bytes=v=>word((v.length-2)/2)+v.slice(2).padEnd(Math.ceil((v.length-2)/64)*64,'0');
const lower=v=>String(v||'').toLowerCase();
const need=(v,message)=>{if(!v)throw Error(message);};
export const transferData='0xa9059cbb'+word(INTENT.recipient)+word(INTENT.amount);
const signatures='0x'+INTENT.owners.map(o=>word(o)+word(0)+'01').join('');
const head=last=>[word(INTENT.token),word(0),word(320),word(0),word(0),word(0),word(0),word(0),word(0),word(last)].join('');
export const hashData=nonce=>'0xd8d11f78'+head(nonce)+bytes(transferData);
export const execData='0x6a761202'+head(320+bytes(transferData).length/2)+bytes(transferData)+bytes(signatures);
export const approvalData=hash=>'0xd4d9bdcd'+hash.slice(2);
const balanceData=address=>'0x70a08231'+word(address);
async function sha256(hex){const raw=Uint8Array.from(hex.slice(2).match(/../g)||[],x=>parseInt(x,16));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');}
export function validateManifest(m){
 for(const k of ['chainId','safe','token','recipient','amount'])need(m[k]===INTENT[k],'The fixed transfer details do not match. Nothing can be sent.');
 need(m.decimals===18&&m.threshold===2&&JSON.stringify(m.owners)===JSON.stringify(INTENT.owners),'The owner configuration does not match.');
 need(m.transferData===transferData&&m.rpc==='https://rpc.mainnet.chain.robinhood.com','The transfer or network does not match.');
 need(m.executionSuccessTopic==='0x442e715f626346e8c54381002da614f62bee8d27386535b2521ec8540898556e','The receipt event identity does not match.');
 need(Number.isSafeInteger(m.startBlock)&&m.startBlock>0,'The transfer history starting block is missing.');
 for(const k of ['safe','singleton','token'])need(/^0x[0-9a-f]{40}$/.test(m.runtime?.[k]?.address)&&/^[0-9a-f]{64}$/.test(m.runtime[k].sha256),'Contract identity is missing.');
 need(m.runtime.safe.address===INTENT.safe&&m.runtime.token.address===INTENT.token,'Contract identity does not match.');
 return m;
}
export function createReader(rpc,m){
 validateManifest(m);
 const call=(to,data,from,tag='latest')=>rpc('eth_call',[{to,data,...(from?{from}:{})},tag]);
 const transferLog=log=>lower(log.address)===INTENT.token&&lower(log.topics?.[0])===TRANSFER_TOPIC&&lower(log.topics?.[1])==='0x'+word(INTENT.safe)&&lower(log.topics?.[2])==='0x'+word(INTENT.recipient)&&BigInt(log.data||0)===BigInt(INTENT.amount)&&log.removed!==true;
 async function receiptProof(receipt,expectedHash){
  need(receipt?.status==='0x1','The transaction did not succeed. Check wallet activity before trying again.');
  const tx=await rpc('eth_getTransactionByHash',[receipt.transactionHash]);
  need(lower(tx?.to)===INTENT.safe&&lower(tx.input||tx.data)===execData,'The receipt is not this fixed Safe transfer.');
  const success=(receipt.logs||[]).find(l=>lower(l.address)===INTENT.safe&&lower(l.topics?.[0])===m.executionSuccessTopic&&(!expectedHash||lower(l.data?.slice(0,66))===lower(expectedHash)));
  need(success&&(receipt.logs||[]).some(transferLog),'The receipt does not confirm the exact QHOOKS transfer.');
  return {transactionHash:receipt.transactionHash,blockNumber:receipt.blockNumber};
 }
 async function completed(tag){
  let end=BigInt(tag),start=BigInt(m.startBlock),count=0;
  need(end>=start,'The network is behind the prepared transfer.');
  // Scan every interval back to preparation, failing closed rather than silently skipping history.
  while(end>=start){
   need(++count<=500,'Transfer history needs a fresh review. Nothing can be sent.');
   const from=end-start>24999n?end-24999n:start;
   const logs=await rpc('eth_getLogs',[{address:INTENT.token,fromBlock:'0x'+from.toString(16),toBlock:'0x'+end.toString(16),topics:[TRANSFER_TOPIC,'0x'+word(INTENT.safe),'0x'+word(INTENT.recipient)]}]);
   need(Array.isArray(logs),'Transfer history could not be verified.');
   for(const log of logs.filter(transferLog)){
    const receipt=await rpc('eth_getTransactionReceipt',[log.transactionHash]);
    return await receiptProof(receipt);
   }
   end=from-1n;
  }
  return null;
 }
 async function snapshot(){
  need(BigInt(await rpc('eth_chainId',[]))===4663n,'Wrong RPC network. Nothing can be sent.');
  const block=await rpc('eth_getBlockByNumber',['latest',false]);const tag=block.number;
  const [ownersRaw,threshold,nonce,safeBalance,recipientBalance,decimals,singleton,done,...codes]=await Promise.all([
   call(INTENT.safe,'0xa0e67e2b',null,tag),call(INTENT.safe,'0xe75235b8',null,tag),call(INTENT.safe,'0xaffed0e0',null,tag),
   call(INTENT.token,balanceData(INTENT.safe),null,tag),call(INTENT.token,balanceData(INTENT.recipient),null,tag),call(INTENT.token,'0x313ce567',null,tag),
   rpc('eth_getStorageAt',[INTENT.safe,'0x0',tag]),completed(tag),
   ...['safe','singleton','token'].map(k=>rpc('eth_getCode',[m.runtime[k].address,tag]))]);
  const ownerWords=ownersRaw.slice(2).match(/.{64}/g)||[];
  const owners=ownerWords.slice(2).map(w=>'0x'+w.slice(-40)).sort();
  need(ownerWords[0]===word(32)&&ownerWords[1]===word(2)&&JSON.stringify(owners)===JSON.stringify(INTENT.owners)&&BigInt(threshold)===2n,'The Safe owners or threshold changed. Nothing can be sent.');
  need(BigInt(decimals)===18n&&'0x'+singleton.slice(-40)===m.runtime.singleton.address,'The token or Safe implementation changed. Nothing can be sent.');
  for(let i=0;i<codes.length;i++)need(codes[i]!=='0x'&&await sha256(codes[i])===m.runtime[['safe','singleton','token'][i]].sha256,'Contract code changed. Nothing can be sent.');
  const hash=await call(INTENT.safe,hashData(BigInt(nonce)),null,tag);
  need(/^0x[0-9a-f]{64}$/i.test(hash),'The Safe transaction hash is unavailable.');
  const approved=await Promise.all(INTENT.owners.map(o=>call(INTENT.safe,'0x7d832974'+word(o)+hash.slice(2),null,tag).then(v=>BigInt(v)!==0n)));
  return {block,nonce:BigInt(nonce),hash,approved,done,safeBalance:BigInt(safeBalance),recipientBalance:BigInt(recipientBalance)};
 }
 async function prepare(kind,owner,s){
  const i=INTENT.owners.indexOf(lower(owner));need(i>=0,'Connect one of the two Safe owner wallets.');
  need(!s.done,'This transfer is already complete. Nothing was sent.');
  need(s.safeBalance>=BigInt(INTENT.amount),'The Safe does not have 2,600,000 liquid QHOOKS. Nothing was sent.');
  if(kind==='exec')need(s.approved[1-i],'The other owner has not approved this live Safe nonce. Nothing was sent.');
  else need(kind==='approve'&&!s.approved[i]&&!s.approved[1-i],'The approval state changed. Refresh before signing.');
  need(BigInt(await call(INTENT.token,transferData,INTENT.safe))===1n,'The QHOOKS transfer simulation failed. Nothing was sent.');
  const data=kind==='exec'?execData:approvalData(s.hash);
  const sim=await call(INTENT.safe,data,owner);
  if(kind==='exec')need(BigInt(sim)===1n,'The Safe execution simulation failed. Nothing was sent.');
  const estimated=BigInt(await rpc('eth_estimateGas',[{from:owner,to:INTENT.safe,data,value:'0x0'}]));
  need(estimated>0n,'Gas could not be estimated. Nothing was sent.');
  return {from:owner,to:INTENT.safe,data,value:'0x0',chainId:'0x1237',gas:'0x'+(estimated*13n/10n).toString(16)};
 }
 async function finalCheck(s){
  const fresh=await snapshot();
  need(!fresh.done&&fresh.nonce===s.nonce&&fresh.hash===s.hash&&JSON.stringify(fresh.approved)===JSON.stringify(s.approved),'The Safe changed while preparing. Refresh and review again; nothing was sent.');
  need(fresh.safeBalance>=BigInt(INTENT.amount),'The Safe balance changed. Nothing was sent.');
  return fresh;
 }
 return {snapshot,prepare,finalCheck,receiptProof,call};
}

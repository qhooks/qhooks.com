// OFT v2 wire format. Existing ABI/keccak primitives keep encoding shared with the toolkit.
import {abiEncode} from './full-launch/packages/launchpad/abi-encode.mjs';
import {keccak_256} from './full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
export const ZERO_CHAIN=Object.freeze({chainId:'33002',eid:33002,endpoint:'0xc8cb2dfb4e970e66cc1566703cdcd25a3e7cb9c0'});
export const ZRO='0x6985884c4392d348587b19cb9eaaf157f13271cd';
export const SOURCES=Object.freeze([{id:'1',name:'Ethereum',key:'ethereum',native:'ETH',eid:30101},{id:'8453',name:'Base',key:'base',native:'ETH',eid:30184},{id:'42161',name:'Arbitrum',key:'arbitrum',native:'ETH',eid:30110},{id:'56',name:'BNB',key:'bnb',native:'BNB',eid:30102}].map(Object.freeze));
export const IOFT_SIGNATURES=Object.freeze({quoteSend:'quoteSend((uint32,bytes32,uint256,uint256,bytes,bytes,bytes),bool)',quoteOFT:'quoteOFT((uint32,bytes32,uint256,uint256,bytes,bytes,bytes))',send:'send((uint32,bytes32,uint256,uint256,bytes,bytes,bytes),(uint256,uint256),address)'});
export const selector=s=>'0x'+Array.from(keccak_256(new TextEncoder().encode(s))).slice(0,4).map(x=>x.toString(16).padStart(2,'0')).join('');
export const word=v=>BigInt(v).toString(16).padStart(64,'0');
export function walletAddress(v){if(typeof v!=='string'||!/^0x[0-9a-f]{40}$/i.test(v)||/^0x0{40}$/i.test(v))throw Error('Connect an EVM wallet.');return v.toLowerCase();}
export function uint(v){if(typeof v!=='string'||! /^(?:0|[1-9]\d{0,77})$/.test(v)||BigInt(v)>2n**256n-1n)throw Error('Invalid amount.');return BigInt(v);}
export function sendParam(wallet,amountLD,minAmountLD=amountLD){const amount=uint(amountLD),min=uint(minAmountLD);if(amount<=0n||min>amount)throw Error('Invalid amount.');return {dstEid:33002,to:'0x'+walletAddress(wallet).slice(2).padStart(64,'0'),amountLD,minAmountLD,extraOptions:'0x',composeMsg:'0x',oftCmd:'0x'};}
export function encodeParam(p){
 if(p.dstEid!==33002||!/^0x0{24}[0-9a-f]{40}$/.test(p.to)||BigInt(p.to)===0n||p.extraOptions!=='0x'||p.composeMsg!=='0x'||p.oftCmd!=='0x')throw Error('Invalid destination parameters.');
 if(uint(p.amountLD)<=0n||uint(p.minAmountLD)>uint(p.amountLD))throw Error('Invalid amount.');
 return abiEncode(['uint32','bytes32','uint256','uint256','bytes','bytes','bytes'],['33002',p.to,p.amountLD,p.minAmountLD,p.extraOptions,p.composeMsg,p.oftCmd]).slice(2);
}
export function encodeQuote(p){return selector(IOFT_SIGNATURES.quoteSend)+word(64)+word(0)+encodeParam(p);}
export function encodeQuoteOFT(p){return selector(IOFT_SIGNATURES.quoteOFT)+word(32)+encodeParam(p);}
export function encodeSend(p,fee,wallet){const native=uint(fee.nativeFee),lz=uint(fee.lzTokenFee);if(lz!==0n)throw Error('Native fee quote required.');return selector(IOFT_SIGNATURES.send)+word(128)+word(native)+word(lz)+walletAddress(wallet).slice(2).padStart(64,'0')+encodeParam(p);}
export function readWords(data,min=1){if(typeof data!=='string'||!/^0x(?:[0-9a-f]{64})+$/i.test(data)||data.length<2+min*64||data.length>32770)throw Error('Unreadable contract response.');return data.slice(2).match(/.{64}/g).map(x=>BigInt('0x'+x));}
export function decodeFee(data){const w=readWords(data,2);if(w.length!==2||w[1]!==0n||w[0]===0n)throw Error('Native fee quote unavailable.');return{nativeFee:w[0].toString(),lzTokenFee:'0'};}
export function decodeBytes(data){const w=readWords(data,2);if(w[0]!==32n||w[1]>2048n||2+128+Number(w[1])*2>data.length)throw Error('Unreadable options.');return '0x'+data.slice(130,130+Number(w[1])*2);}
export function decodeReceipt(data){const w=readWords(data,6);if(w[2]<160n||w[2]%32n||w[2]/32n>=BigInt(w.length)||w[3]===0n||w[4]===0n||w[4]>w[3])throw Error('OFT amount unavailable.');return{amountSentLD:w[3].toString(),amountReceivedLD:w[4].toString()};}
export function units(v,decimals=18){if(typeof v!=='string'||!/^\d+(?:\.\d+)?$/.test(v)||v.length>100)throw Error('Enter a decimal amount.');const[a,b='']=v.split('.');if(b.length>decimals)throw Error('Too many decimal places.');const n=BigInt(a+b.padEnd(decimals,'0'));if(n<=0n||n>2n**256n-1n)throw Error('Enter an amount.');return n.toString();}
export function formatUnits(v,decimals=18){const s=uint(v).toString().padStart(decimals+1,'0');return s.slice(0,-decimals)+(s.slice(-decimals).replace(/0+$/,'')?'.'+s.slice(-decimals).replace(/0+$/,''):'');}
export function scanStatus(body,binding){
 const hash=String(binding.sourceHash||'').toLowerCase(),src=SOURCES.find(s=>s.id===binding.chainId);
 const rows=Array.isArray(body?.data)?body.data:[];
 const matches=rows.filter(m=>String(m?.source?.tx?.txHash||'').toLowerCase()===hash&&Number(m?.pathway?.srcEid)===src?.eid&&Number(m?.pathway?.dstEid)===33002&&String(m?.pathway?.sender?.address||'').toLowerCase()===ZRO&&/^0x[0-9a-f]{64}$/i.test(m?.guid||'')&&(!binding.guid||m.guid.toLowerCase()===binding.guid.toLowerCase()));
 if(matches.length!==1)return{state:'unknown',providerStatus:'UNKNOWN',message:'Delivery is not confirmed. Check the same transfer.'};
 const m=matches[0],status=String(m?.status?.name||'').toUpperCase();
 const states={INFLIGHT:'submitted',DELIVERED:'delivered',FAILED:'failed',BLOCKED:'blocked'};
 return{state:states[status]||'unknown',providerStatus:states[status]?status:'UNKNOWN',guid:typeof m.guid==='string'?m.guid:null,destinationBalance:null,scanUrl:'https://layerzeroscan.com/tx/'+hash,message:status==='DELIVERED'?'Delivered on Zero.':status==='FAILED'?'Delivery failed. Check the existing transfer on LayerZero Scan.':status==='BLOCKED'?'Delivery is blocked. Check the existing transfer on LayerZero Scan.':'Arrives on Zero · track on LayerZero Scan'};
}
// Durable local journal: persist before opening a wallet; every uncertain result remains a resend fence.
export function createZeroJournal(store){
 const key='qhooks:zero-oft:v1';
 const read=()=>{try{const v=JSON.parse(store.getItem(key)||'[]');if(!Array.isArray(v))throw 0;return v;}catch{throw Error('Transfer journal is unavailable. Do not send again.');}};
 const write=rows=>{try{store.setItem(key,JSON.stringify(rows));if(store.getItem(key)!==JSON.stringify(rows))throw 0;}catch{throw Error('Save this browser’s transfer journal before sending.');}};
 const pending=wallet=>read().find(x=>x.wallet===walletAddress(wallet)&&!['delivered','cancelled'].includes(x.state));
 return{read,pending,begin(op){if(pending(op.wallet))throw Error('Check the existing transfer before sending again.');const row={...op,wallet:walletAddress(op.wallet),state:'signing',sourceHash:null};const all=read(),open=all.filter(x=>!['delivered','cancelled'].includes(x.state));if(open.length>=32)throw Error('Review pending transfers before starting another.');write([...open,...all.filter(x=>['delivered','cancelled'].includes(x.state)).slice(-10),row]);return row;},update(id,patch){const rows=read(),row=rows.find(x=>x.id===id);if(!row)throw Error('Transfer journal entry missing.');if(Object.keys(patch).some(k=>!['state','sourceHash','providerStatus','checkedAt'].includes(k)))throw Error('Invalid journal update.');Object.assign(row,patch);write(rows);return row;}};
}
// Zero → EVM outflow: TODO once a supported destination RPC exists.

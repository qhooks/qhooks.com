import{chainById}from'./chains.ink-7af516aa-f39f5fa08dc7.mjs';
import{launchQuick}from"/qx-terminal-feed-core.safe9-0b2b7696bf.session-450457ee56eb.walletpoll-8F27AC25.walletloop-d182e1e6f5b4.ink-7af516aa-9b61de1ddd26.mjs";
import{listBuyLabel}from'./qx-list-buy.mjs';
export function homeTradeLink(m,{storage}={}){
 let quick={};try{quick=JSON.parse(storage?.getItem('qhooks:terminal:quick')||'{}')}catch{}
 const q=launchQuick(m,quick),chain=String(m.chainId),token=chain==='solana'?m.token:String(m.controller||m.token||'').toLowerCase();
 if(!(chain==='solana'?/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(token||''):/^\d+$/.test(chain)&&/^0x[0-9a-f]{40}$/.test(token)))return null;
 const amount=/^\d{1,18}(?:\.\d{1,18})?$/.test(q.value)&&Number(q.value)>0?q.value:({eth:'0.01',bnb:'0.05',hype:'0.1',usd:'10'})[q.cls];
 const native=chainById(chain)?.native,matchingNative=!!native&&['eth','bnb','hype'].includes(q.cls)&&q.unit===native&&!q.stock;
 // The existing legacy amt contract always selects native payment. A dollar quick
 // amount must never be reinterpreted as ETH/SOL. Other quotes open their own ticket.
 // New terminal route (2026-12-01): classic /terminal# links are retired. A native-coin amount maps to sheet=buy&native=<n>
 // (read by the phone trade sheet; until it ships the page simply opens on buy). Nothing ever sends on load.
 const query=matchingNative?'?'+new URLSearchParams({sheet:'buy',native:amount}).toString():'';
 // Batch G: one short verb on the button (the row already names the token); the accessible name keeps the token.
 const verb=listBuyLabel(m.symbol,{verb:matchingNative?'Buy':'Trade',fallback:'token'});
 return {href:'/#/token/'+chain+'/'+token+query,label:verb.text,ariaLabel:verb.ariaLabel,amount:matchingNative?amount:null,unit:q.unit};
}

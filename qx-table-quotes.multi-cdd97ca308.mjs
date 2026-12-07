// Immutable multi-pool factories accept addresses as codes. QHooks prepares table indices only.
export const TABLE_QUOTE_PAUSED='Pairing with any token is paused while we add a safety check';
export function tableQuoteCode(value){
 let n;try{if(!['number','bigint','string'].includes(typeof value)||typeof value==='number'&&!Number.isSafeInteger(value)||typeof value==='string'&&!/^[0-9]{1,3}$/.test(value))throw Error();n=BigInt(value);}catch{throw new TypeError(TABLE_QUOTE_PAUSED);}
 if(n<0n||n>=256n)throw new TypeError(TABLE_QUOTE_PAUSED);return n;
}
export function tableQuoteAddress(chain,value){const token=String(value||'').toLowerCase();return token===chain?.quote?.address?.toLowerCase()||[...(chain?.simpleLaunchMulti?.quotes||[]),...(chain?.simpleLaunchPairs?.quotes||[])].some(q=>Number.isInteger(q[0])&&q[0]>0&&q[0]<256&&String(q[2]).toLowerCase()===token);}
export function customQuotePools(chain,pools){return(Array.isArray(pools)?pools:[]).filter(p=>/^0x[0-9a-f]{40}$/i.test(p?.quote||'')&&!tableQuoteAddress(chain,p.quote));}

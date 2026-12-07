import{TABLE_QUOTE_PAUSED}from'./qx-table-quotes.multi-cdd97ca308.mjs';
export const ANY_TOKEN_NOTE=TABLE_QUOTE_PAUSED;
export function checkedAddressQuote(){throw Error(TABLE_QUOTE_PAUSED);}
export function mountAnyTokenPicker(host,{doc=globalThis.document}={}){
 const message=doc.createElement('p');message.className='qq-start-note';message.setAttribute('role','status');message.textContent=TABLE_QUOTE_PAUSED;host.replaceChildren(message);
 return{message,setChain(){},dispose(){host.replaceChildren();},async choose(){throw Error(TABLE_QUOTE_PAUSED);}};
}

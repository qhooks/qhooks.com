import {keptLine,addGasTarget} from './qx-gas-reserve.ink-7af516aa-cbc1413f4144.mjs';
export {keptLine,decimalUnits,reserveFor} from './qx-gas-reserve.ink-7af516aa-cbc1413f4144.mjs';
export {createGasPriceReader,readNativeBudget,requireBudget} from './qx-gas-reserve-reader.ink-7af516aa-6520a50b44e4.mjs';
export async function openGas(chainId,{target:w=globalThis.window,loadMove=()=>import("/qx-move-funds.safe9-3a85a42e08.session-8652803f7b5c.walletpoll-9C499C39.walletloop-bbd8ecd357d2.ink-7af516aa-6ee673bddf54.mjs")}={}){
 const target=addGasTarget(chainId);
 if(w?.QHMove?.open){const native=w.QHMoveApi?.ASSETS?.find?.(a=>String(a.chainId)===String(chainId)&&a.native);return w.QHMove.open(native?{destination:native.key}:target);}
 if(String(chainId)==='solana'){w.location.assign('/new/?addGas=solana#/portfolio');return 'app-move';}
 const m=await loadMove();return m.openMoveFunds(target);
}
export function paintGasLine(host,result,{nativeUsd=null,max=false}={}) {
 if(!host)return;host.replaceChildren();host.hidden=!(result&&(result.refused||result.clamped||max));if(host.hidden)return;
 if(result.refused){host.append(result.message+' ');const b=host.ownerDocument.createElement('button');b.type='button';b.textContent='Add gas';b.onclick=()=>openGas(result.chainId||result.addGas.to.chainId);host.append(b);}
 else host.textContent=keptLine({keptWei:result.keptWei,symbol:result.symbol,nativeUsd});
}

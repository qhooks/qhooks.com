import {getWalletHub} from './wallet-hub.ink-7af516aa-96e3ae2265ce.mjs';
import {solAddress} from './qx-solana.ink-7af516aa-ea6b1a14e304.mjs';
import {scopedTradingStorage} from './qx-trade-settings-store.mjs';
export function tradingOwner(chain){return String(chain)==='solana'?(solAddress()?'solana:'+solAddress():null):getWalletHub(window).snapshot().current?.owner||null;}
export function walletTradingStorage(storage,chain=()=>getWalletHub(window).snapshot().current?.chainId){return scopedTradingStorage(storage,{owner:()=>tradingOwner(typeof chain==='function'?chain():chain)});}

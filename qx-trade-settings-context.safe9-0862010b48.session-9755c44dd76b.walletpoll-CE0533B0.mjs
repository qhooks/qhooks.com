import {getWalletHub} from "/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.mjs";
import {solAddress} from "/qx-solana.safe9-ac2e8b6271.session-2278ac541c4b.walletpoll-E938A0D5.mjs";
import {scopedTradingStorage} from './qx-trade-settings-store.mjs';
export function tradingOwner(chain){return String(chain)==='solana'?(solAddress()?'solana:'+solAddress():null):getWalletHub(window).snapshot().current?.owner||null;}
export function walletTradingStorage(storage,chain=()=>getWalletHub(window).snapshot().current?.chainId){return scopedTradingStorage(storage,{owner:()=>tradingOwner(typeof chain==='function'?chain():chain)});}

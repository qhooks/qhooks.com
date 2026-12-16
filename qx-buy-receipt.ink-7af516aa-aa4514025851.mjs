import {receivedOrderFills} from './qx-order-receipts.mjs';
import {normalizedSwapLog} from './qx-fee-routers.ink-7af516aa-8796ff22a6ba.mjs';
import {keccak_256} from './full-launch/prototypes/qpools/client/vendor/hashes/sha3.js';
const TOPIC='0x'+Array.from(keccak_256(new TextEncoder().encode('Swapped(address,address,address,uint256,uint256,address,uint256)')),b=>b.toString(16).padStart(2,'0')).join('');
export function matchingEvmBuy(receipt,{owner,token,chainId}={}){const fills=receivedOrderFills(receipt,{chainId,trader:owner}).filter(f=>f.tokenOut===token?.toLowerCase());if(fills.length)return fills.some(f=>f.amountOut>0n);return receipt?.status==='0x1'&&/^0x[0-9a-f]{64}$/i.test(receipt.transactionHash||'')&&(receipt.logs||[]).map(l=>normalizedSwapLog(l,chainId)).filter(Boolean).some(l=>!l.removed&&l.topics?.[0]?.toLowerCase()===TOPIC&&l.topics?.[1]?.slice(-40).toLowerCase()===owner?.slice(2).toLowerCase()&&l.topics?.[3]?.slice(-40).toLowerCase()===token?.slice(2).toLowerCase());}

import {EXECUTOR_V3} from './qx-order-policy.orders-1193e6f479.mjs';
export const ORDER_FILLED_TOPIC='0xb0679f95f01cb9f1a5cf11df395a7dec2f765d6dbb2395ea9010286de10929d8';
const addr=w=>'0x'+w.slice(-40).toLowerCase();
// V3 amountOut is the trader's balance delta BEFORE the separate cashback forwarding.
// Historical reads remain available with flags off; flags control new preparation/fills only.
export function receivedOrderFills(receipt,{chainId,trader,hash}={}) {
 if(receipt?.status!=='0x1')return [];
 const executor=chainId==null?null:EXECUTOR_V3[String(chainId)];
 const allowed=executor?[executor]:chainId==null?Object.values(EXECUTOR_V3):[];
 return (receipt.logs||[]).flatMap(log=>{
  if(log.removed||!allowed.includes(String(log.address).toLowerCase())||log.topics?.[0]?.toLowerCase()!==ORDER_FILLED_TOPIC||log.topics.length!==4||!log.topics.every(t=>/^0x[0-9a-f]{64}$/i.test(t))||!/^0x[0-9a-f]{384}$/i.test(log.data||''))return [];
  const [input,output,amount,received,fee,cashback]=log.data.slice(2).match(/.{64}/g);
  const wallet=addr(log.topics[2]);if(trader&&wallet!==trader.toLowerCase()||hash&&log.topics[1].toLowerCase()!==hash.toLowerCase())return [];
  return [{hash:log.topics[1].toLowerCase(),trader:wallet,keeper:addr(log.topics[3]),executor:log.address.toLowerCase(),tokenIn:addr(input),tokenOut:addr(output),amountIn:BigInt('0x'+amount),amountOut:BigInt('0x'+received),keeperFee:BigInt('0x'+fee),cashback:BigInt('0x'+cashback),logIndex:log.logIndex}];
 });
}
export function receivedOrderEvent(event,receipt) {
 const fills=receivedOrderFills(receipt,{chainId:event.chainId,trader:event.wallet}).filter(f=>f.tokenIn===event.input&&f.tokenOut===event.output&&(!event.orderExecutor||f.executor===event.orderExecutor));
 if(fills.length!==1)throw Error('order_receipt_unverified');
 const f=fills[0],fee=BigInt(event.fee)+f.keeperFee-f.cashback;if(fee<0n)throw Error('order_fee_unverified');return {...event,id:event.id.startsWith('order:')?event.id:'order:'+event.id,amountIn:String(f.amountIn),amountOut:String(f.amountOut),fee:String(fee),kind:'order-event',captureVersion:'filled-v3',source:'order-executor',rawEvidence:{...event.rawEvidence,source:'verified-executor-receipt',traderOutputNetRaw:String(f.amountOut),routerFeeRaw:event.fee,cashbackRaw:String(f.cashback),keeperFeeRaw:String(f.keeperFee)}};
}

// Quote disclosure only. Static v4 LP fees are parts per million, never token tax or slippage.
const ppm=value=>typeof value==='number'&&Number.isSafeInteger(value)?value:typeof value==='string'&&/^(?:0|[1-9][0-9]{0,6})$/.test(value)?Number(value):null;
export function poolFeeRows(quote){
 const rows=Array.isArray(quote?.poolFees)?quote.poolFees:[];
 return rows.slice(0,16).flatMap((row,index)=>{
  const fee=ppm(row?.feePpm);
  // Dynamic fee flags (0x800000) and malformed fee values are not static disclosures.
  if(fee===null||fee<50000||fee>1000000)return[];
  const pct=fee/10000,hop=Number.isSafeInteger(row?.hop)&&row.hop>0?row.hop:index+1;
  return[{feePpm:fee,feePct:pct,hop,poolId:typeof row.poolId==='string'&&/^0x[0-9a-f]{64}$/i.test(row.poolId)?row.poolId:null,text:'Pool LP fee: '+pct+'%'+(rows.length>1?' · hop '+hop:'')}];
 });
}
export function chosenPoolFees(route,key){
 const hops=Array.isArray(route?.hops)&&route.hops.length?route.hops.map(h=>({key:h?.key})):Array.isArray(route?.path)&&route.path.length?route.path.map(h=>({key:{fee:Array.isArray(h)?h[1]:null}})):[{key:route?.pool?.key??key,poolId:route?.pool?.id??route?.pool?.poolId}];
 return hops.slice(0,16).map((h,index)=>({feePpm:ppm(h.key?.fee),hop:index+1,...(h.poolId?{poolId:h.poolId}:{})}));
}

// Pure wallet reserve policy. No environment, wallet, or network access.
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
// Explicit USER wallet floors. chains.mjs currently only has arbRecapture.gasReserveWei:
// those are keeper-wallet budgets, not user floors, and must not be reused here.
export const NATIVE_FLOORS = Object.freeze({'1':300000000000000n,'8453':100000000000000n,'57073':100000000000000n,'42161':100000000000000n,'4663':100000000000000n,'56':500000000000000n,'999':1000000000000000n,'99801':1000000000000000n,'99901':1000000000000000n,'143':10000000000000000n,'43114':10000000000000000n,solana:10000000n});
// v4 default 450k; Nitro estimates include L1 data in gas units. RH/Elysium's
// existing signer uses a 900k own-v4 sell cap (server/oneclick.mjs PIPELINE_SELL_GAS).
export const SELL_GAS_UNITS = Object.freeze({'1':450000n,'8453':450000n,'57073':450000n,'42161':900000n,'4663':900000n,'56':450000n,'999':450000n,'99801':900000n,'99901':900000n,'143':450000n,'43114':450000n});
export function reserveFor({chainId,gasPriceWei=null,nativeUsd=null}) {
 const id=String(chainId),floor=BigInt(chainById(id)?.gasReserveWei??NATIVE_FLOORS[id]??100000000000000n);
 const price=gasPriceWei==null?0n:BigInt(gasPriceWei);
 const calculated=id==='solana'?0n:((SELL_GAS_UNITS[id]??450000n)*3n*(price>0n?price:0n)*13n+9n)/10n;
 const floorUsed=calculated<=floor;return{wei:floorUsed?floor:calculated,reason:floorUsed?'chain-floor':'three-sells',floorUsed};
}
export function clampSpend({balanceWei,wantWei,reserveWei}) {
 const balance=BigInt(balanceWei),want=BigInt(wantWei),reserve=BigInt(reserveWei);
 if(balance<0n||want<0n||reserve<0n)throw RangeError('Amounts must be nonnegative');
 const cap=balance>reserve?balance-reserve:0n,amountWei=want<cap?want:cap;
 return{amountWei,keptWei:balance-amountWei,clamped:amountWei<want,refused:want>0n&&balance<=reserve};
}
export function decimalUnits(value,decimals=18) {
 const n=BigInt(value),base=10n**BigInt(decimals),fraction=(n%base).toString().padStart(decimals,'0').replace(/0+$/,'');
 return(n/base).toString()+(fraction?'.'+fraction:'');
}
export function keptLine({keptWei,symbol,nativeUsd}) {
 const decimals=symbol==='SOL'?9:18,usd=Number(nativeUsd);
 return Number.isFinite(usd)&&usd>0?'Kept $'+(Number(keptWei)/10**decimals*usd).toFixed(2)+' of '+symbol+' for gas':'Kept '+decimalUnits(keptWei,decimals)+' '+symbol+' for gas';
}
export const refuseReason=(symbol,chainName)=>'Not enough '+symbol+' on '+chainName+' to pay for a later sell. Add gas first.';
export const addGasTarget=chainId=>({to:{chainId:String(chainId)==='solana'?'solana':Number(chainId),token:'native'}});
export function guardSpend(input,reserve=reserveFor(input)) {
 const {side,native,chainId,balanceWei,wantWei}=input;
 if(side==='sell'||native!==true)return{amountWei:BigInt(wantWei),keptWei:BigInt(balanceWei),clamped:false,refused:false};
 const result=clampSpend({balanceWei,wantWei,reserveWei:reserve.wei}),c=chainById(String(chainId)),symbol=String(chainId)==='solana'?'SOL':c?.native||'ETH',chainName=String(chainId)==='solana'?'Solana':c?.name||String(chainId);
 return{...result,reserveWei:reserve.wei,symbol,chainName,...(result.clamped?{message:refuseReason(symbol,chainName)}:{}),...(result.refused?{code:'gas_reserve',message:refuseReason(symbol,chainName),addGas:addGasTarget(chainId)}:{})};
}

const known=n=>typeof n==='number'&&Number.isFinite(n);
// Snapshot reconciliation can expire a price after the producer has finished.
// Missing valuation is never an empty wallet or an unqualified success. This
// adds status only; stale prices stay null and their observation clocks stay put.
export function qualifySolanaTotal(report,{stage='snapshot'}={}){
 const chains=(report.chains||[]).filter(c=>String(c.chainId)==='solana');
 if(!chains.length)return report;
 // Only clear errors introduced by this valuation guard when a later native
 // fallback succeeds; producer balance/provider errors keep their own authority.
 if(known(report.totals?.valueUsd)){
  for(const c of chains)if(c.valuationError){if(c.error===c.valuationError.code)delete c.error;delete c.valuationError;}
  if(report.valuationError){if(report.error===report.valuationError.code)delete report.error;delete report.valuationError;}
  return report;
 }
 for(const c of chains){
  const missingBalance=c.error==='balances_unavailable'||c.balancesRefreshing||c.tokenBalancesComplete===false||
   [c.native,...(c.tokens||[])].some(a=>!a||a.balanceRefreshing||a.balance==null&&a.units==null);
  if(!c.error){c.error=missingBalance?'balances_unavailable':'prices_unavailable';c.valuationError={code:c.error,stage};}
 }
 if(chains.length){
  if(!report.error){report.error=chains.some(c=>c.error==='balances_unavailable')?'balances_unavailable':'prices_unavailable';report.valuationError={code:report.error,stage};}
 }
 return report;
}


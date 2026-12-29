// Fixed six-chain boundary, including Arc native/ERC20 paired receipt checks.
import {bindTradePage} from "/trade-client/apps/marketplace-preview/trade-remembered-page.safe9-3e34ba6ee7.session-4e2831dad1bb.walletloop-1e2e0e4f2bc7.ink-7af516aa-a15970693d88.locks2-667a6739fe.mjs";
bindTradePage({
 loadClient:async()=>Object.assign({},...await Promise.all([
  import('/full-launch/prototypes/qwallet/client/wallet-session.mjs'),
  import('/full-launch/packages/multichain-launch/dependencies.ink-7af516aa-d4f783a773b5.locks2-91f2a34e03.mjs')
 ])),
 loadSwap:async()=>{const m=await import('/full-launch/packages/multichain-swap/connected-chains.ink-7af516aa-4190db8791de.locks2-bf191b061e.mjs');return m.createConnectedSwap;},
 loadArtifacts:async()=>Object.fromEntries(await Promise.all([
  ['toolkitText','toolkit.json',1000000],['metadataText','metadata.json',100000],['policyText','dependencies.json',100000]
 ].map(async([key,name,limit])=>{const r=await fetch('/full-launch/'+name,{redirect:'error',cache:'no-store'});if(!r.ok)throw Error('Trade configuration unavailable');const text=await r.text();if(text.length>limit)throw Error('Trade configuration too large');return [key,text];})))
});

import {initializeQWalletChainEntry} from './qwallet-chain-entry.ink-7af516aa-71e1b2489f19.mjs';
import {bindQWalletPage} from './qwallet-remembered-page.root2-qwallet-e4e2664355.walletloop-dd8745845126.ink-7af516aa-f7c087f8ddbf.locks2-0cd8461f5a.mjs';

const entry=initializeQWalletChainEntry();
if(entry.status!=='blocked')bindQWalletPage({
 loadSetup:async()=>{
  const [deployment,session,assets,amount]=await Promise.all([
   import('/qwallet-stack/packages/chain-wallet/deployment.root2-qwallet-53d8b98476.locks2-4ddefd1938.mjs'),
   import('/qwallet-stack/prototypes/qwallet/client/wallet-session.mjs'),
   import('/qwallet-stack/packages/chain-wallet/wallet-assets.root2-qwallet-35ac7b349e.mjs'),
   import('/qwallet-stack/packages/crosschain/decimal-amount.mjs')
  ]);return {...deployment,...session,...assets,...amount};
 },
 loadWorkspace:()=>import('/qwallet-stack/prototypes/chain-wallet/wallet-workspace.quantum-canary-fee9bbcf4c.locks2-9a78eedb0b.mjs'),
 loadToolkit:async()=>{const r=await fetch('mainnet-toolkit.json',{redirect:'error',cache:'no-store'});if(!r.ok)throw Error('QWallet toolkit unavailable');const raw=await r.text();if(raw.length>1000000)throw Error('QWallet toolkit too large');return raw;}
});

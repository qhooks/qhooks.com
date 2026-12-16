import {bindMessengerWallet} from './messenger-wallet.mjs';
import {ALLOWED_MESSENGER_ORIGINS} from './messenger-origins.mjs';
import {initializeQWalletChainEntry} from './qwallet-chain-entry.ink-7af516aa-71e1b2489f19.mjs';
import {bindQWalletPage} from './qwallet-remembered-page.walletloop-e4e26643556c.ink-7af516aa-ffe5d32f869f.mjs';

const entry=initializeQWalletChainEntry();
if(entry.status!=='blocked'){const controller=bindQWalletPage({
 loadSetup:async()=>{
  const [deployment,session,assets,amount]=await Promise.all([
   import('/qwallet-stack/packages/chain-wallet/deployment.mjs'),
   import('/qwallet-stack/prototypes/qwallet/client/wallet-session.mjs'),
   import('/qwallet-stack/packages/chain-wallet/wallet-assets.mjs'),
   import('/qwallet-stack/packages/crosschain/decimal-amount.mjs')
  ]);return {...deployment,...session,...assets,...amount};
 },
 loadWorkspace:()=>import('/qwallet-stack/prototypes/chain-wallet/wallet-workspace.mjs'),
 loadToolkit:async()=>{const r=await fetch('mainnet-toolkit.json',{redirect:'error',cache:'no-store'});if(!r.ok)throw Error('Could not load the QWallet toolkit. Try again.');const raw=await r.text();if(raw.length>1000000)throw Error('QWallet toolkit too large');return raw;}
});
 bindMessengerWallet({controller,allowedOrigins:ALLOWED_MESSENGER_ORIGINS});
}

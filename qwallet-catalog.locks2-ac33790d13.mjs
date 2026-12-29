// QWallet has its own supported networks, including the existing Arc path.
import { QWALLET_CHAINS } from './qwallet-stack/packages/chain-wallet/chain-policy.mjs';
import { chainById } from './chains.mjs';

export const qwalletChains = Object.freeze(QWALLET_CHAINS.map(chain => Object.freeze({
  id: chain.id,
  name: chain.name,
  gas: chain.nativeSymbol,
  slug: chainById(chain.id)?.key || chain.id
})));

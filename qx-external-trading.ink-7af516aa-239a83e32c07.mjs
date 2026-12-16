// Route availability follows the pinned integration, independently of market discovery.
import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import {hasDirectRoute} from './qx-elysium-keys.ink-7af516aa-72847f2b3aeb.mjs';
export function externalTradingNote(chainId) {
 const chain=chainById(chainId);
 return chain&&!chain.data.zeroEx&&!hasDirectRoute(chainId)?'Trading on '+chain.short+' is coming soon':null;
}

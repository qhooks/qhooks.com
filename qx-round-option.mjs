// Presentation admission only. Contract constants, settings, encoder and create path remain in the reviewed modules.
import {roundChain, knownLaunch} from './qx-round-core.mjs';
export const ROUND_FEE_LINE = 'Contributor rounds launch with a 1% pool fee.';
export function roundOption({chainId, chainName, factory, fee = 10000, type = 'standard'} = {}) {
  const names = {4663:'Robinhood Chain',8453:'Base',56:'BNB Chain',42161:'Arbitrum',1:'Ethereum',99901:'Elysium',143:'Monad',solana:'Solana'};
  if (!roundChain(chainId)) return {available:false, reason:`Contributor rounds aren't on ${chainName || names[chainId] || 'this chain'} yet.`};
  if (type === 'suite') return {available:false,reason:"Contributor rounds aren't available with fee splits, locks or holder rewards yet."};
  if (!['standard','quick','curve'].includes(type)) return {available:false, reason:`Contributor rounds aren't available for ${type} launches yet.`};
  if (!knownLaunch(chainId, factory).known) return {available:false, reason:"Contributor rounds aren't available for this launch type yet."};
  if (Number(fee) !== 10000) return {available:false, reason:ROUND_FEE_LINE};
  return {available:true, reason:ROUND_FEE_LINE};
}

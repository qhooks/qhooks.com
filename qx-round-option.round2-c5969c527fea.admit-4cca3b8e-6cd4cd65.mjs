// Presentation admission only. Contract constants, settings, encoder and create path remain in the reviewed modules.
import {roundChain, round2Chain, roundFactoryFor, roundVersion, launchKind} from './qx-round-core.round2-bc30de64a271.admit-4cca3b8e-35f44e1e.mjs';
export const ROUND_FEE_LINE = 'Contributor rounds launch with a 1% pool fee.';
export function roundOption({chainId, chainName, factory, fee = 10000, type = 'standard'} = {}) {
  const names = {4663:'Robinhood Chain',8453:'Base',56:'BNB Chain',42161:'Arbitrum',1:'Ethereum',99901:'Elysium',143:'Monad',solana:'Solana'};
  const version=roundVersion(roundFactoryFor(chainId)),v2=!!round2Chain(chainId);
  if (!roundChain(chainId)&&!v2) return {available:false, reason:`Contributor rounds aren't on ${chainName || names[chainId] || 'this chain'} yet.`};
  if (type === 'suite') return {available:false,reason:"Contributor rounds aren't available with fee splits, locks or holder rewards yet."};
  if (!(v2?['standard','quick','curve','multi','paired']:['standard','quick','curve']).includes(type)) return {available:false, reason:`Contributor rounds aren't available for ${type} launches yet.`};
  if (!launchKind(chainId, factory,version).known) return {available:false, reason:"Contributor rounds aren't available for this launch type yet."};
  if (!v2 && Number(fee) !== 10000) return {available:false, reason:ROUND_FEE_LINE};
  if(v2&&![10000,20000,30000,40000,50000].includes(Number(fee)))return {available:false,reason:'Choose a pool fee from 1% to 5%.'};
  return {available:true,version,factory:roundFactoryFor(chainId),reason:v2?"The first buy's pool fee goes back to contributors.":ROUND_FEE_LINE};
}

import {launchFeeWei} from './full-launch/packages/multichain-launch/creation-fees.locks2-4736346659.mjs';
import {formatLaunchUnits} from './trade-client/apps/marketplace-preview/launch-pricing-summary.locks2-4528c43fe6.mjs';
// Studio: the flat platform launch fee (about $0.45 in the chain's coin). It is part of the launch itself: the
// launch-contract deployment carries exactly this amount and the contract forwards it to the fee wallet, so
// there is no separate payment step and no launch on this code can skip it.
import { connectedAddress, onWalletChange, CHAIN_NAME } from "/qx-chain.locks2-da3676d6b7.mjs";
import { chainMap,chainById } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';

export const FEE_WALLET = '0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71';
// [display amount, symbol, wei]
// From the registry (chains.mjs launchFee / launchFeeWei, which mirror QLaunchBlocks' per-chain constant).
// Chains without a launch fee (no QLaunchBlocks, e.g. Monad discovery-only) are left out; the reader falls back to Base.
export const LAUNCH_FEE = Object.freeze(Object.fromEntries(Object.entries(chainMap(c => c.launchFeeWei == null ? null
  : [formatLaunchUnits(launchFeeWei(c.id, 'blocks'), 18), c.native, launchFeeWei(c.id, 'blocks')])).filter(([, v]) => v)));
const d = document, chainId = () => d.getElementById('ql-chain')?.value || '8453';

const box = d.createElement('div');
box.className = 'qxb-setup qxb-setup-wallet'; box.id = 'qx-launch-fee'; box.hidden = true;
d.getElementById('ql-connection')?.after(box);

function render() {
  const c = chainId();
  const held=chainById(c)?.launchDisabledReason;
  if(held){const cost=d.getElementById('qtd-launch-fee');if(cost)cost.textContent='Not available yet';box.hidden=!connectedAddress();box.textContent=held;return;}
  const blockInput = d.getElementById('ql-blocks');
  if (!blockInput) {
    const cost = d.getElementById('qtd-launch-fee');
    if (cost) cost.textContent = 'Fee unavailable until pool rules load';
    box.hidden = true;
    return;
  }
  const [stageAmount, sym] = LAUNCH_FEE[c] || LAUNCH_FEE['8453'];
  const amt = blockInput.value ? stageAmount : '0';
  const cost = d.getElementById('qtd-launch-fee'); if (cost) cost.textContent = amt + ' ' + sym;
  if (!connectedAddress()) { box.hidden = true; return; }
  const b = d.createElement('h3'), p = d.createElement('p');
  b.textContent = 'Launch fee: ' + amt + ' ' + sym;
  p.textContent = 'Paid with the "Deploy launch blocks" step on ' + (CHAIN_NAME[c] || 'this chain') + ': your wallet shows it as that transaction\'s value. Network fees and your initial liquidity are separate.';
  if (!blockInput.value) p.textContent = 'No launch-blocks deployment is needed. Network fees and initial liquidity are separate.';
  box.replaceChildren(b, p); box.hidden = false;
}
onWalletChange(() => render());
d.getElementById('ql-chain')?.addEventListener('change', () => render());
render();

d.getElementById('ql-blocks')?.addEventListener('input', render);
d.getElementById('ql-blocks')?.addEventListener('qx-blocks-load', render);

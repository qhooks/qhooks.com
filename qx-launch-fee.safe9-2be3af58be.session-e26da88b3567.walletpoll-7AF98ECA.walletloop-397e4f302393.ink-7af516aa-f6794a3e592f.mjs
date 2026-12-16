// Studio: the flat platform launch fee (about $0.45 in the chain's coin). It is part of the launch itself: the
// launch-contract deployment carries exactly this amount and the contract forwards it to the fee wallet, so
// there is no separate payment step and no launch on this code can skip it.
import { connectedAddress, onWalletChange, CHAIN_NAME } from "/qx-chain.safe9-3a577e4a87.session-260f9321192a.walletpoll-01067495.walletloop-01067495664c.ink-7af516aa-26195d9db3ea.mjs";
import { chainMap,chainById } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';

export const FEE_WALLET = '0x2b1cf7c4071a98a59709166dfa73c7acb7e83e71';
// [display amount, symbol, wei]
// From the registry (chains.mjs launchFee / launchFeeWei, which mirror QLaunchBlocks' per-chain constant).
// Chains without a launch fee (no QLaunchBlocks, e.g. Monad discovery-only) are left out; the reader falls back to Base.
export const LAUNCH_FEE = Object.freeze(Object.fromEntries(Object.entries(chainMap(c => c.launchFeeWei == null ? null : [c.launchFee, c.native, BigInt(c.launchFeeWei)])).filter(([, v]) => v)));
const d = document, chainId = () => d.getElementById('ql-chain')?.value || '8453';

const box = d.createElement('div');
box.className = 'qxb-setup qxb-setup-wallet'; box.id = 'qx-launch-fee'; box.hidden = true;
d.getElementById('ql-connection')?.after(box);

function render() {
  const c = chainId();
  const held=chainById(c)?.launchDisabledReason;
  if(held){const cost=d.getElementById('qtd-launch-fee');if(cost)cost.textContent='Not available yet';box.hidden=!connectedAddress();box.textContent=held;return;}
  const [amt, sym] = LAUNCH_FEE[c] || LAUNCH_FEE['8453'];
  const cost = d.getElementById('qtd-launch-fee'); if (cost) cost.textContent = amt + ' ' + sym;
  if (!connectedAddress()) { box.hidden = true; return; }
  const b = d.createElement('h3'), p = d.createElement('p');
  b.textContent = 'Launch fee: ' + amt + ' ' + sym;
  p.textContent = 'Paid with the "Deploy launch blocks" step on ' + (CHAIN_NAME[c] || 'this chain') + ': your wallet shows it as that transaction\'s value. Network fees and your initial liquidity are separate.';
  box.replaceChildren(b, p); box.hidden = false;
}
onWalletChange(() => render());
d.getElementById('ql-chain')?.addEventListener('change', () => render());
render();

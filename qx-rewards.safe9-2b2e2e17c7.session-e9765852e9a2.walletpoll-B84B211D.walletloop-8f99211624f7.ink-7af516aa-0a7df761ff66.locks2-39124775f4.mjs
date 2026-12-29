// Terminal rewards in the admitted EVM quote assets. Cashback and referral credits share a balance per currency.
// Reads go through the public RPCs; claiming switches the wallet to that chain and sends router.claim(currency).
import {createPublicRewardReads} from '/qx-reward-state.locks2-9d1c19db7b.mjs';
const publicRewardReads = createPublicRewardReads();
import { STOCK_PAIRS } from '/full-launch/packages/multichain-launch/stock-pairs.locks2-9f31e879e1.mjs';
import { chainMap, visibleChains } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';
import { formatUnits, send, connectedAddress, onWalletChange, CHAIN_NAME, NATIVE, codeAt, h } from "/qx-chain.locks2-da3676d6b7.mjs";
import { cashbackOf, referralLink, claimCall } from "/qx-swap.safe9-553e0be0e0.session-72f7ae894e0f.walletpoll-E8FF8D0F.walletloop-933983aef5a4.ink-7af516aa-f34abd059816.locks2-34028d0055.mjs";
import { extraAddress } from "/qx-extras.safe9-81b58e82e6.session-ffefa8366047.walletpoll-BDA82916.walletloop-39cf50745e13.ink-7af516aa-812a3511b022.locks2-a5c6adf817.mjs";
import { readEvmRewardSnapshot, sameRewardOwner } from '/qx-reward-state.locks2-9d1c19db7b.mjs';
import { feeRoutersOf } from '/qx-fee-routers.ink-7af516aa-8796ff22a6ba.mjs';
import {installOverlayDismissal} from './qx-overlays.mjs';

const Z = '0x0000000000000000000000000000000000000000';
// The quote tokens terminal fees are taken in, besides each chain's coin.
// From the registry (chains.mjs): each chain's launch quote (Robinhood also its most-traded stock pairs).
const QUOTES = chainMap(c => c.id === '4663'
  ? [[c.quote.address, c.quote.symbol, c.quote.decimals], ...STOCK_PAIRS['4663'].tokens.map(([a, s]) => [a, s, 18])]
  : [[c.quote.address, c.quote.symbol, c.quote.decimals]], visibleChains().filter(c => c.router));
const ICON = chainMap(c => c.icon);
const LABEL = chainMap(c => c.short);
const small = (v, d) => { let max = 4; while (max < d && v > 0n && formatUnits(v, d, max) === '0') max++; return formatUnits(v, d, Math.min(d, max + 2)); };
const short = a => a.slice(0, 6) + '…' + a.slice(-4);
// FR2SWITCH (2026-11-26): a chain can have more than one fee router (Robinhood: QFeeRouterV2 now, the shared router
// before). Every router is read; balances add per currency, and a claim goes to each router that holds a balance.
// (Same helpers as qx-earnings.mjs; kept in both so neither page loads the other.)
export async function rewardRouters(ids, current = id => extraAddress('feeRouter', id)) {
  return Object.fromEntries(await Promise.all(ids.map(async id => [id, [...new Set([String(await current(id) || '').toLowerCase(), ...feeRoutersOf(id).slice(1)])]])));
}
export async function readRewardSnapshots(me, {quotes, native, routers, codeAt, cashbackOf, read = readEvmRewardSnapshot}) {
  const depth = Math.max(1, ...Object.values(routers).map(list => list.length));
  return mergeRewardSnapshots(await Promise.all(Array.from({length: depth}, (_, i) => read(me, {quotes: Object.fromEntries(Object.entries(quotes).filter(([id]) => routers[id]?.[i])), native, router: id => routers[id][i], codeAt, cashbackOf}))));
}
const RANK = {not_deployed: 0, checked: 1, unavailable: 2};
export function mergeRewardSnapshots(snapshots) {
  const chains = new Map(), parts = new Map();
  for (const s of snapshots) {
    for (const c of s.chains) if (!chains.has(c.chainId) || RANK[c.status] > RANK[chains.get(c.chainId)]) chains.set(c.chainId, c.status);
    for (const b of s.balances) { const k = b.chainId + ':' + b.address.toLowerCase(); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(b); }
  }
  const balances = [...parts.values()].map(list => {
    const {chainId, address, symbol, decimals} = list[0];
    if (list.some(x => x.status !== 'checked')) return {chainId, address, symbol, decimals, status: 'unavailable', amount: null};
    const routers = list.filter(x => BigInt(x.amount) > 0n).map(x => ({router: x.router, amount: x.amount}));
    return {chainId, address, symbol, decimals, status: 'checked', amount: list.reduce((a, x) => a + BigInt(x.amount), 0n).toString(), router: (routers[0] || list[0]).router, routers};
  }).sort((a, b) => a.chainId.localeCompare(b.chainId) || a.address.localeCompare(b.address));
  return {owner: snapshots[0]?.owner, observedAt: Math.min(...snapshots.map(s => s.observedAt)), balances,
    chains: [...chains].map(([chainId, status]) => ({chainId, status})).sort((a, b) => a.chainId.localeCompare(b.chainId)),
    partial: balances.some(r => r.status === 'unavailable'), claimable: balances.filter(r => r.status === 'checked' && BigInt(r.amount) > 0n)};
}
/// One claim(currency) per router that holds this balance, each sent to that router.
export const claimTxs = (x, fallback) => (x.routers?.length ? x.routers.map(r => r.router) : [x.router || fallback]).map(to => ({to, data: claimCall(x.address)}));

const wallet = document.querySelector('.qxt-wallet');
const btn = h('button', { type: 'button', id: 'qxt-rewards', class: 'qxt-rewards-btn', 'aria-haspopup': 'true', 'aria-expanded': 'false', hidden: true },
  h('span', {}, 'Rewards'), h('i', { class: 'qxt-rewards-dot', 'aria-hidden': 'true' }));
const panel = h('div', { id: 'qxt-rewards-panel', class: 'qxt-rewards', role: 'dialog', 'aria-label': 'Rewards', hidden: true });
wallet?.before(h('div', { class: 'qxt-rewards-wrap' }, btn, panel));
const rewardsOverlay=installOverlayDismissal().registerCustom(panel,{isOpen:()=>!panel.hidden,close:()=>{toggle(false);return true;},opener:()=>btn});
let seq = 0, epoch = 0, owner = null, router = null, pending = null, claiming = null;
// Last successful asset reads belong only to the current connection. A failed refresh never turns them into zero.
const known = new Map();
const key = x => x.chainId + ':' + x.address.toLowerCase();
const time = at => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function currentOwner() {
  const me = connectedAddress();
  return /^0x[0-9a-f]{40}$/i.test(me || '') && BigInt(me) !== 0n ? me.toLowerCase() : null;
}
const owns = (me, generation) => epoch === generation && sameRewardOwner(currentOwner(), me);
const current = (me, generation, mine) => owns(me, generation) && mine === seq && !panel.hidden;

function unavailable(me) {
  return { owner: me, observedAt: Date.now(), partial: true, claimable: [], chains: [],
    balances: Object.entries(QUOTES).flatMap(([chainId, quotes]) => [[Z, NATIVE[chainId], 18], ...quotes]
      .map(([address, symbol, decimals]) => ({ chainId, address, symbol, decimals, status: 'unavailable', amount: null }))) };
}

function scan(me, generation) {
  if (pending?.owner === me && pending.epoch === generation) return pending.promise;
  const job = { owner: me, epoch: generation };
  job.promise = (async () => {
    // Every router per chain, current first (a chain may name its own build in chains.mjs extras, and earlier routers).
    const routers = router || await rewardRouters(Object.keys(QUOTES));
    if (Object.values(routers).some(list => !list.length || list.some(a => !/^0x[0-9a-f]{40}$/i.test(a || '') || BigInt(a) === 0n))) throw Error('Rewards router unavailable');
    router = routers;
    const target = await extraAddress('feeRouter');
    const snapshot = await readRewardSnapshots(me, { quotes: QUOTES, native: NATIVE, routers, codeAt, cashbackOf: publicRewardReads.cashbackOf });
    if (owns(me, generation)) {
      for (const chain of snapshot.chains) if (chain.status === 'not_deployed') {
        for (const [id, row] of known) if (row.chainId === chain.chainId) known.delete(id);
      }
      for (const row of snapshot.balances) if (row.status === 'checked') known.set(key(row), { ...row, observedAt: snapshot.observedAt });
    }
    return { ...snapshot, router: target };
  })().finally(() => { if (pending === job) pending = null; });
  pending = job;
  return job.promise;
}

function markDot(snapshot) {
  const has = !!snapshot?.claimable.length;
  btn.classList.toggle('has', has);
  btn.title = has ? 'You have rewards to claim' : !snapshot || snapshot.partial ? 'Some reward balances are unavailable. Open Rewards to refresh.' : '';
}

async function refreshDot() {
  const me = owner, generation = epoch;
  if (!me) return;
  let snapshot;
  try { snapshot = await scan(me, generation); } catch { snapshot = null; }
  if (owns(me, generation)) markDot(snapshot); else sync();
}

function rowsFor(snapshot) {
  return snapshot.balances.flatMap(row => {
    if (row.status === 'checked') return BigInt(row.amount) > 0n ? [{ ...row, observedAt: snapshot.observedAt }] : [];
    const previous = known.get(key(row));
    return previous && BigInt(previous.amount) > 0n ? [{ ...previous, stale: true }] : [{ ...row, unknown: true }];
  });
}

async function load(notice = '') {
  if (currentOwner() !== owner) { sync(); return; }
  const me = owner, generation = epoch, mine = ++seq;
  if (!me) return;
  const link = referralLink(me);
  const copy = h('button', { type: 'button', class: 'qxt-rewards-copy' }, 'Copy link');
  copy.addEventListener('click', async () => {
    if (!current(me, generation, mine)) { sync(); return; }
    try {
      await navigator.clipboard.writeText(link);
      if (current(me, generation, mine)) {
        copy.textContent = 'Copied';
        setTimeout(() => { if (current(me, generation, mine)) copy.textContent = 'Copy link'; }, 1800);
      }
    } catch { if (current(me, generation, mine)) copy.textContent = 'Select the link'; }
  });
  const status = h('p', { class: 'qxt-rewards-status', 'aria-live': 'polite' }, notice ? notice + ' Reading balances…' : 'Checking reward balances…');
  const list = h('div', { class: 'qxt-rewards-list' });
  const refresh = h('button', { type: 'button', class: 'qxt-rewards-copy', disabled: true }, 'Refresh balances');
  refresh.addEventListener('click', () => {
    if (!current(me, generation, mine)) { sync(); return; }
    if (!refresh.disabled && !claiming) load();
  });
  function row(x, target) {
    const ready = !x.stale && !x.unknown && !!target;
    const b = h('button', { type: 'button', class: 'qxt-rewards-claim', disabled: !ready || !!claiming,
      'data-ready': String(ready), title: ready ? 'Claim on ' + CHAIN_NAME[x.chainId] + '. Network gas applies.' : 'Refresh this balance before claiming.' }, 'Claim');
    b.addEventListener('click', async () => {
      if (!current(me, generation, mine)) { sync(); return; }
      if (!ready || b.disabled || claiming) return;
      const job = {}; claiming = job;
      for (const control of list.querySelectorAll('button')) control.disabled = true;
      refresh.disabled = true; b.textContent = 'Claiming…';
      status.className = 'qxt-rewards-status';
      // One press claims from every router holding this balance (Robinhood: QFeeRouterV2 and the earlier router), in turn.
      const txs = claimTxs(x, target), ask = n => 'Confirm the ' + x.symbol + ' claim in your wallet' + (txs.length > 1 ? ' (' + (n + 1) + ' of ' + txs.length + ')' : '') + '. Network gas is paid on ' + CHAIN_NAME[x.chainId] + '.';
      status.textContent = ask(0);
      let confirmed = false, failure, sent = 0;
      try {
        for (const [n, tx] of txs.entries()) {
          // The displayed balance is never authority to send from a different wallet.
          if (!owns(me, generation)) { sync(); return; }
          if (n && current(me, generation, mine)) status.textContent = ask(n);
          await send(x.chainId, tx, text => {
            if (current(me, generation, mine)) status.textContent = text;
          });
          sent++;
        }
      } catch (error) { failure = error; }
      finally {
        // A claim that landed reloads the balances even if a later one in the same press did not go through.
        if (sent && owns(me, generation)) { confirmed = true; document.dispatchEvent(new CustomEvent('qhooks:rewards-claimed')); }
        if (claiming === job) claiming = null;
        if (!owns(me, generation)) {
          if (currentOwner() !== owner) sync();
          else if (owner && !panel.hidden) load();
        }
        else if (panel.hidden) refreshDot();
        else if (mine !== seq || confirmed) load(confirmed && !failure ? 'Claim confirmed for ' + x.symbol + ' on ' + CHAIN_NAME[x.chainId] + '.' : '');
        else {
          status.className = 'qxt-rewards-status err'; status.textContent = failure?.message || 'The claim did not go through.';
          for (const control of list.querySelectorAll('button')) control.disabled = control.getAttribute('data-ready') !== 'true';
          refresh.disabled = false; b.textContent = 'Claim';
        }
      }
    });
    const value = h('div', {}, h('b', {}, x.unknown ? 'Unknown' : small(BigInt(x.amount), x.decimals), h('small', {}, ' ' + x.symbol)));
    if (x.stale) value.append(h('div', { class: 'qxt-rewards-chain', title: 'Last successful read; refresh before claiming' }, 'Last read ' + time(x.observedAt)));
    return h('div', { class: 'qxt-rewards-row' },
      h('img', { src: '/chain-symbol-icons/' + ICON[x.chainId] + '.svg', alt: '', width: 18, height: 18 }),
      h('span', { class: 'qxt-rewards-chain', title: CHAIN_NAME[x.chainId] }, LABEL[x.chainId]), value, b);
  }
  const previous = [...known.values()].filter(x => BigInt(x.amount) > 0n);
  list.replaceChildren(...(previous.length ? previous.map(x => row({ ...x, stale: true }, null)) : [h('div', { class: 'qxt-rewards-skel' }), h('div', { class: 'qxt-rewards-skel' })]));
  const hadFocus=panel.contains(document.activeElement),close=h('button',{type:'button',class:'qxt-rewards-x','aria-label':'Close rewards'},'×');
  close.addEventListener('click',()=>rewardsOverlay.requestClose('close'));
  panel.replaceChildren(
    h('header', { class: 'qxt-rewards-head' }, h('div',{},h('h2', {}, 'Rewards'), h('p', {}, 'Cashback and referral earnings from eligible EVM terminal trades. Claims use network gas.')),close),
    list, status, refresh,
    h('section', { class: 'qxt-rewards-ref' },
      h('h3', {}, 'Bring traders. Earn rewards.'),
      h('p', {}, 'Bring traders, get 20% of their fee. They get 30% back on EVM trades, 40% on Robinhood Chain if they hold 100K QHOOKS.'),
      h('div', { class: 'qxt-rewards-link' }, h('code', { title: link }, 'qhooks.com/terminal.html?ref=' + short(me)), copy)));
  if(hadFocus&&!panel.hidden)close.focus({preventScroll:true});
  let snapshot;
  try { snapshot = await scan(me, generation); } catch { snapshot = unavailable(me); }
  if (!current(me, generation, mine)) { if (!owns(me, generation)) sync(); return; }
  markDot(snapshot);
  const rows = rowsFor(snapshot);
  const unknown = rows.filter(x => x.unknown), observed = rows.filter(x => !x.unknown);
  list.replaceChildren(...observed.map(x => row(x, snapshot.router)),
    ...(unknown.length ? [h('details', {class:'qxt-rewards-unknown'},
      h('summary', {}, unknown.length + ' asset balances unavailable'),
      ...unknown.map(x => row(x, null)))] : []));
  if (!rows.length) list.replaceChildren(h('div', { class: 'qxt-rewards-empty' }, h('span', {}, snapshot.balances.length
    ? 'No claimable balance in the checked assets yet.' : 'No reward balances are available to read on these networks.')));
  status.className = 'qxt-rewards-status' + (notice ? ' ok' : '');
  status.textContent = (notice ? notice + ' ' : '') + (snapshot.partial
    ? 'Some balances could not be read. Unknown and last-read amounts need a refresh before claiming.'
    : 'Checked ' + time(snapshot.observedAt) + '. Claims use network gas on each network.');
  if (claiming) status.textContent += ' A claim is still waiting for its wallet result.';
  refresh.disabled = !!claiming;
}

function toggle(open = panel.hidden) {
  panel.hidden = !open; btn.setAttribute('aria-expanded', String(open));
  if (open) load(); else seq++;
  rewardsOverlay.sync();
}
btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });
document.addEventListener('qhooks:rewards-claimed', () => { sync(); if (owner && panel.hidden) refreshDot(); });
document.addEventListener('qhooks:traded', () => { sync(); if (owner) panel.hidden ? refreshDot() : load(); });
function sync() {
  const me = currentOwner(), changed = me !== owner;
  if (changed) {
    owner = me; epoch++; seq++; pending = null; known.clear();
    panel.replaceChildren(); btn.classList.remove('has'); btn.title = '';
  }
  btn.hidden = !me;
  if (!me) { toggle(false); panel.replaceChildren(); }
  else if (changed) panel.hidden ? refreshDot() : load();
}
onWalletChange(sync); sync();

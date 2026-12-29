import { mountShell } from "/qx-a/shell.locks2-4f0075ee30.mjs";
import { h, connectedAddress, onWalletChange, CHAIN_NAME } from "/qx-chain.locks2-da3676d6b7.mjs";
import { createCreatorIncomeReader } from './qx-creator-income.ink-7af516aa-017dada24d8d.locks2-2468d352be.mjs';
import { rewardEntries, walletIncome, rewardTotals, rewardUnits } from './qx-creator-rewards-core.mjs';
import { isTestToken } from './qx-test-tokens.mjs';

mountShell({ active: 'portfolio', title: 'Creator rewards', back: '/me' });
const $ = id => document.getElementById(id);
const reader = createCreatorIncomeReader();
const short = address => address.slice(0, 6) + '…' + address.slice(-4);
const fmt = (asset, key) => rewardUnits(asset[key], asset.decimals) + ' ' + asset.symbol;
const SIZE = 5;
let owner = null;
let entries = [];
let rows = [];
let page = 0;
let connectionRevision = 0;
let pageRevision = 0;
let pageRead = null;
let listRead = null;
let timer = null;
const say = text => { $('qr-status').textContent = text; };
const filtered = () => entries.filter(launch =>
  (!$('qr-chain').value || String(launch.chainId) === $('qr-chain').value) &&
  !isTestToken(launch.chainId, launch.token || launch.controller));

function cancelPage() {
  pageRevision++;
  pageRead?.abort();
  pageRead = null;
}
async function readJson(path, controller) {
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(path, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw Error(response.status === 404 ? 'Launch is no longer listed.' : 'Launch data is refreshing.');
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}
function totals() {
  const data = rewardTotals(rows);
  const box = $('qr-totals');
  box.replaceChildren(...data.map(asset => h('article', { class: 'qr-total' },
    h('p', { class: 'qr-kicker' }, (CHAIN_NAME[asset.chainId] || asset.chainId) + ' · ' + asset.symbol),
    h('h3', {}, fmt(asset, 'pending')),
    h('p', {}, 'Pending payout to your wallet'),
    h('dl', {}, h('dt', {}, 'Earned'), h('dd', {}, fmt(asset, 'earned')),
      h('dt', {}, 'Paid out'), h('dd', {}, fmt(asset, 'paid'))),
    h('small', {}, asset.unknown ? 'Could not read this right now'
      : asset.stale ? 'Refreshing the last good snapshot.' : 'Confirmed release history.'))));
  if (rows.some(row => row.error)) box.append(h('p', { role: 'status' },
    'Could not read this right now. Unavailable launch income is excluded from these totals.'));
}
function rowNode(launch) {
  const key = String(launch.chainId) + ':' + launch.controller.toLowerCase();
  return h('article', { class: 'qr-launch', 'data-market': key },
    h('div', { class: 'qr-launch-head' },
      h('div', {}, h('p', { class: 'qr-kicker' }, CHAIN_NAME[launch.chainId] || 'Chain ' + launch.chainId),
        h('h3', {}, launch.symbol || launch.name || short(launch.controller))),
      h('a', { class: 'qa-btn qa-btn--secondary', href: '/creator#m=' + key }, 'Review payout ↗')),
    h('div', { class: 'qr-launch-income' }, h('p', { class: 'qr-muted', role: 'status' }, 'Reading this launch…')));
}
function renderIncome(node, row, wallet) {
  const overview = row.overview;
  const box = node.querySelector('.qr-launch-income');
  if (!row.snapshot) {
    box.replaceChildren(h('p', { class: 'qr-muted', role: 'status' }, row.error || 'No launch block income is configured.'),
      ...(overview?.splitter ? [h('a', { href: overview.splitter.page }, 'View splitter creator payments ↗')] : []));
    return;
  }
  const snapshot = row.snapshot;
  const mine = snapshot.payees.find(payee => payee.address === wallet);
  const note = mine ? 'Your direct share: ' + mine.bps / 100 + '%.'
    : 'Your wallet is not a direct payee. Module and vesting income is managed in the creator dashboard.';
  box.replaceChildren(h('p', { class: 'qr-muted' }, note),
    ...row.assets.map(asset => h('div', { class: 'qr-asset' }, h('b', {}, asset.symbol),
      h('dl', {}, ...['earned', 'paid', 'pending'].flatMap(key => [
        h('dt', {}, key === 'earned' ? 'Earned' : key === 'paid' ? 'Paid out' : 'Pending payout'),
        h('dd', {}, fmt(asset, key)),
      ])))),
    h('p', { class: 'qr-foot' }, (snapshot.stale ? 'Refreshing · ' : '') +
      (snapshot.complete ? 'History complete' : 'History loading') + ' · block ' + snapshot.block.toLocaleString()),
    h('details', {}, h('summary', {}, 'Payee split'),
      ...snapshot.payees.map(payee => h('p', { class: 'qr-split' },
        h('code', {}, short(payee.address)), h('b', {}, payee.bps / 100 + '%')))));
}
async function readPage() {
  if (pageRead || listRead || !owner || document.hidden) return;
  const controller = new AbortController();
  pageRead = controller;
  const mine = ++pageRevision;
  const connection = connectionRevision;
  const wallet = owner;
  const current = () => mine === pageRevision && connection === connectionRevision && !controller.signal.aborted;
  const view = filtered();
  const shown = view.slice(page * SIZE, (page + 1) * SIZE);
  rows = [];
  $('qr-list').replaceChildren(...shown.map(rowNode));
  totals();
  $('qr-prev').disabled = page === 0;
  $('qr-next').disabled = (page + 1) * SIZE >= view.length;
  $('qr-page').textContent = view.length
    ? (page * SIZE + 1) + '–' + Math.min((page + 1) * SIZE, view.length) + ' of ' + view.length : 'No indexed launches';
  say('Reading ' + shown.length + ' launches on this page…');
  try {
    for (const launch of shown) {
      if (!current() || document.hidden) break;
      const row = { launch };
      const key = String(launch.chainId) + ':' + launch.controller.toLowerCase();
      const node = [...$('qr-list').children].find(item => item.dataset.market === key);
      try {
        row.overview = await readJson('/api/creator/' + launch.chainId + '/' + launch.controller + '/overview', controller);
        if (!current()) return;
        if (row.overview.incomeSource) {
          row.snapshot = await reader.read(row.overview.incomeSource);
          if (!current()) return;
          if (row.snapshot) row.assets = walletIncome(row.snapshot, wallet);
          else row.error = 'Waiting for a confirmed income snapshot.';
        }
      } catch (error) {
        row.error = error.message === 'Launch is no longer listed.' ? error.message
          : 'Public income data is refreshing. Review the launch for its other payout sources.';
      }
      if (!current()) break;
      rows.push(row);
      renderIncome(node, row, wallet);
      totals();
    }
    if (current()) say(shown.length
      ? 'Loaded ' + rows.filter(row => row.snapshot).length + ' of ' + shown.length +
        ' income snapshots on this page. Assets stay separate; incomplete history stays blank.'
      : 'No indexed launches for this wallet and filter.');
    else if (mine === pageRevision && connection === connectionRevision) say('Income data is refreshing. Try again.');
  } finally {
    if (pageRead === controller) pageRead = null;
  }
}
async function connect() {
  const next = connectedAddress();
  if (next === owner && (entries.length || listRead)) return;
  listRead?.abort();
  listRead = null;
  cancelPage();
  owner = next;
  const mine = ++connectionRevision;
  entries = [];
  rows = [];
  page = 0;
  totals();
  $('qr-list').replaceChildren();
  $('qr-page').textContent = '';
  $('qr-wallet').textContent = owner ? short(owner) : 'Wallet not connected';
  if (!owner) {
    say('Connect your EVM wallet to see your creator income.');
    return;
  }
  const controller = new AbortController();
  listRead = controller;
  say('Finding your launches…');
  try {
    const value = await readJson('/api/account/' + owner + '/launches', controller);
    if (mine !== connectionRevision || controller.signal.aborted) return;
    entries = rewardEntries(value.launches);
    $('qr-chain').replaceChildren(h('option', { value: '' }, 'All EVM chains'),
      ...[...new Set(entries.map(launch => String(launch.chainId)))].map(chain =>
        h('option', { value: chain }, CHAIN_NAME[chain] || 'Chain ' + chain)));
    listRead = null;
    void readPage();
  } catch {
    if (mine === connectionRevision) say('Launch list is refreshing. Try again.');
  } finally {
    if (listRead === controller) listRead = null;
  }
}
$('qr-refresh').onclick = () => { if (!entries.length) void connect(); else void readPage(); };
$('qr-prev').onclick = () => { if (!pageRead && page > 0) { page--; void readPage(); } };
$('qr-next').onclick = () => { if (!pageRead && (page + 1) * SIZE < filtered().length) { page++; void readPage(); } };
$('qr-chain').onchange = () => { cancelPage(); page = 0; void readPage(); };
function tick() {
  clearTimeout(timer);
  if (!document.hidden) timer = setTimeout(() => { void readPage(); tick(); }, 60000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { clearTimeout(timer); cancelPage(); }
  else { void readPage(); tick(); }
});
onWalletChange(() => void connect());
void connect();
tick();

// /bridge: from-chain, to-chain, amount, a live Relay quote and one Bridge button the user signs in their own wallet.
// Reuses the site's pieces and adds none of its own plumbing:
//   - quotes and settlement status through the worker's Relay proxy (qx-relay: /api/relay/quote, /api/relay/status);
//   - the wallet selected in the site wallet (wallet hub: connect, switchChain) and its guarded send (qx-relay-wallet);
//   - the chain registry (chains.mjs: visibleChains, so hidden chains appear only with the ?chains=all preview).
// These imports name the same module files the live pages load (wallets.html, chain-setup.html): the wallet hub is one
// instance per module file, so another variant would see a different, disconnected hub.
import { getWalletHub } from '/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.walletloop-4be472de037d.ink-7af516aa-b5514b5644e3.mjs';
import { relayWallet, relayRpc, relayChainId } from '/qx-relay-wallet.safe9-d9c9677453.session-5a480e09def1.walletpoll-C92E822F.walletloop-e990da7a33ce.ink-7af516aa-a4662d540bf9.mjs';
import { quote as relayQuote, execute } from '/qx-relay.ink-7af516aa-89c8b42cbb01.mjs';
import { chainById, visibleChains } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';
import { reserveFor } from '/qx-gas-reserve.ink-7af516aa-cbc1413f4144.mjs';
import { chainSymbolForId } from '/chain-symbols.mjs';
import { mountShell } from '/qx-a/shell.safe9-2b43f62fdc.safe9r2-08bf016ae8.session-e5419023e9a3.walletpoll-4FD2FE9B.walletloop-9a2abc35ff73.ink-7af516aa-e08616a3c702.mjs';
import { BRIDGE_CHAIN_IDS, bridgeChains, parseAmount, formatUnits, displayUnits, maxSend, quoteRequest, quoteView, checkQuote,
  quoteWorse, errorLines, permitSourceChain, timeText, usdText, same, fail, shortAddress } from './qx-bridge-core.mjs';

mountShell({ active: 'portfolio', mode: 'detail', title: 'Bridge', back: '/portfolio', tabbar: false, search: false });

const $ = id => document.getElementById('qbr-' + id);
const hub = getWalletHub(window);
const supported = BRIDGE_CHAIN_IDS.filter(id => { try { relayChainId(id); return true; } catch { return false; } });
const chains = bridgeChains(visibleChains(), supported);
const chain = id => chains.find(c => Number(c.id) === Number(id)) || null;
// Before a wallet is connected the page still shows a live quote. Relay needs some address to price a route; this
// burn address stands in and is never used for a send (run() always fetches a new quote for the connected wallet).
const ESTIMATE_USER = '0x000000000000000000000000000000000000dead';
const REFRESH_MS = 30_000, MAX_AUTO_REFRESH = 10;

const query = new URLSearchParams(location.search);
const pick = (value, fallback) => chain(value) ? Number(value) : fallback;
const state = {
  from: pick(query.get('from'), Number(chains[0]?.id ?? 8453)), to: 0,
  owner: null, walletChain: null, balance: null, quote: null, quoteError: '', quoting: false, busy: false, done: null, error: null,
  sourceTx: null, seq: 0, autoLeft: MAX_AUTO_REFRESH,
};
state.to = pick(query.get('to'), Number(chains.find(c => Number(c.id) !== state.from)?.id ?? 1));
if (state.to === state.from) state.to = Number(chains.find(c => Number(c.id) !== state.from)?.id ?? state.to);
if (/^\d{0,30}(?:\.\d{0,18})?$/.test(query.get('amount') || '')) $('amount').value = query.get('amount') || '';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const explorerTx = (id, hash) => { const base = chainById(String(id))?.explorer; return base && /^0x[0-9a-f]{64}$/i.test(hash || '') ? base.replace(/\/+$/, '') + '/tx/' + hash : null; };

/* ---------- chain pickers ---------- */
function fillSelect(select, value) {
  select.replaceChildren(...chains.map(c => { const o = el('option', null, c.name); o.value = c.id; return o; }));
  select.value = String(value);
}
function paintLeg(side) {
  const c = chain(state[side]), icon = chainSymbolForId(c?.id)?.icon, img = $(side + '-icon');
  if (icon) { img.src = icon; img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); }
  $(side + '-coin').textContent = c?.native ?? '';
}
function setRoute(from, to) {
  if (from === to) to = state.from !== from ? state.from : Number(chains.find(c => Number(c.id) !== from)?.id);
  state.from = from; state.to = to; state.balance = null; state.quote = null; state.quoteError = ''; state.done = null; state.error = null;
  $('from').value = String(from); $('to').value = String(to);
  paintLeg('from'); paintLeg('to');
  $('unit').textContent = chain(from)?.native ?? '';
  state.autoLeft = MAX_AUTO_REFRESH;
  void readBalance(); scheduleQuote(0); render();
}

/* ---------- amount and balance ---------- */
function amountWei() { try { return parseAmount($('amount').value); } catch { return null; } }
function amountProblem() {
  const text = $('amount').value.trim();
  if (!text) return '';
  try { parseAmount(text); } catch (error) { return error.code === 'empty_amount' ? '' : error.message; }
  const wei = amountWei(), c = chain(state.from);
  if (state.owner && state.balance?.chainId === state.from && wei > state.balance.wei) return 'More than your ' + c.native + ' on ' + c.name + '.';
  return '';
}
async function readBalance() {
  const owner = state.owner, from = state.from;
  if (!owner) { state.balance = null; render(); return; }
  try {
    const wei = BigInt(await relayRpc(String(from), 'eth_getBalance', [owner, 'latest']));
    if (state.owner === owner && state.from === from) { state.balance = { chainId: from, wei }; render(); }
  } catch { if (state.owner === owner && state.from === from) { state.balance = null; render(); } }
}

/* ---------- quote ---------- */
let quoteTimer = null, refreshTimer = null;
function scheduleQuote(delay = 400) {
  clearTimeout(quoteTimer); clearTimeout(refreshTimer);
  quoteTimer = setTimeout(() => { void loadQuote(); }, delay);
}
async function loadQuote({ auto = false } = {}) {
  const wei = amountWei(), seq = ++state.seq;
  if (state.busy) return;
  if (wei === null || !chain(state.from) || !chain(state.to)) { state.quote = null; state.quoteError = ''; state.quoting = false; render(); return; }
  const owner = state.owner, estimate = !owner, from = state.from, to = state.to;
  state.quoting = true; if (!auto) state.quoteError = ''; render();
  try {
    const q = await relayQuote(quoteRequest({ owner: owner || ESTIMATE_USER, from, to, amountWei: wei }));
    if (seq !== state.seq || state.busy) return;
    state.quote = { q, view: quoteView(q), at: Date.now(), estimate, owner, from, to, wei }; state.quoteError = '';
  } catch (error) {
    if (seq !== state.seq || state.busy) return;
    state.quote = null; state.quoteError = quoteErrorText(error);
  } finally {
    if (seq === state.seq) { state.quoting = false; render(); armRefresh(); }
  }
}
// Relay's own reason, as returned through the proxy ("Relay HTTP 400: <detail>").
function quoteErrorText(error) {
  const text = String(error?.message || '').replace(/^Relay HTTP \d+:?\s*/, '').trim();
  if (error?.code === 'unsupported_chain') return 'This chain is not open for bridging here yet.';
  if (error?.code === 'relay_unavailable') return 'Relay did not answer. Try again in a moment.';
  return text ? 'No quote: ' + text : 'No quote is available for this route right now.';
}
function armRefresh() {
  clearTimeout(refreshTimer);
  if (state.busy || state.done || !state.quote || state.autoLeft <= 0) return;
  refreshTimer = setTimeout(() => {
    if (document.visibilityState !== 'visible') { armRefresh(); return; }
    state.autoLeft--; void loadQuote({ auto: true });
  }, REFRESH_MS);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && state.quote && Date.now() - state.quote.at > REFRESH_MS && !state.busy && !state.done) void loadQuote({ auto: true }); });

/* ---------- progress ---------- */
const STEPS = ['network', 'permission', 'sign', 'settle'];
const steps = Object.fromEntries(STEPS.map(id => [id, 'todo']));
function step(id, status, note) {
  steps[id] = status;
  const li = $('step-' + id); li.dataset.state = status;
  if (note !== undefined) li.querySelector('small').textContent = note;
}
function resetSteps() {
  const src = chain(state.from), dst = chain(state.to);
  for (const id of STEPS) step(id, 'todo', '');
  $('step-network').querySelector('b').textContent = 'Switch to ' + src.name;
  $('step-permission').querySelector('b').textContent = 'Allow this account on ' + src.name;
  $('step-sign').querySelector('b').textContent = 'Confirm in your wallet';
  $('step-settle').querySelector('b').textContent = 'Arrive on ' + dst.name;
}
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
// The hub ends its session on a wallet event and rejoins read-only; wait for the same account to be back on the
// source chain. The rejoin needs no wallet prompt (eth_accounts only), so it is safe to ask for it again while waiting.
function settledCurrent(owner, chainId, ms = 9000) {
  return new Promise((resolve, reject) => {
    let stop = null, finished = false;
    const finish = (error, value) => { if (finished) return; finished = true; clearTimeout(timer); clearInterval(nudge); queueMicrotask(() => stop?.()); error ? reject(error) : resolve(value); };
    const timer = setTimeout(() => finish(fail('wallet_changed', 'Your wallet connection changed. Reconnect it, then tap Bridge again. Nothing was sent.')), ms);
    const nudge = setInterval(() => { const s = hub.snapshot(); if (!s.current && !s.busy) void hub.restore(); }, 700);
    stop = hub.subscribe(s => {
      if (!s.current || s.busy) return;
      if (!same(s.current.owner, owner)) finish(fail('wallet_changed', 'Your wallet switched to another account. Check the amount, then tap Bridge again. Nothing was sent.'));
      else if (Number(s.current.chainId) === chainId) finish(null, s.current);
    });
  });
}
async function walletChain(provider) {
  try { return Number(BigInt(await provider.request({ method: 'eth_chainId' }))); } catch { return null; }
}

/* ---------- the one action ---------- */
async function run() {
  if (state.busy) return;
  const current = hub.snapshot().current;
  if (!current) { hub.open(); return; }
  const wei = amountWei(), from = state.from, to = state.to, src = chain(from), dst = chain(to), owner = current.owner;
  if (wei === null || amountProblem() || !src || !dst) { render(); $('amount').focus(); return; }
  const shown = state.quote && !state.quote.estimate && state.quote.wei === wei && state.quote.from === from && state.quote.to === to ? state.quote.view.outAmount : null;
  state.busy = true; state.error = null; state.done = null; state.sourceTx = null; state.seq++;
  clearTimeout(quoteTimer); clearTimeout(refreshTimer);
  resetSteps(); render();
  let wallet = null;
  try {
    // 1. Network: the hub's switch adds the chain to the wallet when it does not know it yet.
    step('network', 'active', 'Approve the network switch in your wallet.');
    let live = current;
    const provider = current.entry.provider;
    if (Number(live.chainId) !== from) {
      try { live = await hub.switchChain(String(from)); }
      catch (error) {
        // The hub ends its own session when the wallet's state moves under it mid-switch (or when the wallet shares no
        // account on the new chain yet). If the wallet itself did reach the source chain, go on: step 2 asks it for
        // this account there, and the hub rejoins read-only afterwards. A decline or a timeout stops here.
        if (Number(error?.code) === 4001 || error?.timeout || await walletChain(provider) !== from) throw error;
      }
    }
    step('network', 'done', '');
    // 2. Permission for this account on the source chain, before anything is sent.
    step('permission', 'active', '');
    await permitSourceChain(provider, { owner, chainId: from, chainName: src.name, onStatus: note => step('permission', 'active', note) });
    await pause(350);
    live = await settledCurrent(owner, from);
    step('permission', 'done', shortAddress(owner));
    // 3. A new quote for this wallet, checked field by field, then the wallet's own confirmation.
    const attempt = async () => {
      step('sign', 'active', 'Getting your quote…');
      const q = await relayQuote(quoteRequest({ owner, from, to, amountWei: wei }));
      checkQuote(q, { owner, from, to, amountWei: wei });
      const view = quoteView(q);
      state.quote = { q, view, at: Date.now(), estimate: false, owner, from, to, wei };
      render();
      if (shown !== null && quoteWorse(shown, view.outAmount)) throw fail('quote_changed', 'The quote changed. Check the new amount, then tap Bridge again. Nothing was sent.');
      wallet?.dispose();
      wallet = await relayWallet({ hub, onSubmitted: ({ txHash }) => { state.sourceTx = txHash; step('sign', 'done', ''); step('settle', 'active', 'Sent on ' + src.name + '. Waiting for Relay.'); render(); } });
      step('sign', 'active', 'Confirm ' + displayUnits(wei) + ' ' + src.native + ' in your wallet.');
      const result = await execute(q, wallet, { onUpdate: ({ status }) => {
        if (status === 'awaiting_wallet') step('sign', 'active', 'Confirm ' + displayUnits(wei) + ' ' + src.native + ' in your wallet.');
        else if (status === 'pending' || status === 'waiting' || status === 'depositing') step('settle', 'active', 'Relay is delivering on ' + dst.name + '.');
      } });
      return { result, view };
    };
    let outcome;
    try { outcome = await attempt(); }
    catch (error) {
      // The wallet turned the send down without broadcasting (not a user decline): most often it holds no permitted
      // account for this site on the source chain. Ask it once for that permission, then try once more.
      const lines = errorLines(error);
      if (state.sourceTx || !lines.notSent || lines.rejected) throw error;
      step('sign', 'todo', ''); step('permission', 'active', 'Your wallet refused the request. Asking it to allow this account on ' + src.name + '…');
      try { await provider.request({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] }); }
      catch { step('permission', 'done', shortAddress(owner)); step('sign', 'active'); throw error; }
      await permitSourceChain(provider, { owner, chainId: from, chainName: src.name });
      await pause(350);
      live = await settledCurrent(owner, from);
      step('permission', 'done', shortAddress(owner));
      outcome = await attempt();
    }
    const { result, view } = outcome;
    step('sign', 'done', ''); step('settle', 'done', '');
    state.done = { requestId: result.requestId, outTx: (result.outTxHashes || []).filter(h => h !== state.sourceTx), view, from, to, wei };
  } catch (error) {
    const lines = errorLines(error), notSent = lines.notSent && !state.sourceTx;
    const headline = lines.rejected && notSent ? 'You declined the request in your wallet. Nothing was sent.'
      : notSent ? 'Your wallet refused the request before sending. Nothing was sent. In your wallet, open this site\u2019s permissions, allow this account on ' + src.name + ', then tap Bridge again.'
      : lines.headline;
    state.error = { headline, wallet: lines.raw && lines.raw !== headline ? lines.raw + (lines.code !== null ? ' (code ' + lines.code + ')' : '') : '',
      mayHaveSubmitted: !notSent && !!(error?.mayHaveSubmitted || state.sourceTx) };
    state.sourceTx ||= /^0x[0-9a-f]{64}$/i.test(error?.txHash || '') ? error.txHash : null;
    for (const id of STEPS) if (steps[id] === 'active') step(id, 'failed');
  } finally {
    wallet?.dispose();
    state.busy = false; state.autoLeft = MAX_AUTO_REFRESH;
    render(); void readBalance();
    if (!state.done) armRefresh();
  }
}

/* ---------- paint ---------- */
function row(label, value, sub) {
  const div = el('div'); div.append(el('dt', null, label));
  const dd = el('dd'); dd.append(el('b', null, value)); if (sub) dd.append(el('small', null, sub)); div.append(dd); return div;
}
function paintQuote() {
  const box = $('quote'), note = $('quote-note'), dst = chain(state.to);
  if (!state.quote) {
    box.replaceChildren(row('You receive', state.quoting ? 'Getting quote…' : '—', ''));
    note.textContent = state.quoteError || '';
    note.dataset.tone = state.quoteError ? 'warn' : '';
    return;
  }
  const v = state.quote.view, rows = [row('You receive', displayUnits(v.outAmount, v.outDecimals) + ' ' + v.outSymbol, [dst ? 'on ' + dst.name : '', usdText(v.outUsd)].filter(Boolean).join(' · '))];
  if (v.minAmount !== null && v.minAmount < v.outAmount) rows.push(row('Minimum', displayUnits(v.minAmount, v.outDecimals) + ' ' + v.outSymbol, ''));
  rows.push(row('Time', timeText(v.seconds), ''));
  for (const fee of v.fees) rows.push(row(fee.label, displayUnits(fee.amount, fee.decimals, 8) + ' ' + fee.symbol, usdText(fee.usd)));
  box.replaceChildren(...rows);
  note.dataset.tone = state.quoteError ? 'warn' : '';
  note.textContent = state.quoteError || (state.quote.estimate ? 'Quote from Relay for this route. Connect your wallet to bridge.' : 'Quote from Relay. It refreshes while this page is open.');
}
function paintResult() {
  const error = $('error'), done = $('done'), links = $('links');
  error.hidden = !state.error; done.hidden = !state.done;
  if (state.error) {
    $('error-wallet').hidden = !state.error.wallet;
    $('error-wallet').textContent = state.error.wallet ? 'Wallet message: ' + state.error.wallet : '';
    $('error-head').textContent = state.error.headline;
    $('error-sent').hidden = !state.error.mayHaveSubmitted;
  }
  if (state.done) {
    const v = state.done.view, dst = chain(state.done.to);
    $('done-line').textContent = displayUnits(v.outAmount, v.outDecimals) + ' ' + v.outSymbol + ' arrived on ' + dst.name + '.';
  }
  const items = [];
  const source = explorerTx(state.done?.from ?? state.from, state.sourceTx);
  if (source) items.push(['Source transaction', source]);
  for (const hash of state.done?.outTx || []) { const href = explorerTx(state.done.to, hash); if (href) items.push(['Destination transaction', href]); }
  links.hidden = !items.length;
  links.replaceChildren(...items.map(([label, href]) => { const a = el('a', 'qa-link', label); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }));
}
function render() {
  const src = chain(state.from), dst = chain(state.to), wei = amountWei(), problem = amountProblem();
  const go = $('go'), form = $('form');
  form.dataset.busy = state.busy ? '1' : '';
  for (const id of ['from', 'to', 'amount', 'flip', 'max']) $(id).disabled = state.busy;
  $('balance').textContent = !state.owner ? '' : state.balance?.chainId === state.from ? 'Balance ' + displayUnits(state.balance.wei) + ' ' + src.native : 'Balance …';
  $('max').hidden = !(state.owner && state.balance?.chainId === state.from && state.balance.wei > 0n);
  $('amount-help').textContent = problem;
  $('amount-field').classList.toggle('is-error', !!problem);
  paintQuote(); paintResult();
  $('steps').hidden = !(state.busy || state.error || state.done) || STEPS.every(id => steps[id] === 'todo');
  let label, disabled = false;
  if (state.busy) { label = 'Bridging…'; disabled = true; }
  else if (!state.owner) label = hub.snapshot().restoring ? 'Connecting…' : 'Connect wallet';
  else if (wei === null) { label = 'Enter an amount'; disabled = true; }
  else if (problem) { label = problem; disabled = true; }
  else label = 'Bridge ' + displayUnits(wei) + ' ' + src.native + ' to ' + dst.name;
  go.textContent = label; go.disabled = disabled;
}

/* ---------- events ---------- */
fillSelect($('from'), state.from); fillSelect($('to'), state.to);
$('from').addEventListener('change', e => setRoute(Number(e.target.value), state.to));
$('to').addEventListener('change', e => { const to = Number(e.target.value); if (to === state.from) setRoute(state.to, to); else setRoute(state.from, to); });
$('flip').addEventListener('click', () => setRoute(state.to, state.from));
$('amount').addEventListener('input', () => { state.done = null; state.error = null; state.autoLeft = MAX_AUTO_REFRESH; render(); scheduleQuote(); });
$('max').addEventListener('click', () => {
  if (state.balance?.chainId !== state.from) return;
  const most = maxSend(state.balance.wei, reserveFor({ chainId: String(state.from) }).wei);
  $('amount').value = most > 0n ? formatUnits(most) : '';
  $('amount-help').textContent = most > 0n ? '' : 'Not enough ' + chain(state.from).native + ' to bridge after keeping some for the network fee.';
  state.done = null; state.error = null; scheduleQuote(0); render();
  if (most === 0n) $('amount-help').textContent = 'Not enough ' + chain(state.from).native + ' to bridge after keeping some for the network fee.';
});
$('form').addEventListener('submit', event => { event.preventDefault(); void run(); });
hub.subscribe(snapshot => {
  const owner = snapshot.current?.owner ?? null, walletChain = snapshot.current ? Number(snapshot.current.chainId) : null;
  const changed = owner !== state.owner;
  state.owner = owner; state.walletChain = walletChain;
  if (changed && !state.busy) { state.balance = null; void readBalance(); scheduleQuote(0); }
  render();
});
paintLeg('from'); paintLeg('to'); $('unit').textContent = chain(state.from)?.native ?? '';
resetSteps(); render(); scheduleQuote(0);

import {chainById} from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
export const CHAIN_ID = '4663';
export const FLYWHEEL = '0xb85E67cf7728572033A9d36aEe3218DadF85bAA2';
export const SAFE = '0x2b1Cf7c4071A98A59709166DFA73C7acb7E83E71';
export const WETH = '0x0bd7d308f8e1639fab988df18a8011f41eacad73';
// findLaunch in qx-simple-collect only looks up a supplied token; it has no enumeration API.
export const TOKENS = Object.freeze([
  {address: '0x1ec194f06bbafc3e815464d2adde3647c84679e6', symbol: 'RATCHET'},
  {address: '0xe7f2fd9c17ec5488358d41b44e5526f748e0063a', symbol: 'WATT'},
]);
const addressWord = address => {
  if (!/^0x[0-9a-f]{40}$/i.test(address)) throw Error('Invalid token address');
  return address.slice(2).toLowerCase().padStart(64, '0');
};
export const distributeData = token => '0x63453ae1' + addressWord(token);
export const destination = token => token.toLowerCase() === WETH ? '75% Safe / 25% QHOOKS liquidity' : '100% to Safe';
export const transactionUrl = hash => {
  if (!/^0x[0-9a-f]{64}$/i.test(hash)) throw Error('Invalid transaction hash');
  return 'https://robinhoodchain.blockscout.com/tx/' + hash;
};
export function buttonState(row, connected, busy, network) {
  if (connected && network && network.chainId !== CHAIN_ID && !row.hash) return {disabled: busy || network.switching, label: network.switching ? 'Switching network…' : 'Switch to Robinhood Chain'};
  return {
    disabled: busy || row.balance == null || row.balance === 0n || !connected || !!row.hash,
    label: row.balance === 0n ? 'Nothing to send' : row.hash ? 'Transaction submitted' : 'Send to Safe',
  };
}
export function formatBalance(balance, decimals) {
  const base = 10n ** BigInt(decimals);
  const whole = (balance / base).toLocaleString('en-US');
  const fraction = decimals ? (balance % base).toString().padStart(decimals, '0').replace(/0+$/, '') : '';
  return whole + (fraction ? '.' + fraction : '');
}
export function usdValue(row) {
  if (row.balance == null || row.price == null) return 'USD price unavailable';
  const value = Number(row.balance) / 10 ** row.decimals * row.price;
  return Number.isFinite(value) ? value.toLocaleString('en-US', {style: 'currency', currency: 'USD'}) : 'USD value unavailable';
}
export async function readToken(rpc, token) {
  const call = data => rpc('eth_call', [{to: token.address, data}, 'latest']);
  const [balanceHex, decimalsHex] = await Promise.all([
    call('0x70a08231' + addressWord(FLYWHEEL)),
    call('0x313ce567'),
  ]);
  const balance = BigInt(balanceHex);
  const decimals = Number(BigInt(decimalsHex));
  if (balance < 0n || !Number.isInteger(decimals) || decimals < 0 || decimals > 255) throw Error('Invalid token data');
  return {balance, decimals};
}
export async function sitePrice(token, fetcher = fetch) {
  try {
    const response = await fetcher('/api/terminal/x/token/' + CHAIN_ID + '/' + token.address, {cache: 'no-store'});
    if (!response.ok) return null;
    const body = await response.json();
    const price = Number(body?.priceUsd);
    return body?.priceUsd != null && Number.isFinite(price) && price > 0 ? price : null;
  } catch {
    return null;
  }
}

// send resolves only after the shared wallet flow has verified a successful receipt.
// Same switch path as qhc-embedded-switch: the hub owns SDK handoff and session grace.
// This helper reads chain identity only. It never signs, sends, disconnects or restores a wallet.
export function createSweepNetwork({hub, onChange = () => {}}) {
  let dead = false, revision = 0, provider = null, owner = null, switchFlight = null;
  const attempted = new WeakMap();
  let state = {connected: false, chainId: null, name: '', switching: false, error: ''};
  const capture = () => hub.snapshot().current;
  const matches = c => !!c && c.owner === owner && c.entry?.provider === provider;
  const publish = patch => { if (dead) return; state = {...state, ...patch}; onChange({...state}); };
  const chainKey = value => { try { const n = BigInt(value); return n > 0n && n <= BigInt(Number.MAX_SAFE_INTEGER) ? n.toString() : null; } catch { return null; } };
  async function refresh() {
    const c = capture(), epoch = revision;
    if (!matches(c)) return null;
    try {
      const id = chainKey(await c.entry.provider.request({method: 'eth_chainId'}));
      if (dead || epoch !== revision || !matches(capture())) return null;
      if (!id) throw Error('Wallet returned an invalid network.');
      publish({chainId: id, name: chainById(id)?.name || 'Chain ' + id, ...(id === CHAIN_ID ? {error: ''} : {})});
      return id;
    } catch (error) {
      if (!dead && epoch === revision) publish({chainId: null, name: '', error: 'Could not read your wallet network. Tap Switch to Robinhood Chain to try again.'});
      return null;
    }
  }
  async function performSwitch() {
    const c = capture();
    if (!matches(c)) { hub.open(); return false; }
    const epoch = revision;
    publish({switching: true, error: ''});
    try {
      await hub.switchChain(CHAIN_ID, {timeoutMs: 30000});
      if (dead || epoch !== revision || !matches(capture())) return false;
      const id = await refresh();
      if (id !== CHAIN_ID) throw Error('Your wallet is still on ' + (state.name || 'another network') + '. Switch to Robinhood Chain in your wallet, then try again.');
      return true;
    } catch (error) {
      if (!dead && epoch === revision) publish({error: Number(error?.code) === 4001 ? 'Network switch cancelled. Tap Switch to Robinhood Chain when ready.' : error?.message || 'The network switch did not finish. Try again.'});
      return false;
    } finally { if (!dead && epoch === revision) publish({switching: false}); }
  }
  function switchToRobinhood() {
    if (switchFlight) return switchFlight;
    switchFlight = performSwitch().finally(() => { switchFlight = null; });
    return switchFlight;
  }
  const changed = () => { void refresh(); };
  function observe() {
    if (dead) return;
    const c = capture(), next = c?.entry?.provider || null, nextOwner = c?.owner || null;
    if (next !== provider || nextOwner !== owner) {
      provider?.removeListener?.('chainChanged', changed);
      revision++; provider = next; owner = nextOwner;
      provider?.on?.('chainChanged', changed);
      publish({connected: !!provider && !!owner, chainId: null, name: '', switching: false, error: ''});
      if (provider) void refresh();
    }
    if (provider && !hub.snapshot().busy && attempted.get(provider) !== owner) {
      attempted.set(provider, owner); // Once per connection, not on every render or after a rejected prompt.
      void refresh().then(id => { if (id && id !== CHAIN_ID && matches(capture())) return switchToRobinhood(); });
    }
  }
  publish({});
  const unsubscribe = hub.subscribe(observe);
  observe();
  return {getSnapshot: () => ({...state}), refresh, switchToRobinhood,
    dispose() { if (dead) return; dead = true; revision++; unsubscribe?.(); provider?.removeListener?.('chainChanged', changed); },
  };
}

export function createSweep(io) {
  const rows = TOKENS.map(token => ({...token, balance: null, decimals: 18, price: null, status: '', hash: null}));
  let busy = false;
  const notify = () => io.render?.(rows, busy);
  async function refresh() {
    await Promise.all(rows.map(async row => {
      try {
        Object.assign(row, await readToken(io.rpc, row));
        row.error = '';
      } catch (error) {
        row.balance = null;
        row.error = error.message || 'Balance unavailable';
      }
    }));
    notify();
  }
  async function sweep(row) {
    if (!rows.includes(row) || buttonState(row, io.address(), busy, io.network?.getSnapshot()).disabled) return;
    if (io.network && io.network.getSnapshot().chainId !== CHAIN_ID) { await io.network.switchToRobinhood(); return; }
    busy = true;
    row.status = 'Checking transaction…';
    notify();
    const from = io.address();
    const assert = () => {
      if (io.address() !== from) throw Error('Your wallet changed. Review this action again.');
    };
    const tx = {to: FLYWHEEL, data: distributeData(row.address), value: '0x0'};
    let confirmed = false;
    try {
      await io.rpc('eth_call', [{...tx, from}, 'latest']);
      assert();
      const receipt = await io.send(tx, status => {
        row.status = status;
        notify();
      }, assert, hash => {
        row.hash = hash;
        notify();
      });
      if (receipt?.status !== '0x1') throw Error('Transaction did not confirm successfully');
      row.hash = receipt.transactionHash || row.hash;
      confirmed = true;
      row.status = 'Confirmed. Balances refreshed.';
      await refresh();
      row.hash = null;
      row.confirmedHash = receipt.transactionHash;
    } catch (error) {
      row.status = error.message || 'Transaction did not go through';
      if (error.code === 'transaction_reverted') row.hash = null;
      if (confirmed) row.status = 'Confirmed. Refresh balances to check the latest amounts.';
    } finally {
      busy = false;
      notify();
    }
  }
  return {rows, refresh, sweep, redraw: notify};
}

export function mountSweep(root, io, doc = document) {
  const nodes = new Map();
  const make = (tag, text) => {
    const node = doc.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const controller = createSweep({...io, render(rows, busy) {
    for (const row of rows) {
      const n = nodes.get(row.address);
      n.balance.textContent = row.balance == null ? 'Balance unavailable' : formatBalance(row.balance, row.decimals) + ' ' + row.symbol;
      n.usd.textContent = usdValue(row);
      const state = buttonState(row, io.address(), busy, io.network?.getSnapshot());
      n.button.disabled = state.disabled;
      n.button.textContent = state.label;
      n.button.setAttribute('aria-label', state.label === 'Send to Safe' ? 'Send ' + row.symbol + ' to Safe' : state.label);
      n.status.textContent = row.error || row.status;
      const hash = row.hash || row.confirmedHash;
      n.link.hidden = !hash;
      if (hash) n.link.href = transactionUrl(hash);
    }
  }});
  for (const row of controller.rows) {
    const card = make('article');
    card.className = 'sweep-row';
    const title = make('h2', row.symbol);
    const tokenLink = make('a', row.address);
    tokenLink.className = 'address';
    tokenLink.href = 'https://robinhoodchain.blockscout.com/token/' + row.address;
    const balance = make('p', 'Reading balance…');
    balance.className = 'balance';
    const usd = make('p');
    const button = make('button', 'Send to Safe');
    button.type = 'button';
    button.disabled = true;
    button.setAttribute('aria-label', 'Send ' + row.symbol + ' to Safe');
    button.addEventListener('click', () => controller.sweep(row));
    const status = make('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const link = make('a', 'View transaction');
    link.hidden = true;
    card.append(title, tokenLink, balance, usd, make('p', destination(row.address)), button, status, link);
    nodes.set(row.address, {balance, usd, button, status, link});
    root.append(card);
  }
  return controller;
}

async function boot() {
  const [{connectedAddress, onWalletChange, send}, {makeRpc}, {getWalletHub}] = await Promise.all([
    import('/qx-chain.walletpoll-497BF29F.walletloop-497bf29f9feb.ink-7af516aa-2d778f1a1985.mjs'), import('/qx-simple-collect.collectany-2041B99C.ink-7af516aa-a96d11d85011.mjs'), import('/wallet-hub.walletloop-80a4cfcd9782.ink-7af516aa-c8fe25aec75d.mjs'),
  ]);
  const rpc = makeRpc(CHAIN_ID), hub = getWalletHub(window);
  let controller;
  const networkLabel = document.getElementById('sweep-network'), switchButton = document.getElementById('sweep-switch');
  const network = createSweepNetwork({hub, onChange(state) {
    networkLabel.textContent = (state.connected ? state.chainId ? 'Wallet network: ' + state.name : 'Checking wallet network…' : 'Connect your wallet to choose the network.') + (state.error ? ' · ' + state.error : '');
    switchButton.hidden = !state.connected || state.chainId === CHAIN_ID;
    switchButton.disabled = state.switching;
    switchButton.textContent = state.switching ? 'Switching network…' : 'Switch to Robinhood Chain';
    controller?.redraw();
  }});
  controller = mountSweep(document.getElementById('sweep-rows'), {
    rpc, address: connectedAddress, network,
    send: (tx, status, assert, onSubmitted) => send(CHAIN_ID, tx, status, assert, {
      onSubmitted,
      receipt: {rpc: (_chain, method, params) => rpc(method, params)},
    }),
  });
  const connection = document.getElementById('sweep-wallet');
  const update = () => {
    connection.textContent = connectedAddress() ? 'Connected: ' + connectedAddress() : 'Connect any wallet to send. You pay only gas.';
    controller.redraw();
  };
  document.getElementById('sweep-connect').addEventListener('click', () => hub.open());
  switchButton.addEventListener('click', () => { void network.switchToRobinhood(); });
  const stopWallet = onWalletChange(update);
  window.addEventListener('pagehide', () => { network.dispose(); if (typeof stopWallet === 'function') stopWallet(); }, {once: true});
  update();
  const refresh = document.getElementById('sweep-refresh');
  refresh.addEventListener('click', async () => {
    refresh.disabled = true;
    try { await controller.refresh(); } finally { refresh.disabled = false; }
  });
  await controller.refresh();
  await Promise.all(controller.rows.map(async row => { row.price = await sitePrice(row); }));
  controller.redraw();
}
if (typeof document !== 'undefined' && document.getElementById('sweep-rows')) {
  boot().catch(() => {
    document.getElementById('sweep-wallet').textContent = 'Wallet tools could not load. Reload this page to try again.';
  });
}

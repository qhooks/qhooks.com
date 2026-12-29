import {waitTransactionReceipt} from './qx-transaction-receipt.mjs';
import {shownKids} from './qx-shown.mjs';
import { guardWalletChain, assertWalletChain, guardedSend, asTradeError } from '/qx-chain-guard.locks2-5b15a675fb.mjs';
// Shared chain plumbing for the Trade page's extra panels (Buy with ETH, limit orders, team locks):
// public-RPC reads, a small ABI codec, the pool's live key, and wallet sends with chain switching.
import { chainMap } from '/chains.ink-7af516aa-f39f5fa08dc7.mjs';
import { silentActive } from '/qx-instant-bridge.mjs';
import { getWalletHub } from "/wallet-hub.mjs";
// Every built chain from the registry (chains.mjs); pages decide which ones to show.
export const RPC = chainMap(c => c.rpc);
export const CHAIN_NAME = chainMap(c => c.name);
export const NATIVE = chainMap(c => c.native);
export const QUOTER = chainMap(c => c.contracts.quoter);
export const MANAGER = chainMap(c => c.contracts.manager);

// ---- ABI codec: address, bool, uint<N>, int<N>, bytes32, bytes, string, T[], tuples "(a,b)". ----
const W = 64;
const pad = h => h.padStart(W, '0');
function splitTypes(s) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++; if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
const isArray = t => t.endsWith('[]');
const isTuple = t => t.startsWith('(');
const tupleTypes = t => splitTypes(t.slice(1, -1));
function dynamic(t) { return t === 'bytes' || t === 'string' || isArray(t) || (isTuple(t) && tupleTypes(t).some(dynamic)); }
// Head size in bytes: static tuples sit inline, so they take one word per member.
function headSize(t) { return !dynamic(t) && isTuple(t) ? tupleTypes(t).reduce((n, x) => n + headSize(x), 0) : 32; }
function word(t, v) {
  if (t === 'address') { const h = String(v).toLowerCase().replace(/^0x/, ''); if (!/^[0-9a-f]{40}$/.test(h)) throw new TypeError('Bad address'); return pad(h); }
  if (t === 'bool') return pad(v ? '1' : '0');
  if (t === 'bytes32') { const h = String(v).replace(/^0x/, ''); if (!/^[0-9a-fA-F]{64}$/.test(h)) throw new TypeError('Bad bytes32'); return h.toLowerCase(); }
  const m = /^(u?)int(\d*)$/.exec(t); if (!m) throw new TypeError('Unsupported type ' + t);
  let n = BigInt(v); const bits = BigInt(m[2] || 256);
  if (m[1]) { if (n < 0n || n >= 1n << bits) throw new RangeError(t + ' out of range'); }
  else { if (n < -(1n << (bits - 1n)) || n >= 1n << (bits - 1n)) throw new RangeError(t + ' out of range'); if (n < 0n) n = (1n << 256n) + n; }
  return pad(n.toString(16));
}
function encodeOne(t, v) {
  if (t === 'bytes' || t === 'string') {
    const hex = t === 'string' ? Array.from(new TextEncoder().encode(v), b => b.toString(16).padStart(2, '0')).join('') : String(v).replace(/^0x/, '');
    return pad((hex.length / 2).toString(16)) + hex.padEnd(Math.ceil(hex.length / W) * W, '0');
  }
  if (isArray(t)) return pad(v.length.toString(16)) + encodeList(v.map(() => t.slice(0, -2)), v);
  if (isTuple(t)) return encodeList(tupleTypes(t), v);
  return word(t, v);
}
function encodeList(types, values) {
  if (types.length !== values.length) throw new TypeError('ABI arity');
  const heads = [], tails = []; let offset = types.reduce((n, t) => n + headSize(t), 0);
  types.forEach((t, i) => {
    const enc = encodeOne(t, values[i]);
    if (dynamic(t)) { heads.push(pad(offset.toString(16))); tails.push(enc); offset += enc.length / 2; } else heads.push(enc);
  });
  return heads.join('') + tails.join('');
}
export const abi = (types, values) => '0x' + encodeList(types, values);
export const calldata = (selector, types = [], values = []) => selector + encodeList(types, values);
// Decoding of static heads plus one level of dynamic arrays of static words, which is all the panels read.
export const words = hex => { const h = hex.replace(/^0x/, ''); return Array.from({ length: h.length / W }, (_, i) => BigInt('0x' + h.slice(i * W, (i + 1) * W))); };
export const toAddress = n => '0x' + BigInt(n).toString(16).padStart(40, '0');
export function uintArray(hex, at = 0) {
  const w = words(hex), start = Number(w[at] / 32n), len = Number(w[start]);
  return w.slice(start + 1, start + 1 + len);
}

// ---- Reads ----
export async function rpc(chainId, method, params, {
  signal, purpose = ['eth_getTransactionCount', 'eth_getTransactionByHash'].includes(method) ? 'transaction' : ''
} = {}) {
  const r = await fetch(RPC[chainId], { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), ...(signal ? {signal} : {}), ...(purpose ? {qhooksReadPurpose: purpose} : {}) });
  if (!r.ok) throw Object.assign(Error('RPC read returned HTTP ' + r.status), {status: r.status, retryAfter: r.headers.get('retry-after')});
  const j = await r.json(); if (j.error) throw new Error(j.error.message || 'RPC error'); return j.result;
}
export const ethCall = (chainId, to, data, from, options) => rpc(chainId, 'eth_call', [{ to, data, ...(from ? { from } : {}) }, 'latest'], options);
export const codeAt = (chainId, a) => rpc(chainId, 'eth_getCode', [a, 'latest']);
export async function erc20(chainId, token, owner) {
  const [bal, dec, sym] = await Promise.all([
    owner ? ethCall(chainId, token, calldata('0x70a08231', ['address'], [owner]), undefined, {purpose: 'transaction'}) : '0x0',
    ethCall(chainId, token, '0x313ce567', undefined, {purpose: 'display'}), ethCall(chainId, token, '0x95d89b41', undefined, {purpose: 'display'})]);
  return { balance: BigInt(bal), decimals: Number(BigInt(dec)), symbol: decodeString(sym) };
}
export function decodeString(hex) {
  try { const w = words(hex); const len = Number(w[1]); const h = hex.slice(2 + 128, 2 + 128 + len * 2); return new TextDecoder().decode(Uint8Array.from(h.match(/../g) || [], x => parseInt(x, 16))); } catch { return ''; }
}

/// The pool a launch currently trades in: the graduated destination once it holds liquidity, else the source.
export async function livePoolKey(chainId, controller) {
  const read = async sel => words(await ethCall(chainId, controller, sel));
  let w = await read('0xb269681d'); // destination()
  if (w[9] === 0n) w = await read('0x67e828bf'); // source()
  const toInt24 = n => (n >= 1n << 255n ? n - (1n << 256n) : n);
  return { currency0: toAddress(w[0]), currency1: toAddress(w[1]), fee: Number(w[2]), tickSpacing: Number(toInt24(w[3])), hooks: toAddress(w[4]) };
}
export const keyTuple = k => [k.currency0, k.currency1, k.fee, k.tickSpacing, k.hooks];
export const KEY_T = '(address,address,uint24,int24,address)';

/// What selling one whole token returns right now, through the pool and its hook (fees and charges included).
export async function spotQuote(chainId, key, token, decimals, from) {
  const zeroForOne = key.currency0 === token;
  const r = await ethCall(chainId, QUOTER[chainId], calldata('0xaa9d21cb', [`(${KEY_T},bool,uint128,bytes)`], [[keyTuple(key), zeroForOne, 10n ** BigInt(decimals), '0x']]), from);
  return BigInt(r.slice(0, 66));
}
export function sqrtBig(n) { if (n < 2n) return n; let x = n, y = (x + 1n) >> 1n; while (y < x) { x = y; y = (x + n / x) >> 1n; } return x; }

import { parseAmountInput } from './qx-amount-input.mjs';
// ---- Units ----
// stakesafe (2026-11-13): every amount typed or pasted anywhere on the site goes through the shared reader, so
// "1,000,000", "1.234,56" (decimal comma), "0,5" and "12 345" all work; anything else says how to type it.
export function parseUnits(text, decimals) {
  return parseAmountInput(String(text), decimals);
}
export function formatUnits(n, decimals, max = 6) {
  const neg = n < 0n;
  if (neg) n = -n;
  const base = 10n ** BigInt(decimals);
  const i = n / base;
  let f = (n % base).toString().padStart(decimals, '0').slice(0, max).replace(/0+$/, '');
  return (neg ? '-' : '') + i.toLocaleString('en-US') + (f ? '.' + f : '');
}

// ---- Wallet ----
const announced = new Map();
try {
  window.addEventListener('eip6963:announceProvider', (e) => {
    const p = e.detail;
    if (p?.info?.uuid && p.provider) announced.set(p.info.uuid, p);
  });
  window.dispatchEvent(new Event('eip6963:requestProvider'));
} catch {}
// Wallet state comes from the site's wallet hub (2026-11-12). System A pages dropped the old status lines
// (#qt-connection on Trade, #ql-connection on Studio), so every feature that read the address from them saw "no wallet"
// even when one was connected: profile Follow, QDrops, callout inbox, market submit. The hub is the source; a page
// whose line was written by its own connect flow (no hub wallet) keeps working through the line.
const connectionLine = () => document.getElementById('qt-connection') || document.getElementById('ql-connection');
const hubNow = () => {
  try {
    return getWalletHub(window).snapshot?.().current || null;
  } catch {
    return null;
  }
};
/// The connected address: the wallet hub's, else the page's status line.
export function connectedAddress() {
  const owner = hubNow()?.owner;
  if (/^0x[0-9a-fA-F]{40}$/.test(owner || '')) return owner.toLowerCase();
  const m = (connectionLine()?.textContent || '').match(/0x[0-9a-fA-F]{40}/);
  return m ? m[0].toLowerCase() : null;
}
/// Calls `cb` when the connected address changes (hub changes and, where a page has one, its status line).
export function onWalletChange(cb) {
  let last = connectedAddress();
  const fire = () => {
    const now = connectedAddress();
    if (now !== last) {
      last = now;
      cb(now);
    }
  };
  try {
    getWalletHub(window).subscribe?.(fire);
  } catch {}
  // Backstop (2026-12-10): a creator connected on /creator and the page stayed on "Connect wallet" although the
  // connect button already showed his address, so a change can slip past the hub and line signals. Re-check once a
  // second while the page is visible; it reads only in-memory state and the DOM (no network).
  setInterval(() => {
    if (document.visibilityState === 'visible') fire();
  }, 1000);
  const el = connectionLine();
  if (!el) return;
  new MutationObserver(fire).observe(el, { childList: true, subtree: true, characterData: true });
}
async function providerFor(address) {
  const hub = hubNow();
  if (hub?.owner?.toLowerCase() === address && hub.entry?.provider?.request) return hub.entry.provider;
  const list = [...announced.values()].map((p) => p.provider);
  if (window.ethereum && !list.includes(window.ethereum)) list.push(window.ethereum);
  for (const p of list) {
    try {
      const accts = await p.request({ method: 'eth_accounts' });
      if (accts.map((a) => a.toLowerCase()).includes(address)) return p;
    } catch {}
  }
  throw new Error('Connect the same wallet in the Your wallet panel first');
}
/// Switches the wallet to `chainId` when it is elsewhere. Wallets report a network change as a new connection,
/// so the page is told first (qhooks:chain-switch) and can rejoin the same wallet afterwards.
async function onChain(p, chainId, onStatus = () => {}, assertContext = () => {}) {
  return guardWalletChain(p, chainId, { onStatus, assert: assertContext });
}
/// A review survives reads and approval prompts only while its original wallet, network and inputs stay the same.
export function captureActionContext(chainId, owner = connectedAddress(), inputs = () => {}, fields = []) {
  let provider = null,
    changed = false;
  const stop = () => {
    changed = true;
  };
  for (const field of fields) {
    field.addEventListener('input', stop);
    field.addEventListener('change', stop);
  }
  const assert = () => {
    inputs();
    if (changed || !owner || connectedAddress() !== owner.toLowerCase()) {
      throw Error('Your wallet, network or details changed. Review this action again.');
    }
  };
  assert.check = async () => {
    assert();
    if (!provider) {
      provider = await providerFor(owner.toLowerCase());
      await onChain(provider, chainId, () => {}, assert);
      provider.on?.('accountsChanged', stop);
      provider.on?.('chainChanged', stop);
    }
    const accounts = await provider.request({ method: 'eth_accounts' });
    if (accounts?.[0]?.toLowerCase() !== owner.toLowerCase()) stop();
    await assertWalletChain(provider, chainId, assert);
    assert();
  };
  const close = () => {
    for (const field of fields) {
      field.removeEventListener('input', stop);
      field.removeEventListener('change', stop);
    }
    provider?.removeListener?.('accountsChanged', stop);
    provider?.removeListener?.('chainChanged', stop);
  };
  return { assert, check: assert.check, close };
}
/// Sends one transaction from the connected wallet on the pool's chain and waits for its receipt.
export async function send(chainId, tx, onStatus = () => {}, assertContext = () => {}, options = {}) {
  try {
    await assertContext.check?.();
    assertContext();
    const from = connectedAddress();
    if (!from) throw Error('Connect your wallet first');
    const assert = () => {
      assertContext();
      if (connectedAddress() !== from) throw Error('Your wallet changed. Review this action again.');
    };
    assert();
    const p = await providerFor(from);
    assert();
    const hash = await guardedSend(
      p,
      chainId,
      { ...tx, from },
      { rpc, assert, onStatus: (text) => onStatus(silentActive() && text === 'Confirm in your wallet…' ? 'Sending…' : text) },
    );
    if (!/^0x[0-9a-f]{64}$/i.test(hash || ''))
      throw Object.assign(new Error('Check the pending trade in your wallet.'), { mayHaveSubmitted: true, chainId });
    options.onSubmitted?.(hash);
    const receipt = await waitTransactionReceipt(chainId, hash, { rpc, onStatus, assert, ...options.receipt });
    try {
      (globalThis.__qhooksTxTimes ||= []).push({ chainId: String(chainId), hash, ms: receipt.confirmedMs });
    } catch {}
    return receipt;
  } catch (error) {
    throw asTradeError(error);
  }
}
/// EIP-5792: sends `calls` as one atomic batch when the connected wallet reports atomic batching on `chainId`
/// (wallet_getCapabilities). Returns null, having sent nothing, when it does not; the caller then sends one by one.
export async function sendCallsAtomic(chainId, calls, onStatus = () => {}, assertContext = () => {}, options = {}) {
  try {
    await assertContext.check?.();
    assertContext();
    const from = connectedAddress();
    if (!from) throw Error('Connect your wallet first');
    const assert = () => {
      assertContext();
      if (connectedAddress() !== from) throw Error('Your wallet changed. Review this action again.');
    };
    const p = await providerFor(from);
    assert();
    const hexChain = '0x' + Number(chainId).toString(16);
    let caps = null;
    try {
      caps = await p.request({ method: 'wallet_getCapabilities', params: [from, [hexChain]] });
    } catch {
      return null;
    }
    const c = caps?.[hexChain] || caps?.[String(Number(chainId))] || null;
    const atomic = c?.atomic?.status === 'supported' || c?.atomic?.status === 'ready' || c?.atomicBatch?.supported === true;
    if (!atomic) return null;
    await onChain(p, chainId, onStatus, assert);
    assert();
    onStatus(silentActive() ? 'Sending…' : 'Confirm in your wallet (one approval for all steps)…');
    await assertWalletChain(p, chainId, assert);
    assert();
    let res;
    try {
      res = await p.request({
      method: 'wallet_sendCalls',
      params: [
        {
          version: '2.0.0',
          chainId: hexChain,
          from,
          atomicRequired: true,
          calls: calls.map((x) => ({ to: x.to, data: x.data, value: '0x' + BigInt(x.value || 0).toString(16) })),
        },
      ],
    });
    } catch (error) {
      if (Number(error.code) === 4001) throw error;
      throw Object.assign(error, {mayHaveSubmitted: true});
    }
    const id = typeof res === 'string' ? res : res?.id;
    if (!id) throw Object.assign(Error('The wallet did not return a batch id'), {mayHaveSubmitted: true});
    options.onBatchSubmitted?.(id);
    onStatus('Waiting for the transaction…');
    for (let i = 0; i < 180; i++) {
      const st = await p.request({ method: 'wallet_getCallsStatus', params: [id] }).catch(() => null);
      const code = typeof st?.status === 'number' ? st.status : ({ CONFIRMED: 200, PENDING: 100 }[st?.status] ?? 0);
      if (code >= 200 && code < 300) {
        const rs = st.receipts || [];
        if (rs.some((r) => r.status && r.status !== '0x1')) throw Error('The transaction reverted');
        return rs;
      }
      if (code >= 400) throw Error('The transaction reverted');
      await new Promise((r) => setTimeout(r, 2000));
    }
    throw Error('Still pending. Check your wallet activity');
  } catch (error) {
    throw asTradeError(error);
  }
}
/// Reconcile only the batch already submitted by this wallet, without opening another signing request.
export async function readCallsStatus(chainId, owner, id) {
  const provider = await providerFor(owner);
  return provider.request({ method: 'wallet_getCallsStatus', params: [id] });
}
/// Signs EIP-712 typed data with the connected wallet on `chainId` (switching the wallet's chain first).
export async function signTypedData(chainId, typed) {
  try {
    const from = connectedAddress();
    if (!from) throw new Error('Connect your wallet first');
    const p = await providerFor(from);
    if (typed?.domain?.chainId != null && BigInt(typed.domain.chainId) !== BigInt(chainId))
      throw Error('The signature does not match this network.');
    await onChain(p, chainId);
    await assertWalletChain(p, chainId);
    return await p.request({ method: 'eth_signTypedData_v4', params: [from, JSON.stringify(typed)] });
  } catch (error) {
    throw asTradeError(error);
  }
}
/// Signs a plain-text message (EIP-191 personal_sign) with the connected wallet: no transaction, no fee, no network switch.
const messageHex = (text) => '0x' + Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, '0')).join('');
// Hub pages use the hub's existing provider, without a second discovery or
// permission path. The same embedded/phone facade still owns signing behavior.
export function captureMessageWallet(getConnection) {
  const captured = getConnection?.(),
    from = captured?.owner?.toLowerCase(),
    provider = captured?.entry?.provider,
    chain = String(captured?.chainId || '');
  if (!/^0x[0-9a-f]{40}$/.test(from || '') || !provider?.request || !/^\d+$/.test(chain)) throw Error('Connect a wallet first');
  const changed = () => Error('Your wallet changed. Review and sign in again.');
  function assertCurrent() {
    const current = getConnection();
    if (current?.owner?.toLowerCase() !== from || current?.entry?.provider !== provider || String(current?.chainId) !== chain) throw changed();
  }
  async function check() {
    assertCurrent();
    const [accounts, id] = await Promise.all([provider.request({ method: 'eth_accounts' }), provider.request({ method: 'eth_chainId' })]);
    assertCurrent();
    if (accounts?.[0]?.toLowerCase() !== from || BigInt(id).toString() !== chain) throw changed();
  }
  return Object.freeze({
    owner: from,
    assertCurrent,
    check,
    async sign(text) {
      await check();
      const signature = await provider.request({ method: 'personal_sign', params: [messageHex(text), from] });
      await check();
      return signature;
    },
  });
}
export async function signMessage(text, { getConnection } = {}) {
  if (getConnection) return captureMessageWallet(getConnection).sign(text);
  const from = connectedAddress();
  if (!from) throw Error('Connect your wallet first');
  const p = await providerFor(from);
  return p.request({ method: 'personal_sign', params: [messageHex(text), from] });
}
/// Approves `spender` for exactly `amount` when the current allowance is lower.
export async function ensureAllowance(chainId, token, spender, amount, onStatus, assertContext = () => {}) {
  try {
    await assertContext.check?.();
    assertContext();
    const owner = connectedAddress();
    if (!owner) throw Error('Connect your wallet first');
    const assert = () => {
      assertContext();
      if (connectedAddress() !== owner) throw Error('Your wallet changed. Review this action again.');
    };
    assert();
    const current = BigInt(await ethCall(chainId, token, calldata('0xdd62ed3e', ['address', 'address'], [owner, spender])));
    assert();
    if (current >= amount) return;
    onStatus?.(silentActive() ? 'Approving…' : 'Approve the token in your wallet…');
    await send(chainId, { to: token, data: calldata('0x095ea7b3', ['address', 'uint256'], [spender, amount]) }, onStatus, assert);
    assert();
  } catch (error) {
    throw asTradeError(error);
  }
}

// ---- Small DOM helper shared by the panels ----
// walletpos (2026-11-12): a null/undefined prop is left unset (a title of undefined printed "undefined" on every outside
// trade row), and null/"null"/"undefined" children never become text (qx-shown.mjs).
export const h = (t, a = {}, ...k) => { const n = document.createElement(t); for (const [key, v] of Object.entries(a || {})) { if (v == null) continue; if (key === 'class') n.className = v; else if (key.startsWith('on')) n.addEventListener(key.slice(2), v); else if (key in n) n[key] = v; else n.setAttribute(key, v); } n.append(...shownKids(k)); return n; };

import{createLoginMoveFunds as __qh_createLoginMoveFunds}from"/qx-session-move.session-e73d18ec4601.mjs";
import {reserveFor,clampSpend,keptLine,refuseReason} from './qx-gas-reserve.ink-7af516aa-cbc1413f4144.mjs';
import {readNativeBudget,paintGasLine} from "/qx-gas-reserve-client.safe9-c1d57d1975.session-e204da6dfb12.walletpoll-4C5A36F2.walletloop-3cd8f7c0d7c2.ink-7af516aa-bb6a9f56845a.mjs";
import {homeFetch, withHomeRails} from "/qx-home-currency.safe9-495448f1e4.session-427a8ab9d013.walletpoll-8F4499A9.walletloop-cc189edc751f.ink-7af516aa-c6da9054488e.mjs";
import {homeSlippage} from './qx-home-core.ink-7af516aa-f3c32718b173.mjs';
import {tradeError} from './qx-chain-guard.ink-7af516aa-39d92414d50e.mjs';
import { chainById,visibleChains } from './chains.ink-7af516aa-f39f5fa08dc7.mjs';
import { quote, summarize, execute, status } from './qx-relay.ink-7af516aa-89c8b42cbb01.mjs';
import { relayWallet, relayRpc, relayFees, relayChainId, gasWithHeadroom } from "/qx-relay-wallet.safe9-d9c9677453.session-5a480e09def1.walletpoll-C92E822F.walletloop-e990da7a33ce.ink-7af516aa-a4662d540bf9.mjs";

export const NATIVE_TOKEN = '0x0000000000000000000000000000000000000000';
export const MOVE_CHAINS = Object.freeze([8453, 1, 42161, 56, 4663, 99901, 143, 43114, 57073].map(id => chainById(id)).filter(c=>c&&visibleChains().some(v=>v.id===c.id))); // Includes Monad (MON).
const ADDRESS = /^0x[0-9a-f]{40}$/i;
const HASH = /^0x[0-9a-f]{64}$/i;
const DASH = '—';
const lower = value => String(value ?? '').toLowerCase();
const same = (a, b) => lower(a) === lower(b);
const fail = (code, message) => Object.assign(new Error(message), { code });
const ownerAddress = owner => {
  if (!ADDRESS.test(owner ?? '') || same(owner, NATIVE_TOKEN)) throw fail('wallet_disconnected', 'Connect your wallet');
  return owner.toLowerCase();
};
const known = n => typeof n === 'number' && Number.isFinite(n);
const decimal = value => (typeof value === 'string' || typeof value === 'number') && /^\d+(?:\.\d+)?$/.test(String(value)) ? String(value) : null;
const usdNumber = value => decimal(value) !== null && Number.isFinite(Number(value)) ? Number(value) : null;
const money = value => known(value) ? '$' + value.toLocaleString('en-US', { maximumFractionDigits: value > 0 && value < .01 ? 6 : 2, minimumFractionDigits: 2 }) : DASH;
const usdText = value => decimal(value) === null ? DASH : '$' + value;

// Candidates are local registry addresses plus the canonical stablecoins below. An ERC-20 is
// offered only after symbol() AND decimals() answer on its chain; a balance failure stays unknown.
const STABLES = {
  8453: [['USDC', chainById(8453).usdc], ['USDT', '0xfde4c96c8593536e31f229ea8f37b2ada2699bb2']],
  1: [['USDC', chainById(1).usdc], ['USDT', '0xdac17f958d2ee523a2206206994597c13d831ec7']],
  42161: [['USDC', chainById(42161).usdc], ['USDT', '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9']],
  56: [['USDC', '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d'], ['USDT', '0x55d398326f99059ff775485246999027b3197955']],
  4663: [['USDG', '0x5fc5360d0400a0fd4f2af552add042d716f1d168']],
  99901: [],
  143: [],
  57073: [['USDC','0x2d270e6886d130d724215a266106e6832161eaed']],
  43114: [['USDC','0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e'],['USDT','0x9702230a8ea53601f5cd2dc00fdbc13d4df4a8c7']],
};
export const TOKEN_CANDIDATES = Object.freeze(MOVE_CHAINS.flatMap(chain => [
  { chainId: Number(chain.id), address: NATIVE_TOKEN, symbol: chain.native, decimals: 18, native: true, stable: false },
  ...(['57073','43114'].includes(chain.id) ? [{chainId:Number(chain.id),address:chain.wrappedNative,symbol:chain.quote.symbol,native:false,stable:false}] : []),
  ...STABLES[chain.id].map(([symbol, address]) => ({ chainId: Number(chain.id), address, symbol, native: false, stable: true })),
]).map(Object.freeze));

export function parseAmount(text, decimals) {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) throw fail('invalid_amount', 'Token decimals could not be read.');
  const s = String(text).trim();
  if (s.length > 100 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) throw fail('invalid_amount', 'Enter an amount using numbers and a decimal point.');
  const [whole, fraction = ''] = s.split('.');
  if (fraction.length > decimals) throw fail('invalid_amount', `Use no more than ${decimals} decimal places.`);
  return BigInt(whole || '0') * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, '0') || '0');
}

export function formatAmount(units, decimals) {
  const n = BigInt(units), scale = 10n ** BigInt(decimals);
  if (n < 0n) return '-' + formatAmount(-n, decimals);
  return (n / scale).toString() + (decimals ? ('.' + (n % scale).toString().padStart(decimals, '0')).replace(/\.?0+$/, '') : '');
}

/// For display only: at most 6 decimals (amounts sent to Relay stay exact).
export function displayAmount(units, decimals) {
  const [whole, fraction = ''] = formatAmount(units, decimals).split('.');
  const cut = fraction.slice(0, 6).replace(/0+$/, '');
  return whole === '0' && !cut && BigInt(units) > 0n ? '<0.000001' : whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cut ? '.' + cut : '');
}

function decodeSymbol(hex) {
  if (typeof hex !== 'string' || !/^0x(?:[0-9a-f]{2})+$/i.test(hex)) throw new Error('Missing symbol');
  const raw = hex.slice(2);
  let bytes;
  if (raw.length === 64) bytes = raw.replace(/(?:00)+$/, ''); // Older USDT implementations use bytes32.
  else {
    const offset = Number(BigInt('0x' + raw.slice(0, 64))) * 2;
    if (!Number.isSafeInteger(offset) || offset < 64 || offset + 64 > raw.length) throw new Error('Invalid symbol');
    const length = Number(BigInt('0x' + raw.slice(offset, offset + 64)));
    if (!Number.isSafeInteger(length) || length < 1 || length > 32 || offset + 64 + length * 2 > raw.length) throw new Error('Invalid symbol');
    bytes = raw.slice(offset + 64, offset + 64 + length * 2);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes.match(/../g) || [], b => parseInt(b, 16)));
}

function uintResult(value) {
  if (typeof value !== 'string' || !/^0x[0-9a-f]{1,64}$/i.test(value)) throw new Error('Missing network result');
  return BigInt(value);
}

export async function nativePrices({ fetchImpl = (...args) => globalThis.fetch(...args) } = {}) {
  // The site's own price route first: the pages' CSP (connect-src) does not allow api.coingecko.com, so a browser call to it
  // always failed and every funding row read "Could not price this pay asset" (pro terminal X1, 2026-11-10).
  const out = {};
  const timed = async (url, init) => { const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 8000);
    try { return await fetchImpl(url, { ...init, signal: controller.signal }); } finally { clearTimeout(timer); } };
  try {
    const r = await timed('/api/funding/native-prices?symbols=ETH,BNB,HYPE,MON'+(MOVE_CHAINS.some(c=>c.id==='43114')?',AVAX':''), { credentials: 'omit', cache: 'no-store' });
    if (r.ok) { const p = (await r.json())?.prices || {}; for (const k of ['ETH', 'BNB', 'HYPE', 'MON']) { const v = usdNumber(p[k]); if (v != null) out[k] = v; } }
  } catch {}
  // Missing prices remain unavailable. Browser/Node callers must not bypass the site's keyless source policy.

  return out;
}

/** Read-only; metadata and balance failures are isolated to the token/chain that failed. */
export async function readMoveBalances(owner, { rpc = relayRpc, fetchImpl, prices, stableOnly = false } = {}) {
  owner = ownerAddress(owner);
  const priceTask = stableOnly ? Promise.resolve({}) : prices ? Promise.resolve(prices) : nativePrices({ fetchImpl });
  const reads = TOKEN_CANDIDATES.filter(t => !stableOnly || t.stable).map(async candidate => {
    const token = { ...candidate };
    if (!token.native) {
      const call = data => rpc(token.chainId, 'eth_call', [{ to: token.address, data }, 'latest']);
      const [sym, dec] = await Promise.all([call('0x95d89b41'), call('0x313ce567')]);
      const symbol = decodeSymbol(sym), decimals = Number(uintResult(dec));
      const acceptable = token.symbol === 'USDT' ? ['USDT', 'USDT0', 'USD₮0'] : [token.symbol];
      if (!acceptable.includes(symbol) || decimals > 36) throw new Error('Token metadata does not match');
      token.decimals = decimals;
    }
    try {
      const result = token.native ? await rpc(token.chainId, 'eth_getBalance', [owner, 'latest'])
        : await rpc(token.chainId, 'eth_call', [{ to: token.address, data: '0x70a08231' + owner.slice(2).padStart(64, '0') }, 'latest']);
      token.balance = uintResult(result);
      token.amount = formatAmount(token.balance, token.decimals);
    } catch { token.balance = null; token.amount = null; }
    return token;
  });
  const [results, rates] = await Promise.all([Promise.allSettled(reads), priceTask]);
  const tokens = results.filter(r => r.status === 'fulfilled').map(r => {
    const t = r.value, rate = t.stable ? 1 : rates[t.symbol === 'WETH' ? 'ETH' : t.symbol === 'WAVAX' ? 'AVAX' : t.symbol];
    return { ...t, usd: t.amount !== null && known(rate) && rate > 0 ? Number(t.amount) * rate : null };
  });
  return { tokens, prices: rates,
    partial: results.some(r => r.status === 'rejected') || tokens.some(t => t.balance === null),
    unpriced: tokens.some(t => t.balance > 0n && t.usd === null) };
}

export async function cashTotal(owner, options = {}) {
  const { tokens } = await readMoveBalances(owner, { ...options, stableOnly: true });
  const cash = tokens.filter(t => t.stable && t.balance !== null);
  const places = Math.max(0, ...cash.map(t => t.decimals));
  const total = cash.reduce((sum, t) => sum + t.balance * 10n ** BigInt(places - t.decimals), 0n);
  return { usd: Number(formatAmount(total, places)), byChain: cash.map(t => ({
    chainId: t.chainId, symbol: t.symbol, amount: Number(t.amount), usd: Number(t.amount),
  })) };
}

function preference(value) {
  if (value == null) return null;
  const p = typeof value === 'object' ? value : { chainId: value };
  return { chainId: relayChainId(p.chainId), token: typeof p.token === 'object' ? p.token?.address ?? p.token?.symbol : p.token };
}

function matches(token, p) {
  return token.chainId === p.chainId && (p.token == null || same(token.address, p.token) ||
    same(token.symbol, p.token) || (token.native && same(p.token, 'native')));
}

export function largestBalance(tokens, excludedChain = null) {
  return tokens.filter(t => t.chainId !== excludedChain && t.balance > 0n).slice().sort((a, b) =>
    (b.usd ?? -1) - (a.usd ?? -1))[0] ?? null;
}

function preferred(tokens, value) {
  const p = preference(value);
  if (!p) return null;
  const choices = tokens.filter(t => matches(t, p));
  const chosen = largestBalance(choices) ?? choices[0];
  if (!chosen) throw fail('unsupported_token', 'That token could not be verified on this chain. Choose another token or refresh balances.');
  return chosen;
}

export function selectMoveRoute(tokens, { from, to, moveBack = false } = {}) {
  const origin = preferred(tokens, from) ?? largestBalance(tokens) ?? tokens.find(t => t.native);
  if (!origin) throw fail('balances_unavailable', 'Balances are not available right now. Try refreshing.');
  const destinationChain = origin.chainId === 8453 ? 1 : 8453;
  const destination = preferred(tokens, to) ?? (moveBack ? largestBalance(tokens, origin.chainId) : null)
    ?? tokens.find(t => t.chainId === destinationChain && t.symbol === 'USDC')
    ?? tokens.find(t => t.chainId === destinationChain && t.native);
  return { from: origin, to: destination };
}

// A dismissed unsubmitted form is reusable only for the same owner and route.
// New explicit amount/route intents and completed moves still start a fresh form.
export function canResumeMoveDraft(draft, options, currentOwner) {
  if (!draft || !ADDRESS.test(draft.owner ?? '') || !currentOwner || !same(draft.owner, currentOwner) || options.amount != null || options.moveBack || draft.homeCurrency !== (options.homeCurrency === true)) return false;
  try { for (const side of ['from', 'to']) if (options[side] != null && (!draft[side] || !matches(draft[side], preference(options[side])))) return false; }
  catch { return false; }
  return true;
}

export function promptCounts(q) {
  let transactions = 0, signatures = 0;
  for (const step of q?.steps ?? []) {
    if (!Array.isArray(step.items)) continue;
    const count = step.items.filter(item => !['complete', 'completed'].includes(item?.status) && item?.data).length;
    if (step.kind === 'transaction') transactions += count;
    if (step.kind === 'signature') signatures += count;
  }
  return { transactions, signatures, total: transactions + signatures };
}

export function summaryModel(q) {
  const s = summarize(q), counts = promptCounts(q);
  let out = DASH, minimum = DASH;
  const decimals = s.outToken?.decimals;
  if (Number.isInteger(decimals) && decimals >= 0 && decimals <= 36 && /^\d+$/.test(s.outAmount ?? '')) {
    out = displayAmount(s.outAmount, decimals);
    if (/^\d+$/.test(q.details?.currencyOut?.minimumAmount ?? '')) minimum = displayAmount(q.details.currencyOut.minimumAmount, decimals);
  }
  const time = usdNumber(s.timeSeconds);
  return { outAmount: out, outSymbol: s.outToken?.symbol ?? DASH,
    arrives: out === DASH ? DASH : out + ' ' + (s.outToken?.symbol ?? DASH), minimum,
    relayFeeUsd: s.relayerFeeUsd ?? DASH, gasFeeUsd: s.gasFeeUsd ?? DASH,
    appFeeUsd: s.appFeeUsd ?? DASH, totalFeeUsd: s.feeTotalUsd ?? DASH,
    feeLine: "No QHooks fee. Relay's fee: " + usdText(s.relayerFeeUsd),
    timeSeconds: time ?? DASH, time: time === null ? DASH : time + ' s',
    prompts: q?.steps?.length ? counts.total : DASH, ...counts };
}

export function maxAmount(token, { quote: q, feePerGas } = {}) {
  if (token?.balance == null) throw fail('balances_unavailable', 'Refresh your balance before using Max.');
  const reserve=token.native?reserveFor({chainId:token.chainId,gasPriceWei:feePerGas}).wei:0n;
  const units = token.balance > reserve ? token.balance - reserve : 0n;
  return { units, amount: formatAmount(units, token.decimals), reserve };
}

export function oneClickAllowed(plan, q, usd) {
  const counts = promptCounts(q);
  const allTransactions = (q?.steps ?? []).filter(s => s.kind === 'transaction').reduce((n, s) => n + (s.items?.length ?? 0), 0);
  return plan?.silent === true && !plan.ticketConfirm && allTransactions === 1 && counts.transactions === 1 &&
    counts.signatures === 0 && known(usd) && usd > 0 && known(plan.capUsd) && usd < plan.capUsd;
}

/** Check ownership before execute() can call ANY wallet method, including switching networks. */
export function assertSelfQuote(q, owner, route) {
  owner = ownerAddress(owner);
  const details = q?.details, order = q?.protocol?.v2?.orderData;
  const recipients = [details?.sender, details?.recipient, details?.refundRecipient, q?.recipient, q?.refundRecipient,
    ...(order?.output?.payments ?? []).map(p => p?.recipient),
    ...(order?.inputs ?? []).flatMap(input => (input?.refunds ?? []).map(r => r?.recipient))];
  if (!ADDRESS.test(details?.sender ?? '') || !ADDRESS.test(details?.recipient ?? '') ||
      recipients.some(value => value != null && !same(value, owner))) {
    throw fail('relay_recipient_mismatch', 'This quote sends funds or refunds to a different address. Nothing was sent. Get a new quote for your own wallet.');
  }
  for (const step of q?.steps ?? []) for (const item of step.items ?? []) {
    if (item?.data?.from != null && !same(item.data.from, owner)) throw fail('relay_recipient_mismatch', 'This quote uses a different wallet. Nothing was sent. Get a new quote.');
  }
  const app = q?.fees?.app;
  if (['amount', 'amountUsd', 'amountFormatted', 'minimumAmount'].some(key => app?.[key] != null &&
      (decimal(app[key]) === null || /[1-9]/.test(String(app[key]))))) {
    throw fail('relay_app_fee', 'This quote includes an app fee. QHooks moves have no QHooks fee. Get a new quote.');
  }
  if (route) {
    const a = details.currencyIn, b = details.currencyOut;
    if (Number(a?.currency?.chainId) !== route.from.chainId || !same(a?.currency?.address, route.from.address) ||
        Number(b?.currency?.chainId) !== route.to.chainId || !same(b?.currency?.address, route.to.address) ||
        Number(a?.currency?.decimals) !== route.from.decimals || Number(b?.currency?.decimals) !== route.to.decimals ||
        String(a?.amount) !== String(route.amount)) throw fail('relay_route_mismatch', 'The quote no longer matches this move. Get a new quote.');
  }
  return q;
}

export function moveError(error) {
  const code = String(error?.code ?? '').toLowerCase();
  if (code.startsWith('home_')) return tradeError(error);
  if (/recipient_mismatch|route_mismatch|app_fee|wallet_changed|wallet_disconnected|wallet_wrong_chain|wallet_chain_missing|wallet_receipt|wallet_reverted|wallet_send_unknown|invalid_wallet_response|invalid_amount|unsupported_token|balances_unavailable|insufficient_balance|same_route|quote_expired/.test(code)) return error.message;
  if (Number(error?.code) === 4001 || code === 'action_rejected') return 'You cancelled in your wallet. Nothing else will be sent.';
  if (/too_small|insufficient_amount|amount_too_low/.test(code)) return 'This amount is too small for the route. Try a larger amount.';
  if (/no_swap_routes|no_routes|unsupported|invalid_currency/.test(code)) return 'This route is not available for that amount. Try a larger amount or another token.';
  if (/timeout|pending/.test(code)) return 'Your move is still being checked. Check its status before starting another move.';
  if (/refund|fallback/.test(code)) return 'Relay reported a refund instead of arrival. Check your balances and the transaction links.';
  if (code === 'relay_failure') return 'Relay could not complete this move. Check its status and your balances before trying again.';
  if (/insufficient funds/i.test(error?.message ?? '')) return 'Keep enough native coin in your wallet for network gas, or try a smaller amount.';
  if (/invalid_quote|invalid_transaction|invalid_signature|invalid_endpoint/.test(code)) return 'Relay returned an incomplete quote. Get a new quote before moving funds.';
  return 'Relay is not available right now';
}

export async function executeMove(q, wallet, options = {}) {
  assertSelfQuote(q, wallet?.address, options.route);
  return execute(q, wallet, options);
}

export function explorerTx(chainId, hash) {
  const chain = MOVE_CHAINS.find(c => Number(c.id) === Number(chainId));
  return chain && HASH.test(hash ?? '') ? chain.explorer + '/tx/' + hash : null;
}

async function browserHub() {
  const { getWalletHub } = await import("/wallet-hub.safe9-80a4cfcd97.session-7cfaf673e279.walletloop-4be472de037d.ink-7af516aa-b5514b5644e3.mjs");
  return getWalletHub(window);
}

const loadOneClick = () => import('./qx-instant-bridge.mjs').catch(() => null);

// A small injectable controller keeps the real dialog path testable with an offline DOM/RPC fixture.
// No DOM, wallet discovery or network work happens merely by importing this module (cashTotal is read-only).
export function createMoveFunds(...args){return __qh_createLoginMoveFunds(...args);}

let browserController;
const controller = () => browserController ??= createMoveFunds();
export const openMoveFunds = (options = {}) => controller().openMoveFunds(options);
// amount is in token units (e.g. "0.01" ETH), never a raw wei amount.
export const moveBackOffer = options => controller().moveBackOffer(options);
